import * as Zr from "react";
import { useSyncExternalStore as km, useState as $, useRef as O, useEffect as z, useCallback as be, createContext as yn, useLayoutEffect as Xe, useId as st, useContext as Ce, useInsertionEffect as Qs, useMemo as Ue, Children as Mm, isValidElement as Sm, Fragment as Zs, createElement as Tm, forwardRef as Js, Component as Am, useImperativeHandle as Pd } from "react";
import { jsx as f, jsxs as k, Fragment as X } from "react/jsx-runtime";
import W from "clsx";
import Cm from "react-markdown";
import { MathUtils as un, Mesh as me, Ray as Nm, Matrix4 as Hn, Vector3 as V, Group as pe, MeshStandardMaterial as Ed, MeshBasicMaterial as je, GreaterDepth as Pm, DoubleSide as bn, IncrementWrapStencilOp as xo, BackSide as Em, AlwaysStencilFunc as Dm, DecrementWrapStencilOp as yo, FrontSide as Lm, Color as Ct, LineBasicMaterial as At, BufferAttribute as Gt, PlaneGeometry as Jr, SphereGeometry as Ii, BufferGeometry as wn, LineSegments as vi, EdgesGeometry as ea, Box3 as mt, Quaternion as Er, Frustum as Rm, SRGBColorSpace as Vm, BoxGeometry as Dd, Vector2 as ft, Triangle as Ld, Euler as ts, RingGeometry as Im, CylinderGeometry as Fm, LatheGeometry as Om, WebGLRenderTarget as Bm, Scene as ns, OrthographicCamera as $m, ShaderMaterial as Rd, DirectionalLight as zm, ShadowMaterial as jm, NeutralToneMapping as Wm, PCFShadowMap as _m, PMREMGenerator as Um, WebGLRenderer as Hm, Plane as Vd, ReplaceStencilOp as bo, NotEqualStencilFunc as Gm, PerspectiveCamera as qm, Raycaster as Km, Box2 as Ym, Sphere as Xm } from "three";
import { LineMaterial as Ut } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as ht } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as pn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as Qm } from "three/addons/controls/OrbitControls.js";
import { createPortal as Id } from "react-dom";
import { GLTFLoader as Rl } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as Zm } from "three/addons/environments/RoomEnvironment.js";
const Fd = {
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
function Jm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Fd, e);
}
const ta = 0.05, eg = 0.05, tg = 1e-3, ng = 4;
function ig(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ta);
}
function rg(e, t, n, i) {
  const r = n.attack + n.decay + ta, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function og(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function sg(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ta));
}
function ag(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(tg) / Math.log(e.feedback)));
}
let wo = null;
function lg(e) {
  if (wo)
    return wo;
  const t = e.createGain();
  t.gain.value = ng;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), wo = t, t;
}
function Vl(e, t, n) {
  const i = e.currentTime, r = lg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? og(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? ig(e, s, l, c) : rg(e, s, l, c);
  }
  const a = (sg(t) + ag(t.shimmer) + eg) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let tr = null, is = !0, rs = 1;
function Od(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function cg(e) {
  typeof e == "boolean" && (is = e);
}
function ug(e) {
  rs = Od(e, rs);
}
function dg() {
  if (tr)
    return tr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    tr = new e();
  } catch {
    return null;
  }
  return tr;
}
function fg(e = "chime", t) {
  if (!is || !Jm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = rs * Od(t?.volume, 1);
  if (n === 0)
    return;
  const i = dg();
  if (!i)
    return;
  const r = Fd[e];
  if (i.state === "running")
    Vl(i, r, n);
  else
    try {
      i.resume().then(() => {
        is && i.state === "running" && Vl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const jn = "nurb-sound-enabled", na = "nurb-sound-volume", Il = "nurb-completion-sound", ia = 0.6;
function an(e) {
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
function ra(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ia;
}
function NM() {
  const e = an(Il);
  e !== null && (e === "off" && an(jn) === null && Dr(jn, "off"), Dr(Il, null));
  const t = an(jn) !== "off", n = an(na), i = n === null ? ia : ra(Number(n));
  return oa(t, i), { enabled: t, volume: i };
}
function PM(e) {
  Dr(jn, e ? null : "off"), oa(e, hg());
}
function EM(e) {
  const t = ra(e);
  Dr(na, String(t)), oa(an(jn) !== "off", t);
}
function hg() {
  const e = an(na);
  return e === null ? ia : ra(Number(e));
}
function oa(e, t) {
  try {
    cg(e), ug(t);
  } catch {
  }
}
function Gn(e, t) {
  if (!(typeof window > "u") && an(jn) !== "off")
    try {
      fg(e, t);
    } catch {
    }
}
const os = "nurb-theme", Bd = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function pg() {
  let e = null;
  try {
    e = localStorage.getItem(os);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ss() {
  const e = pg(), t = e === "dark" || e === "system" && !!Bd?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function DM(e) {
  try {
    e === "system" ? localStorage.removeItem(os) : localStorage.setItem(os, e);
  } catch {
  }
  ss();
}
function LM() {
  ss(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Bd?.addEventListener("change", ss);
}
const mn = () => document.documentElement.dataset.theme === "dark", mg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, $d = () => km(mg, mn, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, le = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function RM({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = $("idle"), s = O(null);
  z(() => () => {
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
        else if (!gg(l)) throw new Error("clipboard unavailable");
        Gn("success"), t?.(l), o("copied");
      } catch (c) {
        Gn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function gg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const xg = {
  section: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ f("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ f("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ f("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ f("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ f("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ f("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ f("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ f("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ f("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ f("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ f("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ f("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ f("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ f("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ f("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ f("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ f("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ f("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ f("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ f("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ f("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ f("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ f("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ f("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ f("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ f("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ f("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ f("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ f("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ f("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ f("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ f("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ f("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ f("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ f("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ f("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ f("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ f("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ f("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ k(X, { children: [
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
  loader: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ f("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ f("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ f("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ f("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ f("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ f("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ f("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ f("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ f("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ f("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ f("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ f("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ k(X, { children: [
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
  user: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ f("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ f("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ f("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ f("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ f("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ f("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ f("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ f("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ f("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function ee({ name: e, className: t, ...n }) {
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
      children: xg[e]
    }
  );
}
const sa = yn({});
function Fi(e) {
  const t = O(null);
  return t.current === null && (t.current = e()), t.current;
}
const yg = typeof window < "u", ki = yg ? Xe : z, Oi = /* @__PURE__ */ yn(null);
function aa(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function gn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const gt = (e, t, n) => n > t ? t : n < e ? e : n;
function as(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let vn = () => {
}, it = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (vn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(as(t, n));
}, it = (e, t, n) => {
  if (!e)
    throw new Error(as(t, n));
});
const Nt = {}, la = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ca = (e) => typeof e == "object" && e !== null, ua = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function zd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const pt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Bi = (...e) => e.reduce((t, n) => (i) => n(t(i))), qn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Lr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return aa(this.subscriptions, t), () => this.remove(t);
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
const Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, tt = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, jd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Fl = /* @__PURE__ */ new Set();
function eo(e, t, n) {
  e || Fl.has(t) || (console.warn(as(t, n)), Fl.add(t));
}
const bg = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Wd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, wg = 1e-7, vg = 12;
function kg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Wd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > wg && ++a < vg);
  return o;
}
// @__NO_SIDE_EFFECTS__
function $i(e, t, n, i) {
  if (e === t && n === i)
    return pt;
  const r = (s) => kg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Wd(r(s), t, i);
}
const _d = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, da = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Ud = /* @__PURE__ */ $i(0.33, 1.53, 0.69, 0.99), fa = /* @__PURE__ */ da(Ud), Hd = /* @__PURE__ */ _d(fa), Gd = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * fa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ha = (e) => 1 - Math.sin(Math.acos(e)), qd = /* @__PURE__ */ da(ha), Kd = /* @__PURE__ */ _d(ha), Mg = /* @__PURE__ */ $i(0.42, 0, 1, 1), Sg = /* @__PURE__ */ $i(0, 0, 0.58, 1), Yd = /* @__PURE__ */ $i(0.42, 0, 0.58, 1), Xd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Qd(e, t) {
  return /* @__PURE__ */ Xd(e) ? e[bg(0, e.length, t)] : e;
}
const Zd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Ol = {
  linear: pt,
  easeIn: Mg,
  easeInOut: Yd,
  easeOut: Sg,
  circIn: ha,
  circInOut: Kd,
  circOut: qd,
  backIn: fa,
  backInOut: Hd,
  backOut: Ud,
  anticipate: Gd
}, Tg = (e) => typeof e == "string", Bl = (e) => {
  if (/* @__PURE__ */ Zd(e)) {
    it(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ $i(t, n, i, r);
  } else if (Tg(e))
    return it(Ol[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Ol[e];
  return e;
}, nr = [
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
function Ag(e) {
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
const Cg = 40;
function Jd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = nr.reduce((w, S) => (w[S] = Ag(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: h, render: m, postRender: p } = o, g = () => {
    const w = Nt.useManualTiming, S = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, Cg), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: nr.reduce((w, S) => {
    const A = o[S];
    return w[S] = (E, N = !1, P = !1) => (n || y(), A.schedule(E, N, P)), w;
  }, {}), cancel: (w) => {
    for (let S = 0; S < nr.length; S++)
      o[nr[S]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: ie, cancel: Pt, state: Te, steps: vo } = /* @__PURE__ */ Jd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : pt, !0);
let xr;
function Ng() {
  xr = void 0;
}
const ze = {
  now: () => (xr === void 0 && ze.set(Te.isProcessing || Nt.useManualTiming ? Te.timestamp : performance.now()), xr),
  set: (e) => {
    xr = e, queueMicrotask(Ng);
  }
}, Wn = (e) => Math.round(e * 1e5) / 1e5, ef = (e) => (t) => typeof t == "string" && t.startsWith(e), tf = /* @__PURE__ */ ef("--"), Pg = /* @__PURE__ */ ef("var(--"), pa = (e) => Pg(e) ? Eg.test(e.split("/*")[0].trim()) : !1, Eg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function $l(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Xn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Mi = {
  ...Xn,
  transform: (e) => gt(0, 1, e)
}, ir = {
  ...Xn,
  default: 1
}, ma = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Dg(e) {
  return e == null;
}
const Lg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ga = (e, t) => (n) => !!(typeof n == "string" && Lg.test(n) && n.startsWith(e) || t && !Dg(n) && Object.prototype.hasOwnProperty.call(n, t)), nf = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ma);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Rg = (e) => gt(0, 255, e), ko = {
  ...Xn,
  transform: (e) => Math.round(Rg(e))
}, ln = {
  test: /* @__PURE__ */ ga("rgb", "red"),
  parse: /* @__PURE__ */ nf("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + ko.transform(e) + ", " + ko.transform(t) + ", " + ko.transform(n) + ", " + Wn(Mi.transform(i)) + ")"
};
function Vg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ls = {
  test: /* @__PURE__ */ ga("#"),
  parse: Vg,
  transform: ln.transform
}, zi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Mt = /* @__PURE__ */ zi("deg"), wt = /* @__PURE__ */ zi("%"), _ = /* @__PURE__ */ zi("px"), Ig = /* @__PURE__ */ zi("vh"), Fg = /* @__PURE__ */ zi("vw"), zl = {
  ...wt,
  parse: (e) => wt.parse(e) / 100,
  transform: (e) => wt.transform(e * 100)
}, Fn = {
  test: /* @__PURE__ */ ga("hsl", "hue"),
  parse: /* @__PURE__ */ nf("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + wt.transform(Wn(t)) + ", " + wt.transform(Wn(n)) + ", " + Wn(Mi.transform(i)) + ")"
}, Ae = {
  test: (e) => ln.test(e) || ls.test(e) || Fn.test(e),
  parse: (e) => ln.test(e) ? ln.parse(e) : Fn.test(e) ? Fn.parse(e) : ls.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ln.transform(e) : Fn.transform(e),
  getAnimatableNone: (e) => {
    const t = Ae.parse(e);
    return t.alpha = 0, Ae.transform(t);
  }
}, Og = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, rf = /* @__PURE__ */ new RegExp(ma.source), of = /* @__PURE__ */ new RegExp(Og.source, "i");
function Bg(e) {
  return isNaN(e) && typeof e == "string" && (rf.test(e) || of.test(e));
}
const sf = "number", af = "color", $g = "var", zg = "var(", jl = "${}", jg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Wg(e) {
  const t = e.toString();
  return rf.test(t) || of.test(t);
}
function Si(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(jg, (l) => (Ae.test(l) ? (i.color.push(s), r.push(af), n.push(Ae.parse(l))) : l.startsWith(zg) ? (i.var.push(s), r.push($g), n.push(l)) : (i.number.push(s), r.push(sf), n.push(parseFloat(l))), ++s, jl)).split(jl);
  return { values: n, split: a, indexes: i, types: r };
}
function _g(e) {
  return Si(e).values;
}
function lf({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === sf ? r += Wn(i[s]) : o === af ? r += Ae.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Ug(e) {
  return lf(Si(e));
}
const Hg = (e) => typeof e == "number" ? 0 : Ae.test(e) ? Ae.getAnimatableNone(e) : e, Gg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Hg(e);
function qg(e) {
  const t = Si(e);
  return lf(t)(t.values.map((i, r) => Gg(i, t.split[r])));
}
const nt = {
  test: Bg,
  parse: _g,
  createTransformer: Ug,
  getAnimatableNone: qg
};
function Mo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Kg({ hue: e, saturation: t, lightness: n, alpha: i }) {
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
function Rr(e, t) {
  return (n) => n > 0 ? t : e;
}
const se = (e, t, n) => e + (t - e) * n, So = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Yg = [ls, ln, Fn], Xg = (e) => Yg.find((t) => t.test(e));
function Wl(e) {
  const t = Xg(e);
  if (!t)
    return vn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Fn && (n = Kg(n)), n;
}
const _l = (e, t) => {
  const n = Wl(e), i = Wl(t);
  if (!n || !i)
    return Rr(e, t);
  const r = { ...n };
  return (s) => (r.red = So(n.red, i.red, s), r.green = So(n.green, i.green, s), r.blue = So(n.blue, i.blue, s), r.alpha = se(n.alpha, i.alpha, s), ln.transform(r));
}, cs = /* @__PURE__ */ new Set(["none", "hidden"]);
function Qg(e, t) {
  return cs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Zg(e, t) {
  return (n) => se(e, t, n);
}
function xa(e) {
  return typeof e == "number" ? Zg : typeof e == "string" ? pa(e) ? Rr : Ae.test(e) ? _l : t0 : Array.isArray(e) ? cf : typeof e == "object" ? Ae.test(e) ? _l : Jg : Rr;
}
function cf(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => xa(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function Jg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = xa(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function e0(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const t0 = (e, t) => {
  const n = nt.createTransformer(t), i = Si(e), r = Si(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? cs.has(e) && !r.values.length || cs.has(t) && !i.values.length ? Qg(e, t) : Bi(cf(e0(i, r), r.values), n) : (vn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Rr(e, t));
}, Ul = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function n0(e, t) {
  const n = Ul.exec(e);
  if (!n)
    return;
  const i = Ul.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Wn(se(s, o, a)) + r;
}
function ya(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return se(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = n0(e, t);
    if (r)
      return r;
  }
  return xa(e)(e, t);
}
const i0 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Pt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Te.isProcessing ? Te.timestamp : ze.now()
  };
}, uf = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ba = 2e4;
function wa(e, t = 50, n = ba, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function df(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(wa(i), ba);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ tt(r)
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
function us(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const r0 = 12;
function o0(e, t, n) {
  let i = n;
  for (let r = 1; r < r0; r++)
    i = i - e(i) / t(i);
  return i;
}
const To = 1e-3;
function s0({ duration: e = fe.duration, bounce: t = fe.bounce, velocity: n = fe.velocity, mass: i = fe.mass }) {
  let r, s;
  vn(e <= /* @__PURE__ */ Je(fe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = gt(fe.minDamping, fe.maxDamping, o), e = gt(fe.minDuration, fe.maxDuration, /* @__PURE__ */ tt(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, h = u - n, m = us(c, o), p = Math.exp(-d);
    return To - h / m * p;
  }, s = (c) => {
    const d = c * o * e, h = d * n + n, m = o * o * c * c * e, p = Math.exp(-d), g = us(c * c, o);
    return (-r(c) + To > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -To + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = o0(r, s, a);
  if (e = /* @__PURE__ */ Je(e), isNaN(l))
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
const ff = ["duration", "bounce"], hf = ["stiffness", "damping", "mass"];
function Vr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function a0(e) {
  let t = {
    velocity: fe.velocity,
    stiffness: fe.stiffness,
    damping: fe.damping,
    mass: fe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Vr(e, hf) && Vr(e, ff))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * gt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: fe.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = s0({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: fe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ti(e = fe.visualDuration, t = fe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = a0({
    ...n,
    velocity: -/* @__PURE__ */ tt(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ tt(Math.sqrt(o / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? fe.restSpeed.granular : fe.restSpeed.default), g.restDelta = n.restDelta || (N ? fe.restDelta.granular : fe.restDelta.default);
  };
  y();
  let b, v, w;
  if (h < 1) {
    const N = us(m, h), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    w = () => {
      P.A = (g.velocity + p * g.delta) / N, P.sinC = p * P.A + g.delta * N, P.cosC = p * g.delta - P.A * N;
    };
    const T = (M) => {
      M !== P.t && (P.t = M, P.env = Math.exp(-p * M), P.sin = Math.sin(N * M), P.cos = Math.cos(N * M));
    };
    b = (M) => (T(M), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), v = (M) => (T(M), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (h === 1) {
    b = (P) => g.target - Math.exp(-m * P) * (g.delta + (g.velocity + m * g.delta) * P);
    const N = { C: 0 };
    w = () => {
      N.C = g.velocity + m * g.delta;
    }, v = (P) => Math.exp(-m * P) * (m * N.C * P - g.velocity);
  } else {
    const N = m * Math.sqrt(h * h - 1);
    b = (T) => {
      const M = Math.exp(-p * T), F = Math.min(N * T, 300);
      return g.target - M * ((g.velocity + p * g.delta) * Math.sinh(F) + N * g.delta * Math.cosh(F)) / N;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    w = () => {
      P.P = (g.velocity + p * g.delta) / N, P.sinh = p * P.P - g.delta * N, P.cosh = p * g.delta - P.P * N;
    }, v = (T) => {
      const M = Math.exp(-p * T), F = Math.min(N * T, 300);
      return M * (P.sinh * Math.sinh(F) + P.cosh * Math.cosh(F));
    };
  }
  w();
  const S = !Vr(n, hf) && Vr(n, ff), A = d && c || null, E = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = S ? 0 : -/* @__PURE__ */ tt(P), n.restSpeed && n.restDelta || y(), E.calculatedDuration = A, s.done = !1, w();
    },
    velocity: (N) => /* @__PURE__ */ Je(v(N)),
    next: (N) => {
      const P = b(N);
      if (d)
        s.done = N >= c;
      else {
        const T = /* @__PURE__ */ Je(v(N));
        s.done = Math.abs(T) <= g.restSpeed && Math.abs(g.target - P) <= g.restDelta;
      }
      return s.value = s.done ? g.target : P, s;
    },
    toString: () => {
      const N = Math.min(wa(E), ba), P = uf((T) => E.next(N * T).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return E;
}
Ti.applyToOptions = (e) => {
  const t = df(e, 100, Ti);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Je(t.duration), e.type = "keyframes", e;
};
function ds({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], h = {
    done: !1,
    value: d
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const y = d + g, b = o === void 0 ? y : o(y);
  b !== y && (g = b - d);
  const v = (N) => -g * Math.exp(-N / i), w = (N) => {
    const P = v(N);
    h.done = Math.abs(P) <= c, h.value = h.done ? b : b + P;
  };
  let S, A;
  const E = (N) => {
    m(h.value) && (S = N, A = Ti({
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
      return !A && S === void 0 && (P = !0, w(N), E(N)), S !== void 0 && N >= S ? A.next(N - S) : (!P && w(N), h);
    }
  };
}
function l0(e, t, n) {
  const i = [], r = n || Nt.mix || ya, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || pt : t;
      a = Bi(l, a);
    }
    i.push(a);
  }
  return i;
}
function pf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (it(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = l0(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ qn(e[d], e[d + 1], u);
    return a[d](h);
  };
  return n ? (u) => c(gt(e[0], e[s - 1], u)) : c;
}
function mf(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ qn(0, t, i);
    e.push(se(n, 1, r));
  }
}
function gf(e) {
  const t = [0];
  return mf(t, e.length - 1), t;
}
function c0(e, t) {
  return e.map((n) => n * t);
}
function u0(e, t) {
  return e.map(() => t || Yd).splice(0, e.length - 1);
}
function On({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Xd(i) ? i.map(Bl) : Bl(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Nt.mix || ya)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? gt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = c0(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : gf(t),
    e
  ), a = pf(o, t, {
    ease: Array.isArray(r) ? r : u0(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const d0 = 5;
function f0(e, t, n) {
  const i = Math.max(t - d0, 0);
  return /* @__PURE__ */ jd(n - e(i), t - i);
}
function h0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : f0((i) => e.next(i).value, t, e.next(t).value);
}
const p0 = (e) => e !== null;
function to(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(p0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const m0 = {
  decay: ds,
  inertia: ds,
  tween: On,
  keyframes: On,
  spring: Ti
};
function xf(e) {
  typeof e.type == "string" && (e.type = m0[e.type]);
}
function yf(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: ze.now(),
    frameTimestamp: Te.timestamp,
    frameIsProcessing: Te.isProcessing
  };
}
function bf(e, t, n) {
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
function g0(e, t) {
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
class va {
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
const x0 = (e) => e / 100;
class Ir extends va {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== ze.now() && this.tick(ze.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), bf(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    xf(t);
    const { type: n = On, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || On;
    process.env.NODE_ENV !== "production" && l !== On && it(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== On && typeof a[0] != "number" && (this.mixKeyframes = Bi(x0, ya(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = wa(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), v = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let w = this.currentTime, S = i;
    if (d) {
      const P = Math.min(this.currentTime, r) / a;
      let T = Math.floor(P), M = P % 1;
      !M && P >= 1 && (M = 1), M === 1 && T--, T = Math.min(T, d + 1), T % 2 && (h === "reverse" ? (M = 1 - M, m && (M -= m / a)) : h === "mirror" && (S = o)), w = gt(0, 1, M) * a;
    }
    let A;
    v ? (this.delayState.value = u[0], A = this.delayState) : A = S.next(w), s && !v && (A.value = s(A.value));
    let { done: E } = A;
    !v && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return N && p !== ds && (A.value = to(u, this.options, y, this.speed)), g && g(A.value), N && this.finish(), A;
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
    return /* @__PURE__ */ tt(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ tt(t);
  }
  get time() {
    return /* @__PURE__ */ tt(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Je(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return h0(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(ze.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ tt(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = i0, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(ze.now()), this.holdTime = this.currentTime;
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
const y0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function b0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ma) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = y0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const w0 = /\b([a-z-]*)\(.*?\)/gu, fs = {
  ...nt,
  getAnimatableNone: (e) => {
    const t = e.match(w0);
    return t ? t.map(b0).join(" ") : e;
  }
}, hs = {
  ...nt,
  getAnimatableNone: (e) => {
    const t = nt.parse(e);
    return nt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Hl = {
  ...Xn,
  transform: Math.round
}, ps = {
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
  scale: ir,
  scaleX: ir,
  scaleY: ir,
  scaleZ: ir,
  skew: Mt,
  skewX: Mt,
  skewY: Mt,
  distance: _,
  translateX: _,
  translateY: _,
  translateZ: _,
  x: _,
  y: _,
  z: _,
  perspective: _,
  transformPerspective: _,
  opacity: Mi,
  originX: zl,
  originY: zl,
  originZ: _
}, vt = {
  // Border props
  borderWidth: _,
  borderTopWidth: _,
  borderRightWidth: _,
  borderBottomWidth: _,
  borderLeftWidth: _,
  borderRadius: _,
  borderTopLeftRadius: _,
  borderTopRightRadius: _,
  borderBottomRightRadius: _,
  borderBottomLeftRadius: _,
  // Positioning props
  width: _,
  maxWidth: _,
  height: _,
  maxHeight: _,
  top: _,
  right: _,
  bottom: _,
  left: _,
  inset: _,
  insetBlock: _,
  insetBlockStart: _,
  insetBlockEnd: _,
  insetInline: _,
  insetInlineStart: _,
  insetInlineEnd: _,
  // Spacing props
  padding: _,
  paddingTop: _,
  paddingRight: _,
  paddingBottom: _,
  paddingLeft: _,
  paddingBlock: _,
  paddingBlockStart: _,
  paddingBlockEnd: _,
  paddingInline: _,
  paddingInlineStart: _,
  paddingInlineEnd: _,
  margin: _,
  marginTop: _,
  marginRight: _,
  marginBottom: _,
  marginLeft: _,
  marginBlock: _,
  marginBlockStart: _,
  marginBlockEnd: _,
  marginInline: _,
  marginInlineStart: _,
  marginInlineEnd: _,
  // Typography
  fontSize: _,
  // Misc
  backgroundPositionX: _,
  backgroundPositionY: _,
  ...ps,
  zIndex: Hl,
  // SVG
  fillOpacity: Mi,
  strokeOpacity: Mi,
  numOctaves: Hl
}, v0 = {
  ...vt,
  // Color props
  color: Ae,
  backgroundColor: Ae,
  outlineColor: Ae,
  fill: Ae,
  stroke: Ae,
  // Border props
  borderColor: Ae,
  borderTopColor: Ae,
  borderRightColor: Ae,
  borderBottomColor: Ae,
  borderLeftColor: Ae,
  filter: fs,
  WebkitFilter: fs,
  mask: hs,
  WebkitMask: hs
}, wf = (e) => v0[e], k0 = /* @__PURE__ */ new Set([fs, hs]);
function ka(e, t) {
  let n = wf(e);
  return k0.has(n) || (n = nt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function M0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const cn = (e) => e * 180 / Math.PI, ms = (e) => {
  const t = cn(Math.atan2(e[1], e[0]));
  return gs(t);
}, S0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ms,
  rotateZ: ms,
  skewX: (e) => cn(Math.atan(e[1])),
  skewY: (e) => cn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, gs = (e) => (e = e % 360, e < 0 && (e += 360), e), Gl = ms, ql = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Kl = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), T0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: ql,
  scaleY: Kl,
  scale: (e) => (ql(e) + Kl(e)) / 2,
  rotateX: (e) => gs(cn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => gs(cn(Math.atan2(-e[2], e[0]))),
  rotateZ: Gl,
  rotate: Gl,
  skewX: (e) => cn(Math.atan(e[4])),
  skewY: (e) => cn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function xs(e) {
  return e.includes("scale") ? 1 : 0;
}
function ys(e, t) {
  if (!e || e === "none")
    return xs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = T0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = S0, r = a;
  }
  if (!r)
    return xs(t);
  const s = i[t], o = r[1].split(",").map(A0);
  return typeof s == "function" ? s(o) : o[s];
}
const vf = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ys(n, t);
};
function A0(e) {
  return parseFloat(e.trim());
}
const Ht = [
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
], Lt = /* @__PURE__ */ new Set([...Ht, "pathRotation"]), Yl = (e) => e === Xn || e === _, C0 = /* @__PURE__ */ new Set(["x", "y", "z"]), N0 = Ht.filter((e) => !C0.has(e));
function P0(e) {
  const t = [];
  return N0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const E0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function Xl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const dn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Xl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Xl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ys(e, "x"),
  y: ({ transform: e }) => ys(e, "y")
};
dn.translateX = dn.x;
dn.translateY = dn.y;
const fn = /* @__PURE__ */ new Set();
let bs = !1, ws = !1, vs = !1;
function kf() {
  if (ws) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    fn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), E0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = P0(r);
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
  ws = !1, bs = !1, fn.forEach((e) => e.complete(vs)), fn.clear();
}
function Mf() {
  fn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (ws = !0);
  });
}
function D0() {
  vs = !0, Mf(), kf(), vs = !1;
}
function L0(e, t, n) {
  if (typeof e == "string") {
    if (la(e) || ua(e))
      return parseFloat(e);
    if (!nt.test(e) && nt.test(n))
      return ka(t, n);
  }
  return e ?? void 0;
}
class Ma {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (fn.add(this), bs || (bs = !0, ie.read(Mf), ie.resolveKeyframes(kf))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = L0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    M0(t);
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
const Sa = (e) => e.startsWith("--");
function Sf(e, t, n) {
  Sa(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const R0 = {};
function Tf(e, t) {
  const n = /* @__PURE__ */ zd(e);
  return () => R0[t] ?? n();
}
const V0 = /* @__PURE__ */ Tf(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Af = /* @__PURE__ */ Tf(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), hi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Ql = {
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
function Cf(e, t) {
  if (e)
    return typeof e == "function" ? Af() ? uf(e, t) : "ease-out" : /* @__PURE__ */ Zd(e) ? hi(e) : Array.isArray(e) ? e.map((n) => Cf(n, t) || Ql.easeOut) : Ql[e];
}
function I0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = Cf(a, r);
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
function Ta(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function F0({ type: e, ...t }) {
  return Ta(e) && Af() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Nf extends va {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, it(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = F0(t);
    this.animation = I0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = to(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Sf(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, bf(this, t, c);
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
    return /* @__PURE__ */ tt(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ tt(t);
  }
  get time() {
    return /* @__PURE__ */ tt(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Je(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && V0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), pt) : r(this);
  }
}
const Pf = {
  anticipate: Gd,
  backInOut: Hd,
  circInOut: Kd
};
function O0(e) {
  return e in Pf;
}
function B0(e) {
  typeof e.ease == "string" && O0(e.ease) && (e.ease = Pf[e.ease]);
}
const Ao = 10;
class $0 extends Nf {
  constructor(t) {
    B0(t), xf(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Ir({
      ...o,
      autoplay: !1
    }), l = Math.max(Ao, ze.now() - this.startTime), c = gt(0, Ao, l - Ao), u = a.sample(l).value, { name: d } = this.options;
    s && d && Sf(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Zl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(nt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function z0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function j0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Zl(r, t), a = Zl(s, t);
  return !o || !a ? (o !== a && vn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : z0(e) || (n === "spring" || Ta(n)) && i;
}
function ks(e) {
  e.duration = 0, e.type = "keyframes";
}
const Ms = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), W0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function _0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && W0.test(e[t]))
      return !0;
  return !1;
}
const Jl = /* @__PURE__ */ new Set([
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
]), U0 = /* @__PURE__ */ zd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function H0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(Ms.has(n) || Jl.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return U0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Ms.has(n) || Jl.has(n) && _0(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const G0 = 40;
class q0 extends va {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = ze.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || Ma;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = ze.now();
    let d = !0;
    j0(t, s, o, a) || (d = !1, (Nt.instantAnimations || !l) && u?.(to(t, i, n)), t[0] = t[t.length - 1], ks(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > G0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && H0(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new $0(i);
      } catch {
        g = new Ir(i);
      }
    } else
      g = new Ir(i);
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
    return this._animation || (this.keyframeResolver?.resume(), D0()), this._animation;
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
class K0 {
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
    return ec(this.animations, "duration");
  }
  get iterationDuration() {
    return ec(this.animations, "iterationDuration");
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
function ec(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Y0 extends K0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Ef(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const tc = 30, X0 = (e) => !isNaN(parseFloat(e)), mi = {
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
      const r = ze.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = ze.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = X0(this.current));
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
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Lr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Lr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    const t = ze.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > tc)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, tc);
    return /* @__PURE__ */ jd(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
  return new gi(e, t);
}
function Df(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Aa(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Df(n, e) : n;
}
const Q0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Z0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), J0 = {
  type: "keyframes",
  duration: 0.8
}, e1 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, t1 = (e, { keyframes: t }) => t.length > 2 ? J0 : Lt.has(e) ? e.startsWith("scale") ? Z0(t[1]) : Q0 : e1, n1 = /* @__PURE__ */ new Set([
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
function i1(e) {
  for (const t in e)
    if (!n1.has(t))
      return !0;
  return !1;
}
const no = (e, t, n, i = {}, r, s) => (o) => {
  const a = Aa(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Je(l);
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
  i1(a) || Object.assign(u, t1(e, u)), u.duration && (u.duration = /* @__PURE__ */ Je(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ Je(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (ks(u), u.delay === 0 && (d = !0)), (Nt.instantAnimations || Nt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ks(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const h = to(u.keyframes, a);
    if (h !== void 0) {
      ie.update(() => {
        u.onUpdate(h), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Ir(u) : new q0(u);
}, r1 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function o1(e) {
  const t = r1.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const s1 = 4;
function Lf(e, t, n = 1) {
  it(n <= s1, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = o1(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return la(o) ? parseFloat(o) : o;
  }
  return pa(r) ? Lf(r, t, n + 1) : r;
}
function nc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ca(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = nc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = nc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function hn(e, t, n) {
  const i = e.getProps();
  return Ca(i, t, n !== void 0 ? n : i.custom, e);
}
const Na = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Ht
]), Ss = (e) => Array.isArray(e);
function a1(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Et(n));
}
function l1(e) {
  return Ss(e) ? e[e.length - 1] || 0 : e;
}
function c1(e, t) {
  const n = hn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = l1(s[o]);
    a1(e, o, a);
  }
}
const Ne = (e) => !!(e && e.getVelocity);
function u1(e) {
  return !!(Ne(e) && e.add);
}
function Ts(e, t) {
  const n = e.getValue("willChange");
  if (u1(n))
    return n.add(t);
  if (!n && Nt.WillChange) {
    const i = new Nt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function ji(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const d1 = "framerAppearId", Rf = "data-" + ji(d1);
function Vf(e) {
  return e.props[Rf];
}
const f1 = typeof window < "u";
function h1({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function If(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Df(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || h && h1(h, p))
      continue;
    const b = {
      delay: n,
      ...Aa(s || {}, p)
    };
    u && (b.skipAnimations = !0);
    const v = g.get();
    if (v !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === v && !b.velocity) {
      ie.update(() => g.set(y));
      continue;
    }
    let w = !1;
    if (f1 && window.MotionHandoffAnimation) {
      const E = Vf(e);
      if (E) {
        const N = window.MotionHandoffAnimation(E, p, ie);
        N !== null && (b.startTime = N, w = !0);
      }
    }
    Ts(e, p);
    const S = c ?? e.shouldReduceMotion;
    g.start(no(p, g, y, S && Na.has(p) ? { type: !1 } : b, e, w));
    const A = g.animation;
    A && d.push(A);
  }
  if (o) {
    const p = () => ie.update(() => {
      o && c1(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function As(e, t, n = {}) {
  const i = hn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(If(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return p1(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function p1(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(As(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Ef(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function m1(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => As(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = As(e, t, n);
  else {
    const r = typeof t == "function" ? hn(e, t, n.custom) : t;
    i = Promise.all(If(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const g1 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, x1 = (e) => (t) => t.test(e), y1 = [Xn, _, wt, Mt, Fg, Ig, g1], ic = (e) => y1.find(x1(e));
function b1(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ua(e) : !0;
}
const w1 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function v1(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !w1.has(s) && Wg(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ka(n, r));
}
class Ff extends Ma {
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
      if (typeof d == "string" && (d = d.trim(), pa(d))) {
        const h = Lf(d, n.current);
        h !== void 0 && (t[u] = h), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Na.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = ic(r), a = ic(s), l = $l(r), c = $l(s);
    if (l !== c && dn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Yl(o) && Yl(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else dn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || b1(t[r])) && i.push(r);
    i.length && v1(t, i, n);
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
const Pa = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ea = [];
function k1(e) {
  it(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Of(e), Ea.unshift(e);
}
function Of(e) {
  gn(Ea, e);
}
function M1(e) {
  return Ea.find((t) => t.test(e));
}
function Bf(e, t, n = {}, i) {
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
    u.start(no(l, u, c, o && Na.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function $f(e, t, n, i, r) {
  return Bf((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = S1(l) ?? e.read(t, s, l), it(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Et(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function S1(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function _n(e) {
  return ca(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Qn(e) {
  return ca(e) && "ownerSVGElement" in e;
}
const Dt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Da(e, t, n) {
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
class T1 {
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
function La(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new T1(t);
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
const A1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, rc = {};
function C1(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (rc[o] || (rc[o] = (A1[o] || o) + "(")) + Dt(a, ps[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Dt(r, ps.pathRotation) + ")"), t || "none";
}
const N1 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Co = (e, t) => Dt(e.get(t)?.get(), vt[t]), Ra = (e, t, n, i) => {
  let r, s;
  if (Lt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Ht.indexOf(a) - Ht.indexOf(l)));
    }
    t.get("transform") || (!_n(e) && !t.get("transformBox") && Ra(e, t, "transformBox", new gi("fill-box")), t.set("transform", new gi("none"), () => {
      e.style.transform = C1(t);
    })), s = t.get("transform");
  } else N1.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new gi(""), () => {
    const o = Co(t, "originX") ?? "50%", a = Co(t, "originY") ?? "50%", l = Co(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : Sa(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Dt(i.get(), vt[n]);
  };
  return t.set(n, i, r, s);
}, P1 = (e) => _n(e) || Qn(e), zf = (e, t) => {
  if (Lt.has(t))
    return vf(e, t);
  const n = getComputedStyle(e), i = Sa(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, E1 = /* @__PURE__ */ La(Ra, {
  test: P1,
  read: zf
}), D1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, L1 = Ht.length;
function R1(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < L1; o++) {
    const a = Ht[o], l = e[a];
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
      const u = Dt(l, vt[a]);
      if (!c) {
        r = !1;
        const d = D1[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Dt(s, vt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Va(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Lt.has(l)) {
      o = !0;
      continue;
    } else if (tf(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Dt(c, vt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = R1(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const V1 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, I1 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function F1(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? V1 : I1;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Ia = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function jf(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Va(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: h } = e;
  for (const m of Ia)
    d[m] !== void 0 && (h[m] = d[m], delete d[m]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && F1(d, r, s, o, !1);
}
function O1(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const oc = (e, t, n, i, r = n) => {
  const s = O1(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = ji(r));
  const o = vt[n] || vt[r], a = s ? () => {
    e[r] = Dt(i.get(), vt[n]);
  } : () => {
    const l = Dt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function B1(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new gi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const $1 = (e, t, n, i) => n.startsWith("path") ? B1(e, t, n, i) : n.startsWith("attr") ? oc(e, t, n, i, Wf(n)) : (n in e.style ? Ra : oc)(e, t, n, i), z1 = (e, t) => Lt.has(t) ? vt[t]?.default || 0 : Ia.includes(t) ? zf(e, t) : (t = Wf(t), e.getAttribute(ji(t)) ?? e.getAttribute(t) ?? void 0), j1 = /* @__PURE__ */ La($1, {
  test: Qn,
  read: z1
});
function Wf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function _f({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function W1({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function _1(e, t) {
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
function Cs({ scale: e, scaleX: t, scaleY: n }) {
  return !No(e) || !No(t) || !No(n);
}
function rn(e) {
  return Cs(e) || Uf(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Uf(e) {
  return sc(e.x) || sc(e.y);
}
function sc(e) {
  return e && e !== "0%";
}
function Fr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function ac(e, t, n, i, r) {
  return r !== void 0 && (e = Fr(e, r, i)), Fr(e, n, i) + t;
}
function Ns(e, t = 0, n = 1, i, r) {
  e.min = ac(e.min, t, n, i, r), e.max = ac(e.max, t, n, i, r);
}
function Hf(e, { x: t, y: n }) {
  Ns(e.x, t.translate, t.scale, t.originPoint), Ns(e.y, n.translate, n.scale, n.originPoint);
}
const lc = 0.999999999999, cc = 1.0000000000001;
function U1(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (bt(e.x, -s.scroll.offset.x), bt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Hf(e, o)), i && rn(s.latestValues) && yr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < cc && t.x > lc && (t.x = 1), t.y < cc && t.y > lc && (t.y = 1);
}
function bt(e, t) {
  e.min += t, e.max += t;
}
function uc(e, t, n, i, r = 0.5) {
  const s = se(e.min, e.max, r);
  Ns(e, t, n, s, i);
}
function dc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function yr(e, t, n) {
  const i = n ?? e;
  uc(e.x, dc(t.x, i.x), t.scaleX, t.scale, t.originX), uc(e.y, dc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Fa(e, t) {
  return _f(_1(e.getBoundingClientRect(), t));
}
function H1(e, t, n) {
  const i = Fa(e, n), { scroll: r } = t;
  return r && (bt(i.x, r.offset.x), bt(i.y, r.offset.y)), i;
}
const G1 = {}, q1 = (e) => Qn(e) ? j1 : E1;
class K1 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Ff;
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
    return Fa(this.current);
  }
  getProps() {
    return G1;
  }
}
function Y1(e, t, n, i) {
  if (i)
    return Bf((s) => i.getValue(s, null), t, n, i);
  const r = q1(e);
  return $f(r, e, t, n, new K1(r, e));
}
const X1 = /* @__PURE__ */ La((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ca(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Oa } = /* @__PURE__ */ Jd(queueMicrotask, !1), ut = {
  x: !1,
  y: !1
};
function Gf() {
  return ut.x || ut.y;
}
function Q1(e) {
  return e === "x" || e === "y" ? ut[e] ? null : (ut[e] = !0, () => {
    ut[e] = !1;
  }) : ut.x || ut.y ? null : (ut.x = ut.y = !0, () => {
    ut.x = ut.y = !1;
  });
}
function qf(e, t) {
  const n = Da(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Z1(e) {
  return !(e.pointerType === "touch" || Gf());
}
function J1(e, t, n = {}) {
  const [i, r, s] = qf(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", p);
    }, d = (y) => {
      c && (c(y), c = void 0), u();
    }, h = (y) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(y));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(y);
      }
    }, g = (y) => {
      if (!Z1(y))
        return;
      l = !1;
      const b = t(o, y);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const Kf = (e, t) => t ? e === t ? !0 : Kf(e, t.parentElement) : !1, Ba = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, ex = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function tx(e) {
  return ex.has(e.tagName) || e.isContentEditable === !0;
}
const nx = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function ix(e) {
  return nx.has(e.tagName) || e.isContentEditable === !0;
}
const br = /* @__PURE__ */ new WeakSet();
function fc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Po(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const rx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = fc(() => {
    if (br.has(n))
      return;
    Po(n, "down");
    const r = fc(() => {
      Po(n, "up");
    }), s = () => Po(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function hc(e) {
  return Ba(e) && !Gf();
}
const pc = /* @__PURE__ */ new WeakSet();
function ox(e, t, n = {}) {
  const [i, r, s] = qf(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!hc(a) || pc.has(a))
      return;
    br.add(l), n.stopPropagation && pc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", h, u), window.removeEventListener("pointercancel", m, u), br.has(l) && br.delete(l), hc(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || Kf(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", h, u), window.addEventListener("pointercancel", m, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), _n(a) && (a.addEventListener("focus", (c) => rx(c, r)), !tx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const wr = /* @__PURE__ */ new WeakMap();
let vr;
const Yf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Qn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], sx = /* @__PURE__ */ Yf("inline", "width", "offsetWidth"), ax = /* @__PURE__ */ Yf("block", "height", "offsetHeight");
function lx({ target: e, borderBoxSize: t }) {
  wr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return sx(e, t);
      },
      get height() {
        return ax(e, t);
      }
    });
  });
}
function cx(e) {
  e.forEach(lx);
}
function ux() {
  typeof ResizeObserver > "u" || (vr = new ResizeObserver(cx));
}
function dx(e, t) {
  vr || ux();
  const n = Da(e);
  return n.forEach((i) => {
    let r = wr.get(i);
    r || (r = /* @__PURE__ */ new Set(), wr.set(i, r)), r.add(t), vr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = wr.get(i);
      r?.delete(t), r?.size || vr?.unobserve(i);
    });
  };
}
const kr = /* @__PURE__ */ new Set();
let Bn;
function fx() {
  Bn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    kr.forEach((t) => t(e));
  }, window.addEventListener("resize", Bn);
}
function hx(e) {
  return kr.add(e), Bn || fx(), () => {
    kr.delete(e), !kr.size && typeof Bn == "function" && (window.removeEventListener("resize", Bn), Bn = void 0);
  };
}
function mc(e, t) {
  return typeof e == "function" ? hx(e) : dx(e, t);
}
function px(e) {
  return Qn(e) && e.tagName === "svg";
}
function mx(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = pf(r, s, o);
  return t ? a(i) : a;
}
const gc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), $n = () => ({
  x: gc(),
  y: gc()
}), xc = () => ({ min: 0, max: 0 }), Se = () => ({
  x: xc(),
  y: xc()
}), Xf = /* @__PURE__ */ new WeakMap();
function io(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ai(e) {
  return typeof e == "string" || Array.isArray(e);
}
const $a = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Or = ["initial", ...$a];
function ro(e) {
  if (io(e.animate))
    return !0;
  for (let t = 0; t < Or.length; t++)
    if (Ai(e[Or[t]]))
      return !0;
  return !1;
}
function Qf(e) {
  return !!(ro(e) || e.variants);
}
function gx(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ne(r))
      e.addValue(i, r);
    else if (Ne(s))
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
const Br = { current: null }, za = { current: !1 }, xx = typeof window < "u";
function Zf() {
  if (za.current = !0, !!xx)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Br.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Br.current = !1;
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
let $r = {};
function Jf(e) {
  $r = e;
}
function yx() {
  return $r;
}
class bx {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Ma, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = ze.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = ro(n), this.isVariantNode = Qf(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && Ne(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Xf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (za.current || Zf(), this.shouldReduceMotion = Br.current), process.env.NODE_ENV !== "production" && eo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Ms.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new Nf({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Je(u)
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
    for (t in $r) {
      const n = $r[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Se();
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
    this.prevMotionValues = gx(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i != null && (typeof i == "string" && (la(i) || ua(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !nt.test(i) && nt.test(n) && (i = ka(t, n))
    ), this.setBaseTarget(t, Ne(i) ? i.get() : i)), Ne(i) ? i.get() : i;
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
      const s = Ca(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ne(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Lr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Oa.render(this.render);
  }
}
class eh extends bx {
  constructor() {
    super(...arguments), this.KeyframeResolver = Ff;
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
    Ne(t) && (this.childSubscription = t.on("change", (n) => {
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
function th(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function bc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const ci = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (_.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = bc(e, t.target.x), i = bc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, wx = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = nt.parse(e);
    if (r.length > 5)
      return i;
    const s = nt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = se(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ps = {
  borderRadius: {
    ...ci,
    applyTo: [...Pa]
  },
  borderTopLeftRadius: ci,
  borderTopRightRadius: ci,
  borderBottomLeftRadius: ci,
  borderBottomRightRadius: ci,
  boxShadow: wx
};
function nh(e, { layout: t, layoutId: n }) {
  return Lt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ps[e] || e === "opacity");
}
function ja(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ne(i[o]) || r && Ne(r[o]) || nh(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function vx(e) {
  return window.getComputedStyle(e);
}
class kx extends eh {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = th;
  }
  mount(t) {
    it(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Lt.has(n))
      return this.projection?.isProjecting ? xs(n) : vf(t, n);
    {
      const i = vx(t), r = (tf(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Fa(t, n);
  }
  build(t, n, i) {
    Va(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ja(t, n, i);
  }
}
const ih = /* @__PURE__ */ new Set([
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
]), rh = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Mx(e, t, n, i) {
  th(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(ih.has(r) ? r : ji(r), t.attrs[r]);
}
function oh(e, t, n) {
  const i = ja(e, t, n);
  for (const r in e)
    if (Ne(e[r]) || Ne(t[r])) {
      const s = Ht.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Sx extends eh {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Se;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Lt.has(n)) {
      const i = wf(n);
      return i && i.default || 0;
    }
    if (Ia.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = ih.has(n) ? n : ji(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return oh(t, n, i);
  }
  build(t, n, i) {
    jf(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Mx(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = rh(t.tagName), super.mount(t);
  }
}
const Tx = Or.length;
function sh(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? sh(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Tx; n++) {
    const i = Or[n], r = e.props[i];
    (Ai(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function ah(e, t) {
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
const Ax = [...$a].reverse(), Cx = $a.length;
function Nx(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => m1(e, n, i)));
}
function Px(e) {
  let t = Nx(e), n = wc(), i = !0, r = !1;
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
    const { props: u } = e, d = sh(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let b = 0; b < Cx; b++) {
      const v = Ax[b], w = n[v], S = u[v] !== void 0 ? u[v] : d[v], A = Ai(S), E = v === c ? w.isActive : null;
      E === !1 && (g = b);
      let N = S === d[v] && S !== u[v] && A;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), w.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !S && !w.prevProp || // Or if the prop doesn't define an animation
      io(S) || typeof S == "boolean")
        continue;
      if (v === "exit" && w.isActive && E !== !0) {
        w.prevResolvedValues && (p = {
          ...p,
          ...w.prevResolvedValues
        });
        continue;
      }
      const P = Ex(w.prevProp, S);
      let T = P || // If we're making this variant active, we want to always make it active
      v === c && w.isActive && !N && A || // If we removed a higher-priority variant (i is in reverse order)
      b > g && A, M = !1;
      const F = Array.isArray(S) ? S : [S];
      let U = F.reduce(s(v), {});
      E === !1 && (U = {});
      const { prevResolvedValues: G = {} } = w, re = {
        ...G,
        ...U
      }, R = (B) => {
        T = !0, m.has(B) && (M = !0, m.delete(B)), w.needsAnimating[B] = !0;
        const j = e.getValue(B);
        j && (j.liveStyle = !1);
      };
      for (const B in re) {
        const j = U[B], oe = G[B];
        if (p.hasOwnProperty(B))
          continue;
        let Me = !1;
        Ss(j) && Ss(oe) ? Me = !ah(j, oe) || P : Me = j !== oe, Me ? j != null ? R(B) : m.add(B) : j !== void 0 && m.has(B) ? R(B) : w.protectedKeys[B] = !0;
      }
      w.prevProp = S, w.prevResolvedValues = U, w.isActive && (p = { ...p, ...U }), (i || r) && e.blockInitialAnimation && (T = !1);
      const K = N && P;
      T && (!K || M) && h.push(...F.map((B) => {
        const j = { type: v };
        if (typeof B == "string" && (i || r) && !K && e.manuallyAnimateOnMount && e.parent) {
          const { parent: oe } = e, Me = hn(oe, B);
          if (oe.enteringChildren && Me) {
            const { delayChildren: we } = Me.transition || {};
            j.delay = Ef(oe.enteringChildren, e, we);
          }
        }
        return {
          animation: B,
          options: j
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
        const w = e.getBaseTarget(v), S = e.getValue(v);
        S && (S.liveStyle = !0), b[v] = w ?? null;
      }), h.push({ animation: b });
    }
    let y = !!h.length;
    return i && (u.initial === !1 || u.initial === u.animate) && !e.manuallyAnimateOnMount && (y = !1), i = !1, r = !1, y ? t(h) : Promise.resolve();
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
      n = wc(), r = !0;
    }
  };
}
function Ex(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !ah(t, e) : !1;
}
function Jt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function wc() {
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
function Es(e, t) {
  e.min = t.min, e.max = t.max;
}
function ct(e, t) {
  Es(e.x, t.x), Es(e.y, t.y);
}
function vc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const lh = 1e-4, Dx = 1 - lh, Lx = 1 + lh, ch = 0.01, Rx = 0 - ch, Vx = 0 + ch;
function _e(e) {
  return e.max - e.min;
}
function Ix(e, t, n) {
  return Math.abs(e - t) <= n;
}
function kc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = se(t.min, t.max, e.origin), e.scale = _e(n) / _e(t), e.translate = se(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Dx && e.scale <= Lx || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Rx && e.translate <= Vx || isNaN(e.translate)) && (e.translate = 0);
}
function xi(e, t, n, i) {
  kc(e.x, t.x, n.x, i ? i.originX : void 0), kc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Mc(e, t, n, i = 0) {
  const r = i ? se(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + _e(t);
}
function Fx(e, t, n, i) {
  Mc(e.x, t.x, n.x, i?.x), Mc(e.y, t.y, n.y, i?.y);
}
function Sc(e, t, n, i = 0) {
  const r = i ? se(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + _e(t);
}
function zr(e, t, n, i) {
  Sc(e.x, t.x, n.x, i?.x), Sc(e.y, t.y, n.y, i?.y);
}
function Tc(e, t, n, i, r) {
  return e -= t, e = Fr(e, 1 / n, i), r !== void 0 && (e = Fr(e, 1 / r, i)), e;
}
function Ox(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (wt.test(t) && (t = parseFloat(t), t = se(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = se(s.min, s.max, i);
  e === s && (a -= t), e.min = Tc(e.min, t, n, a, r), e.max = Tc(e.max, t, n, a, r);
}
function Ac(e, t, [n, i, r], s, o) {
  Ox(e, t[n], t[i], t[r], t.scale, s, o);
}
const Bx = ["x", "scaleX", "originX"], $x = ["y", "scaleY", "originY"];
function Cc(e, t, n, i) {
  Ac(e.x, t, Bx, n ? n.x : void 0, i ? i.x : void 0), Ac(e.y, t, $x, n ? n.y : void 0, i ? i.y : void 0);
}
function Nc(e) {
  return e.translate === 0 && e.scale === 1;
}
function uh(e) {
  return Nc(e.x) && Nc(e.y);
}
function Pc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function zx(e, t) {
  return Pc(e.x, t.x) && Pc(e.y, t.y);
}
function Ec(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function dh(e, t) {
  return Ec(e.x, t.x) && Ec(e.y, t.y);
}
function Dc(e) {
  return _e(e.x) / _e(e.y);
}
function Lc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function yt(e) {
  return [e("x"), e("y")];
}
function jx(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Wx = Pa.length, Rc = (e) => typeof e == "string" ? parseFloat(e) : e, Vc = (e) => typeof e == "number" || _.test(e);
function _x(e, t, n, i, r, s) {
  r ? (e.opacity = se(0, n.opacity ?? 1, Ux(i)), e.opacityExit = se(t.opacity ?? 1, 0, Hx(i))) : s && (e.opacity = se(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Wx; o++) {
    const a = Pa[o];
    let l = Ic(t, a), c = Ic(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Vc(l) === Vc(c) ? (e[a] = Math.max(se(Rc(l), Rc(c), i), 0), (wt.test(c) || wt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = se(t.rotate || 0, n.rotate || 0, i));
}
function Ic(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ux = /* @__PURE__ */ fh(0, 0.5, qd), Hx = /* @__PURE__ */ fh(0.5, 0.95, pt);
function fh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ qn(e, t, i));
}
function hh(e, t, n) {
  const i = Ne(e) ? e : Et(e);
  return i.start(no("", i, t, n)), i.animation;
}
function Ci(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Gx = (e, t) => e.depth - t.depth;
class qx {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    aa(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    gn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Gx), this.isDirty = !1, this.children.forEach(t);
  }
}
function Kx(e, t) {
  const n = ze.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Pt(i), e(s - t));
  };
  return ie.setup(i, !0), () => Pt(i);
}
function Mr(e) {
  return Ne(e) ? e.get() : e;
}
class Yx {
  constructor() {
    this.members = [];
  }
  add(t) {
    aa(this.members, t);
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
const Sr = {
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
}, Eo = ["", "X", "Y", "Z"], Xx = 1e3;
let Qx = 0;
function Do(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function ph(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Vf(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && ph(i);
}
function mh({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Qx++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(ey), this.nodes.forEach(sy), this.nodes.forEach(ay), this.nodes.forEach(ty);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new qx());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Lr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Qn(o) && !px(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, u && u(), u = Kx(h, 250), Sr.hasAnimatedSinceResize && (Sr.hasAnimatedSinceResize = !1, this.nodes.forEach(Bc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || fy, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), b = !this.targetLayout || !dh(this.targetLayout, m), v = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || v || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const w = {
            ...Aa(p, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (w.delay = 0, w.type = !1), this.startAnimation(w), this.setAnimationOrigin(u, v, w.path);
        } else
          d || Bc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(ly), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && ph(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(iy), this.nodes.forEach(Fc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Oc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(ry), this.nodes.forEach(oy), this.nodes.forEach(Zx), this.nodes.forEach(Jx)) : this.nodes.forEach(Oc), this.clearAllSnapshots();
      const a = ze.now();
      Te.delta = gt(0, 1e3 / 60, a - Te.timestamp), Te.timestamp = a, Te.isProcessing = !0, vo.update.process(Te), vo.preRender.process(Te), vo.render.process(Te), Te.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Oa.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(ny), this.sharedNodes.forEach(cy);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !_e(this.snapshot.measuredBox.x) && !_e(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Se()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !uh(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || rn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), hy(l), {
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
        return Se();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(py))) {
        const { scroll: c } = this.root;
        c && (bt(a.x, c.offset.x), bt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Se();
      if (ct(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && ct(a, o), bt(a.x, u.offset.x), bt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Se();
      ct(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (bt(c.x, -d.scroll.offset.x), bt(c.y, -d.scroll.offset.y)), rn(d.latestValues) && yr(c, d.latestValues, d.layout?.layoutBox);
      }
      return rn(this.latestValues) && yr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Se();
      ct(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!rn(c.latestValues))
          continue;
        let u;
        c.instance && (Cs(c.latestValues) && c.updateSnapshot(), u = Se(), ct(u, c.measurePageBox())), Cc(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return rn(this.latestValues) && Cc(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Te.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Te.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Se(), this.targetWithTransforms = Se()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Fx(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : ct(this.target, this.layout.layoutBox), Hf(this.target, this.targetDelta)) : ct(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Cs(this.parent.latestValues) || Uf(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Se(), this.relativeTargetOrigin = Se(), zr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), ct(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Te.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      ct(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      U1(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Se());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (vc(this.prevProjectionDelta.x, this.projectionDelta.x), vc(this.prevProjectionDelta.y, this.projectionDelta.y)), xi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !Lc(this.projectionDelta.x, this.prevProjectionDelta.x) || !Lc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, h = $n();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = Se(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = p !== g, b = this.getStack(), v = !b || b.members.length <= 1, w = !!(y && !v && this.options.crossfade === !0 && !this.path.some(dy));
      this.animationProgress = 0;
      let S;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const N = E / 1e3, P = A?.(N);
        P ? (h.x.translate = P.x, h.x.scale = se(o.x.scale, 1, N), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = P.y, h.y.scale = se(o.y.scale, 1, N), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : ($c(h.x, o.x, N), $c(h.y, o.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (zr(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), uy(this.relativeTarget, this.relativeTargetOrigin, m, N), S && zx(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = Se()), ct(S, this.relativeTarget)), y && (this.animationValues = d, _x(d, u, this.latestValues, N, w, v)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Pt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        Sr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Et(0)), this.motionValue.jump(0, !1), this.currentAnimation = hh(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), g0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Xx), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && gh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Se();
          const d = _e(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const h = _e(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + h;
        }
        ct(a, u), yr(a, c), xi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Yx()), this.sharedNodes.get(o).add(a);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Mr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Mr(a?.pointerEvents) || ""), this.hasProjected && !rn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = jx(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: h, y: m } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const p in Ps) {
        if (u[p] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: b } = Ps[p], v = d === "none" ? u[p] : g(u[p], c);
        if (y) {
          const w = y.length;
          for (let S = 0; S < w; S++)
            o[y[S]] = v;
        } else
          b ? this.options.visualElement.renderState.vars[p] = v : o[p] = v;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Mr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Fc), this.root.sharedNodes.clear();
    }
  };
}
function Zx(e) {
  e.updateLayout();
}
function Jx(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      yt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], h = _e(d);
        d.min = n[u].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Es(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else gh(r, t.layoutBox, n) && yt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], h = _e(n[u]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + h);
    });
    const o = $n();
    xi(o, n, t.layoutBox);
    const a = $n();
    s ? xi(a, e.applyTransform(i, !0), t.measuredBox) : xi(a, n, t.layoutBox);
    const l = !uh(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: h } = u;
        if (d && h) {
          const m = e.options.layoutAnchor || void 0, p = Se();
          zr(p, t.layoutBox, d.layoutBox, m);
          const g = Se();
          zr(g, n, h.layoutBox, m), dh(p, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function ey(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function ty(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function ny(e) {
  e.clearSnapshot();
}
function Fc(e) {
  e.clearMeasurements();
}
function iy(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Oc(e) {
  e.isLayoutDirty = !1;
}
function ry(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function oy(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Bc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function sy(e) {
  e.resolveTargetDelta();
}
function ay(e) {
  e.calcProjection();
}
function ly(e) {
  e.resetSkewAndRotation();
}
function cy(e) {
  e.removeLeadSnapshot();
}
function $c(e, t, n) {
  e.translate = se(t.translate, 0, n), e.scale = se(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function zc(e, t, n, i) {
  e.min = se(t.min, n.min, i), e.max = se(t.max, n.max, i);
}
function uy(e, t, n, i) {
  zc(e.x, t.x, n.x, i), zc(e.y, t.y, n.y, i);
}
function dy(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const fy = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, jc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Wc = jc("applewebkit/") && !jc("chrome/") ? Math.round : pt;
function _c(e) {
  e.min = Wc(e.min), e.max = Wc(e.max);
}
function hy(e) {
  _c(e.x), _c(e.y);
}
function gh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Ix(Dc(t), Dc(n), 0.2);
}
function py(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const my = mh({
  attachResizeListener: (e, t) => Ci(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Lo = {
  current: void 0
}, xh = mh({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Lo.current) {
      const e = new my({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Lo.current = e;
    }
    return Lo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), oo = yn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Uc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function gy(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Uc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Uc(e[r], null);
        }
      };
  };
}
function xy(...e) {
  return Zr.useCallback(gy(...e), e);
}
class yy extends Zr.Component {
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
function by({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = st(), a = O(null), l = O({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ce(oo), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = xy(a, u);
  return Qs(() => {
    const { width: h, height: m, top: p, left: g, right: y, bottom: b, direction: v } = l.current;
    if (t || s === !1 || !a.current || !h || !m)
      return;
    const w = v === "rtl", S = n === "left" ? w ? `right: ${y}` : `left: ${g}` : w ? `left: ${g}` : `right: ${y}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${S}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(E) && N.removeChild(E);
    };
  }, [t]), f(yy, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Zr.cloneElement(e, { ref: d }) });
}
const wy = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Fi(vy), d = st(), h = O(n), m = O(i);
  ki(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = Ue(() => (p = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (y) => {
      u.set(y, !0);
      for (const b of u.values())
        if (!b)
          return;
      i && i();
    },
    register: (y) => (u.set(y, !1), () => {
      u.delete(y), !h.current && !u.size && m.current?.();
    })
  }), [n, u, i]);
  return s && p && (g = { ...g }), Ue(() => {
    u.forEach((y, b) => u.set(b, !1));
  }, [n]), Zr.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = f(by, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), f(Oi.Provider, { value: g, children: e });
};
function vy() {
  return /* @__PURE__ */ new Map();
}
function Wa(e = !0) {
  const t = Ce(Oi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = st();
  z(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = be(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function ky() {
  return My(Ce(Oi));
}
function My(e) {
  return e === null ? !0 : e.isPresent;
}
const rr = (e) => e.key || "";
function Hc(e) {
  const t = [];
  return Mm.forEach(e, (n) => {
    Sm(n) && t.push(n);
  }), t;
}
const He = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Wa(o), h = Ue(() => Hc(e), [e]), m = o && !u ? [] : h.map(rr), p = O(!0), g = O(h), y = Fi(() => /* @__PURE__ */ new Map()), b = O(/* @__PURE__ */ new Set()), [v, w] = $(h), [S, A] = $(h);
  ki(() => {
    o && !u && !S.length && d?.();
  }, [u, o, S.length, d]), ki(() => {
    p.current = !1, g.current = h;
    for (let P = 0; P < S.length; P++) {
      const T = rr(S[P]);
      m.includes(T) ? (y.delete(T), b.current.delete(T)) : y.get(T) !== !0 && y.set(T, !1);
    }
  }, [S, m.length, m.join("-")]);
  const E = [];
  if (h !== v) {
    let P = [...h], T = 0;
    for (const M of S) {
      const F = m.indexOf(rr(M));
      F === -1 ? (P.splice(T++, 0, M), E.push(M)) : T = F + E.length + 1;
    }
    return s === "wait" && E.length && (P = E), A(Hc(P)), w(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = Ce(sa);
  return f(X, { children: S.map((P) => {
    const T = rr(P), M = o && !u ? !1 : h === S || m.includes(T), F = () => {
      if (b.current.has(T))
        return;
      if (y.has(T))
        b.current.add(T), y.set(T, !0);
      else
        return;
      let U = !0;
      y.forEach((G) => {
        G || (U = !1);
      }), U && (N?.(), A(g.current), o && d?.(), i && i());
    };
    return f(wy, { isPresent: M, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: M ? void 0 : F, anchorX: a, anchorY: l, children: P }, T);
  }) });
}, yh = yn({ strict: !1 }), Gc = {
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
let qc = !1;
function Sy() {
  if (qc)
    return;
  const e = {};
  for (const t in Gc)
    e[t] = {
      isEnabled: (n) => Gc[t].some((i) => !!n[i])
    };
  Jf(e), qc = !0;
}
function bh() {
  return Sy(), yx();
}
function Ty(e) {
  const t = bh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Jf(t);
}
const so = /* @__PURE__ */ yn({});
function Ay(e, t) {
  if (ro(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ai(n) ? n : void 0,
      animate: Ai(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Cy(e) {
  const { initial: t, animate: n } = Ay(e, Ce(so));
  return Ue(() => ({ initial: t, animate: n }), [Kc(t), Kc(n)]);
}
function Kc(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const _a = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function wh(e, t, n) {
  for (const i in t)
    !Ne(t[i]) && !nh(i, n) && (e[i] = t[i]);
}
function Ny({ transformTemplate: e }, t) {
  return Ue(() => {
    const n = _a();
    return Va(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Py(e, t) {
  const n = e.style || {}, i = {};
  return wh(i, n, e), Object.assign(i, Ny(e, t)), i;
}
function Ey(e, t) {
  const n = {}, i = Py(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const vh = () => ({
  ..._a(),
  attrs: {}
});
function Dy(e, t, n, i) {
  const r = Ue(() => {
    const s = vh();
    return jf(s, t, rh(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    wh(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const Ly = /* @__PURE__ */ new Set([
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
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Ly.has(e);
}
function Ry(e, t) {
  return e.startsWith("on") ? !jr(e) : t?.(e) ?? !jr(e);
}
function Vy(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ne(e[s]) || (Ry(s, i) || n === !0 && jr(s) || !t && !jr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Iy = [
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
function Ua(e) {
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
      !!(Iy.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Fy(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Ua(e) ? Dy : Ey)(t, i, r, e), u = Vy(t, typeof e == "string", s, a), d = e !== Zs ? { ...u, ...c, ref: n } : {}, { children: h } = t, m = Ue(() => Ne(h) ? h.get() : h, [h]);
  return Tm(e, {
    ...d,
    children: m
  });
}
function Oy({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: By(n, i, r, e),
    renderState: t()
  };
}
function By(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = Mr(s[h]);
  let { initial: o, animate: a } = e;
  const l = ro(e), c = Qf(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !io(d)) {
    const h = Array.isArray(d) ? d : [d];
    for (let m = 0; m < h.length; m++) {
      const p = Ca(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: y, ...b } = p;
        for (const v in b) {
          let w = b[v];
          if (Array.isArray(w)) {
            const S = u ? w.length - 1 : 0;
            w = w[S];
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
const kh = (e) => (t, n) => {
  const i = Ce(so), r = Ce(Oi), s = () => Oy(e, t, i, r);
  return n ? s() : Fi(s);
}, $y = /* @__PURE__ */ kh({
  scrapeMotionValuesFromProps: ja,
  createRenderState: _a
}), zy = /* @__PURE__ */ kh({
  scrapeMotionValuesFromProps: oh,
  createRenderState: vh
}), jy = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Wy(e, t, n) {
  const i = O(n);
  Qs(() => {
    i.current = n;
  });
  const r = O(null);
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
const Mh = yn({});
function Dn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function _y(e, t, n, i, r, s) {
  const { visualElement: o } = Ce(so), a = Ce(yh), l = Ce(Oi), c = Ce(oo), u = c.reducedMotion, d = c.skipAnimations, h = O(null), m = O(!1);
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
  const p = h.current, g = Ce(Mh);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Uy(h.current, n, r, g);
  const y = O(!1);
  Qs(() => {
    p && y.current && p.update(n, l);
  });
  const b = n[Rf], v = O(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return ki(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), v.current && p.animationState && p.animationState.animateChanges());
  }), z(() => {
    p && (!v.current && p.animationState && p.animationState.animateChanges(), v.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), v.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Uy(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Sh(e.parent)), e.projection.setOptions({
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
function Sh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Sh(e.parent);
}
function Ro(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Ty(i);
  const s = n ? n === "svg" : Ua(e), o = s ? zy : $y;
  function a(c, u) {
    let d;
    const h = {
      ...Ce(oo),
      ...c,
      layoutId: Hy(c)
    }, { isStatic: m, isValidProp: p } = h, g = Cy(c), y = o(c, m);
    if (!m && typeof window < "u") {
      Gy(h, i);
      const b = qy(h);
      d = b.MeasureLayout, g.visualElement = _y(e, y, h, r, b.ProjectionNode, s);
    }
    return k(so.Provider, { value: g, children: [d && g.visualElement ? f(d, { visualElement: g.visualElement, ...h }) : null, Fy(e, c, Wy(y, g.visualElement, u), y, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Js(a);
  return l[jy] = e, l;
}
function Hy({ layoutId: e }) {
  const t = Ce(sa).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Gy(e, t) {
  const n = Ce(yh).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? vn(!1, i, "lazy-strict-mode") : it(!1, i, "lazy-strict-mode");
  }
}
function qy(e) {
  const t = bh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Ky(e, t) {
  if (typeof Proxy > "u")
    return Ro;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Ro(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && eo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Ro(o, void 0, e, t)), n.get(o))
  });
}
const Yy = (e, t) => t.isSVG ?? Ua(e) ? new Sx(t) : new kx(t, {
  allowProjection: e !== Zs
});
class Xy extends qt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Px(t));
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
let Qy = 0;
class Zy extends qt {
  constructor() {
    super(...arguments), this.id = Qy++, this.isExitComplete = !1;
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
const Jy = {
  animation: {
    Feature: Xy
  },
  exit: {
    Feature: Zy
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
const eb = (e) => (t) => Ba(t) && e(t, Wi(t));
function yi(e, t, n, i) {
  return Ci(e, t, eb(n), i);
}
const Th = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Yc = (e, t) => Math.abs(e - t);
function tb(e, t) {
  const n = Yc(e.x, t.x), i = Yc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Xc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Ah {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = or(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Vo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = tb(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: b } = p, { timestamp: v } = Te;
      this.history.push({ ...b, timestamp: v });
      const { onStart: w, onMove: S } = this.handlers;
      g || (w && w(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = or(g, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: b, resumeAnimation: v } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && v && v(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Vo(p.type === "pointercancel" ? this.lastMoveEventInfo : or(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, w), b && b(p, w);
    }, !Ba(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Wi(t), c = or(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = Te;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, Vo(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Bi(yi(this.contextWindow, "pointermove", this.handlePointerMove, m), yi(this.contextWindow, "pointerup", this.handlePointerUp, m), yi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Xc.has(i.overflowX) || Xc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
function or(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Qc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Vo({ point: e }, t) {
  return {
    point: e,
    delta: Qc(e, Ch(t)),
    offset: Qc(e, nb(t)),
    velocity: ib(t, 0.1)
  };
}
function nb(e) {
  return e[0];
}
function Ch(e) {
  return e[e.length - 1];
}
function ib(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Ch(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Je(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Je(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ tt(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function rb(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? se(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? se(n, e, i.max) : Math.min(e, n)), e;
}
function Zc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function ob(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Zc(e.x, n, r),
    y: Zc(e.y, t, i)
  };
}
function Jc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function sb(e, t) {
  return {
    x: Jc(e.x, t.x),
    y: Jc(e.y, t.y)
  };
}
function ab(e, t) {
  let n = 0.5;
  const i = _e(e), r = _e(t);
  return r > i ? n = /* @__PURE__ */ qn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ qn(e.min, e.max - r, t.min)), gt(0, 1, n);
}
function lb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ds = 0.35;
function cb(e = Ds) {
  return e === !1 ? e = 0 : e === !0 && (e = Ds), {
    x: eu(e, "left", "right"),
    y: eu(e, "top", "bottom")
  };
}
function eu(e, t, n) {
  return {
    min: tu(e, t),
    max: tu(e, n)
  };
}
function tu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const ub = /* @__PURE__ */ new WeakMap();
class db {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Se(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Wi(d).point), this.stopAnimation();
    }, o = (d, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = Q1(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), yt((b) => {
        let v = this.getAxisMotionValue(b).get() || 0;
        if (wt.test(v)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const S = w.layout.layoutBox[b];
            S && (v = _e(S) * (parseFloat(v) / 100));
          }
        }
        this.originPoint[b] = v;
      }), g && ie.update(() => g(d, h), !1, !0), Ts(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = hb(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), y && ie.update(() => y(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Ah(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Th(this.visualElement),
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
    if (!i || !sr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = rb(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Dn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = ob(i.layoutBox, t) : this.constraints = !1, this.elastic = cb(n), r !== this.constraints && !Dn(t) && i && this.constraints && !this.hasMutatedConstraints && yt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = lb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Dn(t))
      return !1;
    const i = t.current;
    it(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = H1(i, r.root, this.visualElement.getTransformPagePoint());
    let o = sb(r.layout.layoutBox, s);
    if (n) {
      const a = n(W1(o));
      this.hasMutatedConstraints = !!a, a && (o = _f(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = yt((u) => {
      if (!sr(u, n, this.currentDirection))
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
    return Ts(this.visualElement, t), i.start(no(t, i, 0, n, this.visualElement, !1));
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
      if (!sr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - se(o, a, 0.5) + l);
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
        r[o] = ab({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), yt((o) => {
      if (!sr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(se(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    ub.set(this.visualElement, this);
    const t = this.visualElement.current, n = yi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), h = c.target, m = h !== t && ix(h);
      u && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Dn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = fb(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ie.read(r);
    const a = Ci(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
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
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Ds, dragMomentum: a = !0 } = t;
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
function nu(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function fb(e, t, n) {
  const i = mc(e, nu(n)), r = mc(t, nu(n));
  return () => {
    i(), r();
  };
}
function sr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function hb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class pb extends qt {
  constructor(t) {
    super(t), this.removeGroupControls = pt, this.removeListeners = pt, this.controls = new db(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || pt;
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
class mb extends qt {
  constructor() {
    super(...arguments), this.removePointerDownListener = pt;
  }
  onPointerDown(t) {
    this.session = new Ah(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Th(this.node)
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
    this.removePointerDownListener = yi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Fo = !1;
class gb extends Am {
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
    })), Sr.hasEverUpdated = !0;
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
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Oa.postRender(() => {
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
function Nh(e) {
  const [t, n] = Wa(), i = Ce(sa);
  return f(gb, { ...e, layoutGroup: i, switchLayoutGroup: Ce(Mh), isPresent: t, safeToRemove: n });
}
const xb = {
  pan: {
    Feature: mb
  },
  drag: {
    Feature: pb,
    ProjectionNode: xh,
    MeasureLayout: Nh
  }
};
function iu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ie.postRender(() => s(t, Wi(t)));
}
class yb extends qt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = J1(t, (n, i) => (iu(this.node, i, "Start"), (r) => iu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class bb extends qt {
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
    this.unmount = Bi(Ci(this.node.current, "focus", () => this.onFocus()), Ci(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function ru(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ie.postRender(() => s(t, Wi(t)));
}
class wb extends qt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = ox(t, (r, s) => (ru(this.node, s, "Start"), (o, { success: a }) => ru(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ls = /* @__PURE__ */ new WeakMap(), Oo = /* @__PURE__ */ new WeakMap(), vb = (e) => {
  const t = Ls.get(e.target);
  t && t(e);
}, kb = (e) => {
  e.forEach(vb);
};
function Mb({ root: e, ...t }) {
  const n = e || document;
  Oo.has(n) || Oo.set(n, {});
  const i = Oo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(kb, { root: e, ...t })), i[r];
}
function Sb(e, t, n) {
  const i = Mb(t);
  return Ls.set(e, n), i.observe(e), () => {
    Ls.delete(e), i.unobserve(e);
  };
}
const Tb = {
  some: 0,
  all: 1
};
class Ab extends qt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Tb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), h = c ? u : d;
      h && h(l);
    };
    this.stopObserver = Sb(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Cb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Cb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Nb = {
  inView: {
    Feature: Ab
  },
  tap: {
    Feature: wb
  },
  focus: {
    Feature: bb
  },
  hover: {
    Feature: yb
  }
}, Pb = {
  layout: {
    ProjectionNode: xh,
    MeasureLayout: Nh
  }
}, Eb = {
  ...Jy,
  ...Nb,
  ...xb,
  ...Pb
}, Db = /* @__PURE__ */ Ky(Eb, Yy);
function Wr(e) {
  const t = Fi(() => Et(e)), { isStatic: n } = Ce(oo);
  if (n) {
    const [, i] = $(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Ph(e, t) {
  const n = Wr(t()), i = () => n.set(t());
  return i(), ki(() => {
    const r = () => ie.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Pt(i);
    };
  }), n;
}
function Lb(e) {
  mi.current = [], e();
  const t = Ph(mi.current, e);
  return mi.current = void 0, t;
}
function Tr(e, t, n, i) {
  if (typeof e == "function")
    return Lb(e);
  const s = typeof t == "function" ? t : mx(t, n, i), o = Array.isArray(e) ? ou(e, s) : ou([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function ou(e, t) {
  const n = Fi(() => []);
  return Ph(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ge() {
  !za.current && Zf();
  const [e] = $(Br.current);
  return process.env.NODE_ENV !== "production" && eo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Ha(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Eh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Ha(t) ? Da(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Rb(e, t, n) {
  return e * (t + 1) + n * t;
}
function su(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Vb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (gn(e, r), i--);
  }
}
function Ib(e, t, n, i, r, s) {
  Vb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: se(r, s, i[o]),
      easing: /* @__PURE__ */ Qd(n, o)
    });
}
function Fb(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Ob(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Bb = "easeInOut", Bo = 20;
function $b(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, su(d, p.at, u, c));
      continue;
    }
    let [g, y, b = {}] = p;
    b.at !== void 0 && (d = su(d, b.at, u, c));
    let v = 0;
    const w = (S, A, E, N = 0, P = 0) => {
      const T = zb(S), { delay: M = 0, times: F = gf(T), type: U = t.type || "keyframes", repeat: G, repeatType: re, repeatDelay: R = 0, ...K } = A;
      let { ease: I = t.ease || "easeOut", duration: B } = A;
      const j = typeof M == "function" ? M(N, P) : M, oe = T.length, Me = Ta(U) ? U : r?.[U || "keyframes"];
      if (oe <= 2 && Me) {
        let at = 100;
        if (oe === 2 && _b(T)) {
          const It = T[1] - T[0];
          at = Math.abs(It);
        }
        const Vt = {
          ...t,
          ...K
        };
        B !== void 0 && (Vt.duration = /* @__PURE__ */ Je(B));
        const kn = df(Vt, at, Me);
        I = kn.ease, B = kn.duration;
      }
      B ?? (B = s);
      const we = d + j;
      F.length === 1 && F[0] === 0 && (F[1] = 1);
      const Ge = F.length - T.length;
      if (Ge > 0 && mf(F, Ge), T.length === 1 && T.unshift(null), G && vn(G < Bo, `Sequence segments can't repeat ${G} times — ignoring repeat option. Use a value below ${Bo} or apply repeat at the sequence level instead.`), G && G < Bo) {
        const at = B > 0 ? R / B : 0;
        B = Rb(B, G, R);
        const Vt = [...T], kn = [...F];
        I = Array.isArray(I) ? [...I] : [I];
        const It = [...I], Mn = re === "reverse" || re === "mirror";
        let Sn = Vt, ni = It;
        Mn && (Sn = [...Vt].reverse(), re === "reverse" && (ni = [...It].reverse().map((lt) => typeof lt == "function" ? /* @__PURE__ */ da(lt) : lt)));
        for (let lt = 0; lt < G; lt++) {
          const ii = Mn && lt % 2 === 0, Yi = ii ? Sn : Vt, Xi = ii ? ni : It, Qi = (lt + 1) * (1 + at);
          at > 0 && (T.push(T[T.length - 1]), F.push(Qi), I.push("linear")), T.push(...Yi);
          for (let Kt = 0; Kt < Yi.length; Kt++)
            F.push(kn[Kt] + Qi), I.push(Kt === 0 ? "linear" : /* @__PURE__ */ Qd(Xi, Kt - 1));
        }
        Fb(F, G, at);
      }
      const ti = we + B;
      Ib(E, T, I, F, we, ti), v = Math.max(j + B, v), h = Math.max(ti, h);
    };
    if (Ne(g)) {
      const S = au(g, a);
      w(y, b, lu("default", S));
    } else {
      const S = Eh(g, y, i, l), A = S.length;
      for (let E = 0; E < A; E++) {
        y = y, b = b;
        const N = S[E], P = au(N, a);
        for (const T in y)
          w(y[T], jb(b, T), lu(T, P), E, A);
      }
    }
    u = d, d += v;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const y = m[g];
      y.sort(Ob);
      const b = [], v = [], w = [];
      for (let N = 0; N < y.length; N++) {
        const { at: P, value: T, easing: M } = y[N];
        b.push(T), v.push(/* @__PURE__ */ qn(0, h, P)), w.push(M || "easeOut");
      }
      v[0] !== 0 && (v.unshift(0), b.unshift(b[0]), w.unshift(Bb)), v[v.length - 1] !== 1 && (v.push(1), b.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const S = o.get(p);
      S.keyframes[g] = b;
      const { type: A, ...E } = t;
      S.transition[g] = {
        ...E,
        duration: h,
        ease: w,
        times: v,
        ...n
      };
    }
  }), o;
}
function au(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function lu(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function zb(e) {
  return Array.isArray(e) ? e : [e];
}
function jb(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Wb = (e) => typeof e == "number", _b = (e) => e.every(Wb);
function Ub(e, t) {
  return Ne(e) || typeof e == "number" || typeof e == "string" && !Ha(t);
}
function Dh(e, t, n, i) {
  const r = [];
  if (Ub(e, t))
    r.push(hh(e, Ha(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Eh(e, t, i), o = s.length;
    it(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...Y1(l, t, c, Xf.get(l))) : r.push(...$f(M1(l) ?? X1, l, t, c));
    }
  }
  return r;
}
function Hb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Et(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return $b(r, t, n, { spring: Ti }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Dh(l, o, a));
  }), i;
}
function Gb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function qb(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), Gb(s)) {
      const { onComplete: h, ...m } = o || {};
      typeof h == "function" && (c = h), l = Hb(s, { ...u, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Dh(s, o, { ...u, ...m }, t);
    }
    const d = new Y0(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      gn(t.animations, d);
    })), d;
  }
  return r;
}
const Un = Object.assign(qb(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: k1,
  removeEffect: Of
}), Y = Db;
function Ga(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function IM(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Lh(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Zn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Lh(t);
}
function Rh(e, t = Date.now()) {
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
function qa(e, t = !1) {
  if (e < 0) return `-${qa(-e, t)}`;
  const n = e / 25.4, i = [16, 64].find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < 1.6 ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function Vh(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => qa(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function FM(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function ve(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Kb = typeof window > "u" ? z : Xe, Yb = le.out;
function Ka(e) {
  const t = O(null), [n, i] = $(0), [r, s] = $(!1), [o, a] = $(e), l = O(e);
  l.current !== e && (l.current = e, o && a(!1)), Kb(() => {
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
  const c = ge();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Z.settle, ease: Yb },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Xb = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function _r(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Qb({ startedAt: e, className: t }) {
  const [n, i] = $(() => Date.now());
  z(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ f("span", { "aria-hidden": "true", className: t, children: Zn(r) });
}
function Ih({ open: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ f(
    Y.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: le.out },
      children: /* @__PURE__ */ f(ee, { name: "chevron-down" })
    }
  );
}
function Fh({ open: e, id: t, className: n, children: i }) {
  const r = Ka(e);
  return /* @__PURE__ */ f(Y.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Zb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(_r(e, Date.now()))} seconds`;
  const n = _r(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Oh({ step: e, defaultOpen: t }) {
  const [n, i] = $(t ?? e.status === "failed");
  z(() => {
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
        className: W(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: W("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ f(ee, { name: Xb[e.status] }) }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: W("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ f(Qb, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Zn(_r(e, Date.now())) }),
          c ? /* @__PURE__ */ f(Ih, { open: n }) : null,
          /* @__PURE__ */ f("span", { className: "sr-only", children: Zb(e) })
        ]
      }
    ),
    /* @__PURE__ */ k(Fh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Jb(e) {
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
function ew({ steps: e, defaultCollapsed: t }) {
  const [n, i] = $(!t), r = st();
  z(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + _r(a, Date.now()), 0);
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
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ f(ee, { name: "dots" }) }),
          /* @__PURE__ */ k("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ k("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ f("span", { "aria-hidden": "true", children: "· " }),
            Zn(s)
          ] }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ f(Ih, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ f(Fh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ f(Oh, { step: o }, o.id)) })
  ] });
}
function tw({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ f("div", { className: "flex flex-col gap-[2px]", children: Jb(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ f(ew, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ f(Oh, { step: n.step }, n.step.id)
  ) });
}
function nw({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ k("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ f("span", { className: "text-pass", children: /* @__PURE__ */ f(ee, { name: "check" }) }),
      /* @__PURE__ */ f("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ f("span", { className: "text-fail", children: /* @__PURE__ */ f(ee, { name: "xmark" }) }),
      /* @__PURE__ */ k("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ k("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ f("span", { className: W("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ f(ee, { name: "warning" }) }),
      /* @__PURE__ */ f("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ f("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function iw({ startedAt: e }) {
  const [t, n] = $(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ f(X, { children: Zn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function OM({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Ga(e.revision) : null,
    n ? /* @__PURE__ */ f(iw, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Lh(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ f("span", { className: "text-pass", children: /* @__PURE__ */ f(ee, { name: "check" }) }) : n ? null : /* @__PURE__ */ f("span", { className: "text-fail", children: /* @__PURE__ */ f(ee, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ f("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ k("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ f(tw, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ f(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ f(nw, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ f("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function cu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Ni = lo(/[A-Za-z]/), Ya = lo(/[\dA-Za-z]/);
function rw(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function zn(e) {
  return e !== null && e < -2;
}
function et(e) {
  return e !== null && (e < 0 || e === 32);
}
function St(e) {
  return e === -2 || e === -1 || e === 32;
}
const ao = lo(new RegExp("\\p{P}|\\p{S}", "u")), xn = lo(/\s/);
function lo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function ow(e) {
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
      return cw;
    if (typeof e == "function")
      return uo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? sw(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        aw(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return lw(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function sw(e) {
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
function aw(e) {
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
function lw(e) {
  return uo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function uo(e) {
  return t;
  function t(n, i, r) {
    return !!(uw(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function cw() {
  return !0;
}
function uw(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Bh = [], dw = !0, bi = !1, Rs = "skip";
function $h(e, t, n, i) {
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
  const c = co(s), u = r ? 1 : -1;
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
      Object.defineProperty(y, "name", {
        value: "node (" + (h.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const b = !s || c(h, m, p[p.length - 1] || void 0);
      let v = Bh;
      if (a && b && (v = uu(a(h, p, m)), v[0] === bi))
        return v;
      if ("children" in h && h.children) {
        const w = (
          /** @type {UnistParent} */
          h
        );
        if (w.children && v[0] !== Rs) {
          let S = (r ? -1 : w.children.length) + u;
          const A = [...p, w];
          for (; S > -1 && S < w.children.length; ) {
            const E = w.children[S], N = d(E, S, A)();
            if (N[0] === bi)
              return N;
            S = typeof N[1] == "number" ? N[1] : S + u;
          }
        }
      }
      if (l && b) {
        const w = uu(l(h, p, m));
        if (w[0] === Rs)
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
function uu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [dw, e] : e == null ? Bh : [e];
}
function fw(e, t, n) {
  const r = co((n || {}).ignore || []), s = hw(t);
  let o = -1;
  for (; ++o < s.length; )
    $h(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Rs;
  }
  function l(c, u, d) {
    const h = u[u.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, y = !1, b = [];
    m.lastIndex = 0;
    let v = m.exec(c.value);
    for (; v; ) {
      const S = v.index, A = {
        index: v.index,
        input: v.input,
        stack: [...u, c]
      };
      let E = p(...v, A);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        m.lastIndex = S + 1;
      else {
        if (g !== S && w({ type: "text", value: c.value.slice(g, S) }), Array.isArray(E))
          for (const N of E) w(N);
        else E && w(E);
        g = S + v[0].length, y = !0;
      }
      if (!m.global)
        break;
      v = m.exec(c.value);
    }
    return y ? (g < c.value.length && w({ type: "text", value: c.value.slice(g) }), h.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function w(S) {
      const A = b[b.length - 1];
      A && A.type === "text" && S.type === "text" ? A.value += S.value : b.push(S);
    }
  }
}
function hw(e) {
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
    t.push([pw(r[0]), mw(r[1])]);
  }
  return t;
}
function pw(e) {
  return typeof e == "string" ? new RegExp(ow(e), "g") : e;
}
function mw(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const $o = "phrasing", zo = ["autolink", "link", "image", "label"];
function gw() {
  return {
    transforms: [Mw],
    enter: {
      literalAutolink: yw,
      literalAutolinkEmail: jo,
      literalAutolinkHttp: jo,
      literalAutolinkWww: jo
    },
    exit: {
      literalAutolink: kw,
      literalAutolinkEmail: vw,
      literalAutolinkHttp: bw,
      literalAutolinkWww: ww
    }
  };
}
function xw() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: $o,
        notInConstruct: zo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: $o,
        notInConstruct: zo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: $o,
        notInConstruct: zo
      }
    ]
  };
}
function yw(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function jo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function bw(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function ww(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function vw(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function kw(e) {
  this.exit(e);
}
function Mw(e) {
  fw(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Sw],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Tw]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Sw(e, t, n, i, r) {
  let s = "";
  if (!zh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !Aw(n)))
    return !1;
  const o = Cw(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function Tw(e, t, n, i) {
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
function Aw(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Cw(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = cu(e, "(");
  let s = cu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function zh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || xn(n) || ao(n)) && (!t || n !== 47);
}
function _i(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
jh.peek = Fw;
function Nw() {
  this.buffer();
}
function Pw(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Ew() {
  this.buffer();
}
function Dw(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Lw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = _i(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Rw(e) {
  this.exit(e);
}
function Vw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = _i(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Iw(e) {
  this.exit(e);
}
function Fw() {
  return "[";
}
function jh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function Ow() {
  return {
    enter: {
      gfmFootnoteCallString: Nw,
      gfmFootnoteCall: Pw,
      gfmFootnoteDefinitionLabelString: Ew,
      gfmFootnoteDefinition: Dw
    },
    exit: {
      gfmFootnoteCallString: Lw,
      gfmFootnoteCall: Rw,
      gfmFootnoteDefinitionLabelString: Vw,
      gfmFootnoteDefinition: Iw
    }
  };
}
function Bw(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: jh },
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
        t ? Wh : $w
      )
    )), c(), l;
  }
}
function $w(e, t, n) {
  return t === 0 ? e : Wh(e, t, n);
}
function Wh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const zw = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Xa.attention = Hw;
Xa.peek = Gw;
function jw() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: _w },
    exit: { strikethrough: Uw }
  };
}
function Ww() {
  return {
    handlers: { delete: Xa },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: zw
      }
    ]
  };
}
function _w(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Uw(e) {
  this.exit(e);
}
function Xa(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Hw() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Gw() {
  return "~";
}
function qw(e) {
  return e.length;
}
function Kw(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || qw, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const v = Yw(e[u][b]);
      if (n.alignDelimiters !== !1) {
        const w = r(v);
        y[b] = w, (l[b] === void 0 || w > l[b]) && (l[b] = w);
      }
      g.push(v);
    }
    o[u] = g, a[u] = y;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = du(i[d]);
  else {
    const g = du(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const h = [], m = [];
  for (; ++d < c; ) {
    const g = s[d];
    let y = "", b = "";
    g === 99 ? (y = ":", b = ":") : g === 108 ? y = ":" : g === 114 && (b = ":");
    let v = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - y.length - b.length
    );
    const w = y + "-".repeat(v) + b;
    n.alignDelimiters !== !1 && (v = y.length + v + b.length, v > l[d] && (l[d] = v), m[d] = v), h[d] = w;
  }
  o.splice(1, 0, h), a.splice(1, 0, m), u = -1;
  const p = [];
  for (; ++u < o.length; ) {
    const g = o[u], y = a[u], b = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const v = [];
    for (; ++d < b; ) {
      const w = g[d] || "";
      let S = "", A = "";
      if (n.alignDelimiters !== !1) {
        const E = l[d] - (y[d] || 0), N = s[d];
        if (N === 114)
          S = " ".repeat(E);
        else if (N === 99) {
          const P = E / 2;
          E % 2 ? (S = " ".repeat(P + 0.5), A = " ".repeat(P - 0.5)) : (S = " ".repeat(P), A = S);
        } else
          A = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !d && v.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && w === "") && (n.delimiterStart !== !1 || d) && v.push(" "), n.alignDelimiters !== !1 && v.push(S), v.push(w), n.alignDelimiters !== !1 && v.push(A), n.padding !== !1 && v.push(" "), (n.delimiterEnd !== !1 || d !== b - 1) && v.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? v.join("").replace(/ +$/, "") : v.join("")
    );
  }
  return p.join(`
`);
}
function Yw(e) {
  return e == null ? "" : String(e);
}
function du(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Xw(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    Qw
  );
  return r(), o;
}
function Qw(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Zw(e, t) {
  return fu(e, t.inConstruct, !0) && !fu(e, t.notInConstruct, !1);
}
function fu(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function hu(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Zw(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Jw(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function e2(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function t2(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function n2(e, t, n, i) {
  const r = t2(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (e2(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(s, i2);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Jw(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function i2(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Qa(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function r2(e, t, n, i) {
  const r = Qa(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function o2(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Pi(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Ur(e) {
  if (e === null || et(e) || xn(e))
    return 1;
  if (ao(e))
    return 2;
}
function Hr(e, t, n) {
  const i = Ur(e), r = Ur(t);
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
_h.peek = s2;
function _h(e, t, n, i) {
  const r = o2(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Hr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Pi(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Hr(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Pi(d));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: u.outside
  }, a + l + m;
}
function s2(e, t, n) {
  return n.options.emphasis || "*";
}
function Uh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), $h(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const a2 = {};
function Za(e, t) {
  const n = a2, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Hh(e, i, r);
}
function Hh(e, t, n) {
  if (l2(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return pu(e.children, t, n);
  }
  return Array.isArray(e) ? pu(e, t, n) : "";
}
function pu(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Hh(e[r], t, n);
  return i.join("");
}
function l2(e) {
  return !!(e && typeof e == "object");
}
function c2(e, t) {
  let n = !1;
  return Uh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, bi;
  }), !!((!e.depth || e.depth < 3) && Za(e) && (t.options.setext || n));
}
function u2(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (c2(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Pi(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
Gh.peek = d2;
function Gh(e) {
  return e.value || "";
}
function d2() {
  return "<";
}
qh.peek = f2;
function qh(e, t, n, i) {
  const r = Qa(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function f2() {
  return "!";
}
Kh.peek = h2;
function Kh(e, t, n, i) {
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
function h2() {
  return "!";
}
Yh.peek = p2;
function Yh(e, t, n) {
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
function p2() {
  return "`";
}
function Xh(e, t) {
  const n = Za(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Qh.peek = m2;
function Qh(e, t, n, i) {
  const r = Qa(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Xh(e, n)) {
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
function m2(e, t, n) {
  return Xh(e, n) ? "<" : "[";
}
Zh.peek = g2;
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
function g2() {
  return "[";
}
function Ja(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function x2(e) {
  const t = Ja(e), n = e.options.bulletOther;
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
function y2(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Jh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function b2(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? y2(n) : Ja(n);
  const a = e.ordered ? o === "." ? ")" : "." : x2(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Jh(n) === o && u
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
function w2(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function v2(e, t, n, i) {
  const r = w2(n);
  let s = n.bulletCurrent || Ja(n);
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
function k2(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const M2 = (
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
function S2(e, t, n, i) {
  return (e.children.some(function(o) {
    return M2(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function T2(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
ep.peek = A2;
function ep(e, t, n, i) {
  const r = T2(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Hr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Pi(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Hr(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Pi(d));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: u.outside
  }, a + l + m;
}
function A2(e, t, n) {
  return n.options.strong || "*";
}
function C2(e, t, n, i) {
  return n.safe(e.value, i);
}
function N2(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function P2(e, t, n) {
  const i = (Jh(n) + (n.options.ruleSpaces ? " " : "")).repeat(N2(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Vs = {
  blockquote: Xw,
  break: hu,
  code: n2,
  definition: r2,
  emphasis: _h,
  hardBreak: hu,
  heading: u2,
  html: Gh,
  image: qh,
  imageReference: Kh,
  inlineCode: Yh,
  link: Qh,
  linkReference: Zh,
  list: b2,
  listItem: v2,
  paragraph: k2,
  root: S2,
  strong: ep,
  text: C2,
  thematicBreak: P2
};
function E2() {
  return {
    enter: {
      table: D2,
      tableData: mu,
      tableHeader: mu,
      tableRow: R2
    },
    exit: {
      codeText: V2,
      table: L2,
      tableData: Wo,
      tableHeader: Wo,
      tableRow: Wo
    }
  };
}
function D2(e) {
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
function L2(e) {
  this.exit(e), this.data.inTable = void 0;
}
function R2(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Wo(e) {
  this.exit(e);
}
function mu(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function V2(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, I2));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function I2(e, t) {
  return t === "|" ? t : e;
}
function F2(e) {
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
    join: [O2],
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
    const b = u(m, g, y), v = b[0];
    if (v) {
      let w = m.align ? m.align.length : 0, S = -1;
      if (!w)
        for (; ++S < b.length; )
          b[S].length > w && (w = b[S].length);
      for (; v.length < w; ) v.push("");
    }
    return c(b, m.align);
  }
  function a(m, p, g, y) {
    const b = d(m, g, y), v = c([b]);
    return v.slice(0, v.indexOf(`
`));
  }
  function l(m, p, g, y) {
    const b = g.enter("tableCell"), v = g.enter("phrasing"), w = g.containerPhrasing(m, {
      ...y,
      before: s,
      after: s
    });
    return v(), b(), w;
  }
  function c(m, p) {
    return Kw(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(m, p, g) {
    const { children: y } = m;
    let b = -1;
    const v = [], w = p.enter("table");
    for (; ++b < y.length; )
      v[b] = d(y[b], p, g);
    return w(), v;
  }
  function d(m, p, g) {
    const { children: y } = m;
    let b = -1;
    const v = [], w = p.enter("tableRow");
    for (; ++b < y.length; )
      v[b] = l(y[b], m, p, g);
    return w(), v;
  }
  function h(m, p, g) {
    const y = Vs.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return y;
    const b = [];
    let v = 0, w = y.indexOf("|");
    for (; w !== -1; ) {
      let S = w;
      for (; S > v && y.charCodeAt(S - 1) === 92; )
        S--;
      b.push(y.slice(v, w)), (w - S) % 2 === 0 && b.push("\\"), v = w, w = y.indexOf("|", w + 1);
    }
    return b.push(y.slice(v)), b.join("");
  }
}
function O2(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && B2(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function B2(e, t) {
  let n = !1;
  return Uh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, bi;
  }), !!((!e.depth || e.depth < 3) && Za(e) && (t.options.setext || n));
}
function $2() {
  return {
    exit: {
      taskListCheckValueChecked: gu,
      taskListCheckValueUnchecked: gu,
      paragraph: j2
    }
  };
}
function z2() {
  return {
    handlers: { paragraph: W2 },
    join: [_2]
  };
}
function gu(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function j2(e) {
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
function W2(e, t, n, i) {
  if (!t || t.type !== "listItem" || tp(t) !== e)
    return Vs.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Vs.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function _2(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = tp(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function tp(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function U2() {
  return [
    gw(),
    Ow(),
    jw(),
    E2(),
    $2()
  ];
}
function H2(e) {
  return {
    extensions: [
      xw(),
      Bw(e),
      Ww(),
      F2(e),
      z2()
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
const xu = {}.hasOwnProperty;
function G2(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    q2(t, e[n]);
  return t;
}
function q2(e, t) {
  let n;
  for (n in t) {
    const r = (xu.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        xu.call(r, o) || (r[o] = []);
        const a = s[o];
        K2(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function K2(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Ar(e, 0, 0, i);
}
const Y2 = {
  tokenize: tv,
  partial: !0
}, np = {
  tokenize: nv,
  partial: !0
}, ip = {
  tokenize: iv,
  partial: !0
}, rp = {
  tokenize: rv,
  partial: !0
}, X2 = {
  tokenize: ov,
  partial: !0
}, op = {
  name: "wwwAutolink",
  tokenize: J2,
  previous: ap
}, sp = {
  name: "protocolAutolink",
  tokenize: ev,
  previous: lp
}, Rt = {
  name: "emailAutolink",
  tokenize: Z2,
  previous: cp
}, kt = {};
function Q2() {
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
kt[72] = [Rt, sp];
kt[104] = [Rt, sp];
kt[87] = [Rt, op];
kt[119] = [Rt, op];
function Z2(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Is(d) || !cp.call(i, i.previous) || el(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Is(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(X2, u, c)(d) : d === 45 || d === 95 || Ya(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Ni(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function J2(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !ap.call(i, i.previous) || el(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Y2, e.attempt(np, e.attempt(ip, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function ev(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && lp.call(i, i.previous) && !el(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Ni(d) && r.length < 5)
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
    return d === null || rw(d) || et(d) || xn(d) || ao(d) ? n(d) : e.attempt(np, e.attempt(ip, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function tv(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function nv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(rp, l, a)(c) : c === null || et(c) || xn(c) || c !== 45 && ao(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function iv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(rp, t, s)(o) : o === null || et(o) || xn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function rv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || et(a) || xn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || et(a) || xn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Ni(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Ni(a) ? (e.consume(a), o) : n(a);
  }
}
function ov(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Ya(s) ? n(s) : t(s);
  }
}
function ap(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || et(e);
}
function lp(e) {
  return !Ni(e);
}
function cp(e) {
  return !(e === 47 || Is(e));
}
function Is(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ya(e);
}
function el(e) {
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
function sv(e, t, n) {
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
const av = {
  partial: !0,
  tokenize: lv
};
function lv(e, t, n) {
  return i;
  function i(s) {
    return St(s) ? Tt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || zn(s) ? t(s) : n(s);
  }
}
const cv = {
  tokenize: xv,
  partial: !0
};
function uv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: pv,
        continuation: {
          tokenize: mv
        },
        exit: gv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: hv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: dv,
        resolveTo: fv
      }
    }
  };
}
function dv(e, t, n) {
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
function fv(e, t) {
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
function hv(e, t, n) {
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
      d === null || d === 91 || et(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(_i(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return et(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function pv(e, t, n) {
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
      p === null || p === 91 || et(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = _i(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return et(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), Tt(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function mv(e, t, n) {
  return e.check(av, t, e.attempt(cv, t, n));
}
function gv(e) {
  e.exit("gfmFootnoteDefinition");
}
function xv(e, t, n) {
  const i = this;
  return Tt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function yv(e) {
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
            m && Ar(h, h.length, 0, sv(m, o.slice(c + 1, l), a)), Ar(h, h.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Ar(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = Ur(c);
      if (p === 126)
        return d > 1 ? l(p) : (o.consume(p), d++, m);
      if (d < 2 && !n) return l(p);
      const y = o.exit("strikethroughSequenceTemporary"), b = Ur(p);
      return y._open = !b || b === 2 && !!g, y._close = !g || g === 2 && !!b, a(p);
    }
  }
}
class bv {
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
    wv(this, t, n, i);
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
function wv(e, t, n, i) {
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
function vv(e, t) {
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
function kv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Mv,
        resolveAll: Sv
      }
    }
  };
}
function Mv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(M) {
    let F = i.events.length - 1;
    for (; F > -1; ) {
      const {
        type: re
      } = i.events[F][1];
      if (re === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      re === "linePrefix")
        F--;
      else
        break;
    }
    const U = F > -1 ? i.events[F][1].type : null, G = U === "tableHead" || U === "tableRow" ? E : l;
    return G === E && i.parser.lazy[i.now().line] ? n(M) : G(M);
  }
  function l(M) {
    return e.enter("tableHead"), e.enter("tableRow"), c(M);
  }
  function c(M) {
    return M === 124 || (o = !0, s += 1), u(M);
  }
  function u(M) {
    return M === null ? n(M) : zn(M) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(M), e.exit("lineEnding"), m) : n(M) : St(M) ? Tt(e, u, "whitespace")(M) : (s += 1, o && (o = !1, r += 1), M === 124 ? (e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(M)));
  }
  function d(M) {
    return M === null || M === 124 || et(M) ? (e.exit("data"), u(M)) : (e.consume(M), M === 92 ? h : d);
  }
  function h(M) {
    return M === 92 || M === 124 ? (e.consume(M), d) : d(M);
  }
  function m(M) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(M) : (e.enter("tableDelimiterRow"), o = !1, St(M) ? Tt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(M) : p(M));
  }
  function p(M) {
    return M === 45 || M === 58 ? y(M) : M === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), g) : A(M);
  }
  function g(M) {
    return St(M) ? Tt(e, y, "whitespace")(M) : y(M);
  }
  function y(M) {
    return M === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(M), e.exit("tableDelimiterMarker"), b) : M === 45 ? (s += 1, b(M)) : M === null || zn(M) ? S(M) : A(M);
  }
  function b(M) {
    return M === 45 ? (e.enter("tableDelimiterFiller"), v(M)) : A(M);
  }
  function v(M) {
    return M === 45 ? (e.consume(M), v) : M === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(M), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(M));
  }
  function w(M) {
    return St(M) ? Tt(e, S, "whitespace")(M) : S(M);
  }
  function S(M) {
    return M === 124 ? p(M) : M === null || zn(M) ? !o || r !== s ? A(M) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(M)) : A(M);
  }
  function A(M) {
    return n(M);
  }
  function E(M) {
    return e.enter("tableRow"), N(M);
  }
  function N(M) {
    return M === 124 ? (e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), N) : M === null || zn(M) ? (e.exit("tableRow"), t(M)) : St(M) ? Tt(e, N, "whitespace")(M) : (e.enter("data"), P(M));
  }
  function P(M) {
    return M === null || M === 124 || et(M) ? (e.exit("data"), N(M)) : (e.consume(M), M === 92 ? T : P);
  }
  function T(M) {
    return M === 92 || M === 124 ? (e.consume(M), P) : P(M);
  }
}
function Sv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const h = new bv();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (yu(h, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = ar(h, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = ar(h, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = ar(h, t, s, r, n, d)) : o[1] !== 0 && (d = ar(h, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && yu(h, t, l, c, u), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = vv(t.events, n));
  }
  return e;
}
function ar(e, t, n, i, r, s) {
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
function yu(e, t, n, i, r) {
  const s = [], o = Ln(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Ln(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Tv = {
  name: "tasklistCheck",
  tokenize: Cv
};
function Av() {
  return {
    text: {
      91: Tv
    }
  };
}
function Cv(e, t, n) {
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
    return et(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return zn(l) ? t(l) : St(l) ? e.check({
      tokenize: Nv
    }, t, n)(l) : n(l);
  }
}
function Nv(e, t, n) {
  return Tt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Pv(e) {
  return G2([
    Q2(),
    uv(),
    yv(e),
    kv(),
    Av()
  ]);
}
const Ev = {};
function Dv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Ev, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Pv(n)), s.push(U2()), o.push(H2(n));
}
const Lv = ["img"], Rv = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ f("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ f("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ f("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ f("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ f("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ f("code", { className: W("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ f("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ f("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ f("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ f("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ f("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Vv = [Dv];
function BM({ content: e, streaming: t = !1 }) {
  const n = Ue(
    () => /* @__PURE__ */ f(
      Cm,
      {
        skipHtml: !0,
        remarkPlugins: Vv,
        disallowedElements: Lv,
        components: Rv,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ f("div", { className: W(t && "md-streaming"), children: n });
}
const Iv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Fv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function bu({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ f("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ f("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function $M({ spec: e }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ f("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ f(ee, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ f("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ f("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ k("div", { children: [
          /* @__PURE__ */ k("dt", { className: "sr-only", children: [
            ve(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ f("dd", { children: /* @__PURE__ */ k("details", { className: "group", children: [
            /* @__PURE__ */ k("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 break-words", children: ve(t.name) }),
              /* @__PURE__ */ k("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ k("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ f(ee, { name: "chevron-down" }) })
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
                ve(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = Fv(t);
        return /* @__PURE__ */ k(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ f("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: ve(t.name) }),
              /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ f("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Iv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ f(bu, { children: "Done when" }),
        /* @__PURE__ */ f("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ f("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ f(bu, { children: `${e.params.length} setting${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ f("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ f("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: ve(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Ov(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function zM({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((u) => t.includes(u)) : o, l = Ov(e), c = e.provisional && n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ f(ee, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ f("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ k("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: ve(e.name) }),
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
function jM(e) {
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
function WM({ designs: e, onChoose: t }) {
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
const Bv = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, $v = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ke = Js(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ k(
    "button",
    {
      ref: c,
      type: a,
      className: W(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Bv[t],
        t !== "accent" && "disabled:opacity-50",
        $v[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ f(ee, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ f(ee, { name: r }) : null
      ]
    }
  );
});
function fo({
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
      className: W(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ f(ee, { name: e }),
        /* @__PURE__ */ f("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const zv = le.out;
function Fs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = st(), a = ge(), l = O([]), [c, u] = $(null), d = e.findIndex((y) => y.value === n), h = d < 0 && n ? 0 : d, m = c ?? Math.max(h, 0), p = (y) => {
    const b = (y + e.length) % e.length;
    l.current[b]?.focus();
  }, g = (y) => {
    y !== n && (Gn("toggle"), i(y));
  };
  return /* @__PURE__ */ f(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (y) => {
        y.currentTarget.contains(y.relatedTarget) || u(null);
      },
      className: W(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        s
      ),
      children: e.map((y, b) => /* @__PURE__ */ k(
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
          onClick: () => g(y.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") p(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") p(b - 1);
            else if (v.key === "Home") p(0);
            else if (v.key === "End") p(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") g(y.value);
            else return;
            v.preventDefault();
          },
          className: W(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            r ? "px-2" : "px-2.5",
            b === h ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === h ? /* @__PURE__ */ f(
              Y.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : Z.settle, ease: zv },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ f("span", { className: "relative", children: y.label })
          ]
        },
        y.value
      ))
    }
  );
}
const jv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Wv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function _M(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function UM({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = $(""), [o, a] = $(null), [l, c] = $(""), [u, d] = $(null), [h, m] = $(null), p = e.filter((E) => E.state !== "open"), g = e.find((E) => E.state === "open"), [y, b] = $(g?.id);
  if (g && y !== g.id && (b(g.id), s(""), d(null)), !g) return null;
  const v = o ?? g.unit, w = h === g.id || !!i, S = async (E) => {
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
    E.preventDefault(), r.trim() && S({ size: r.trim(), unit: v, how: l || void 0 });
  };
  return /* @__PURE__ */ k("section", { "aria-label": `Size needed: ${ve(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ f("dl", { className: "flex flex-col gap-1.5", children: p.map((E) => /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ f("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: ve(E.name) }),
      /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ k("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ f("span", { className: "text-label truncate text-ink", children: ve(g.name) }),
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
              "aria-label": `Skip ${ve(g.name)}`,
              disabled: w,
              onClick: () => {
                S({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ k("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
          g.diagram ? /* @__PURE__ */ f("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${g.diagram}`, alt: `Where to measure ${ve(g.name)}` }) : null,
          /* @__PURE__ */ f("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ f("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ k(X, { children: [
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ k("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ f(
                "input",
                {
                  "aria-label": `${ve(g.name)} in ${v === "in" ? "inches" : "millimeters"}`,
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
                  className: W(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    u ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ f(Fs, { label: "Unit", options: jv, value: v, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            u ? /* @__PURE__ */ f("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: u }) : null
          ] }),
          /* @__PURE__ */ f(Fs, { label: "Measured with", options: Wv, value: l, onValueChange: c }),
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ f(ke, { type: "submit", variant: "accent", size: "md", disabled: w || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ k("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ k(ke, { className: "grow whitespace-nowrap", disabled: w, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ f(ke, { className: "grow whitespace-nowrap", disabled: w, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ f("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ f("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const HM = "3D printer";
function GM(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const _o = 1e4, wu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), vu = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function _v(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(un.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = wu(n.count);
  for (let A = 0; A < n.count; A++) {
    const E = a[A] = Math.round(n.getX(A) * _o), N = l[A] = Math.round(n.getY(A) * _o), P = c[A] = Math.round(n.getZ(A) * _o);
    let T = vu(E, N, P) & u.length - 1;
    for (; u[T] >= 0; T = T + 1 & u.length - 1) {
      const M = u[T];
      if (a[M] === E && l[M] === N && c[M] === P) break;
    }
    u[T] < 0 && (u[T] = A), o[A] = u[T];
  }
  const d = wu(r), h = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const b = (A, E) => {
    let N = vu(o[A], o[E], 0) & d.length - 1;
    for (; d[N] >= 0; N = N + 1 & d.length - 1) {
      const P = d[N];
      if (o[h[P]] === o[A] && o[m[P]] === o[E]) break;
    }
    return N;
  }, v = [], w = (A, E) => v.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(E), n.getY(E), n.getZ(E)), S = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let j = 0; j < 3; j++) S[j] = i ? i.getX(A + j) : A + j;
    const [E, N, P] = S;
    if (o[E] === o[N] || o[N] === o[P] || o[P] === o[E]) continue;
    const [T, M, F] = [n.getX(P) - n.getX(N), n.getY(P) - n.getY(N), n.getZ(P) - n.getZ(N)], [U, G, re] = [n.getX(E) - n.getX(N), n.getY(E) - n.getY(N), n.getZ(E) - n.getZ(N)];
    let [R, K, I] = [M * re - F * G, F * U - T * re, T * G - M * U];
    const B = Math.sqrt(R * R + K * K + I * I);
    B > 0 && ([R, K, I] = [R / B, K / B, I / B]);
    for (let j = 0; j < 3; j++) {
      const [oe, Me] = [S[j], S[(j + 1) % 3]], we = d[b(Me, oe)];
      if (we >= 0 && g[we]) {
        R * p[we * 3] + K * p[we * 3 + 1] + I * p[we * 3 + 2] <= s && w(oe, Me), g[we] = 0;
        continue;
      }
      const Ge = b(oe, Me);
      d[Ge] >= 0 || (d[Ge] = y, h[y] = oe, m[y] = Me, p.set([R, K, I], y * 3), g[y++] = 1);
    }
  }
  for (let A = 0; A < y; A++) g[A] && w(h[A], m[A]);
  return new Float32Array(v);
}
const Ei = 256, Uv = Ei * 8, ku = /* @__PURE__ */ new WeakMap();
function Hv(e) {
  const t = ku.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Ei * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Ei * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const h = n.getComponent(u, d);
        h < a[d] && (a[d] = h), h > l[d] && (l[d] = h);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return ku.set(e, r), r;
}
function Mu(e, t, { origin: n, direction: i }) {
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
function Gv(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Uv * 3) return me.prototype.raycast.call(this, e, t);
  const r = Hv(n), s = new Nm().copy(e.ray).applyMatrix4(new Hn().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Mu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Mu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Ei * 3, count: (l / 6 + 1 - c) * Ei * 3 }, me.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Ee = {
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
}, Os = [Ee.part, 15131096, 5212803, 9202334, 5991296, 12159594], Di = () => mn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ee.stage, gridMinor: Ee.gridMinor, gridMajor: Ee.gridMajor, gridBorder: Ee.gridBorder }, qv = { fail: 0.4, warn: 0.38 }, Kv = 0.62, Yv = 25, up = (e, t) => e === "fail" ? t.fail : t.warn, pi = (e, t) => {
  const n = new wn();
  return n.setAttribute("position", new Gt(new Float32Array(e), 3)), new vi(n, t);
};
function Xv([e, t], n = 10) {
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
  ], d = Di(), h = new pe();
  return h.add(
    pi(a, new At({ color: d.gridMinor, toneMapped: !1 })),
    pi(l, new At({ color: d.gridMajor, toneMapped: !1 })),
    pi(u, new At({ color: d.gridBorder, toneMapped: !1 })),
    pi(c, new At({ color: Ee.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function Qv(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Di(), a = new pe(), l = [new Ct(o.gridMinor), new Ct(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: h, shades: m } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], b = y.map((v) => un.clamp((i - Math.hypot(p, v)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        h.push(p, y[0], 0, p, y[1], 0, y[0], p, 0, y[1], p, 0);
        for (const v of [...b, ...b]) m.push(d.r, d.g, d.b, v);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const h = pi(u, new At({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    h.geometry.setAttribute("color", new Gt(new Float32Array(d), 4)), a.add(h);
  }
  return a;
}
function Zv(e) {
  const t = new pe(), n = new je({ color: Di().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new me(new Jr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const lr = 1.2;
function Jv(e) {
  const t = new me(
    new Dd(1, lr, lr),
    new je({ color: Ee.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + lr * 2, lr / 2), t;
}
const dp = (e) => {
  const t = e.getSize(new V());
  return Math.max(t.x, t.y, t.z) || 10;
}, Su = [0.8, 0.64], ek = new V(0.7, -0.75, 0.6);
function Li(e, t, n, i = ek) {
  const r = n.getCenter(new V()), s = dp(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new V().setFromMatrixColumn(e.matrixWorld, 0), l = new V().setFromMatrixColumn(e.matrixWorld, 1), c = new V().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new V();
  for (let h = 0; h < 8; h++) {
    d.set(h & 1 ? n.max.x : n.min.x, h & 2 ? n.max.y : n.min.y, h & 4 ? n.max.z : n.min.z).sub(r);
    const m = d.dot(c);
    u = Math.max(
      u,
      m + Math.abs(d.dot(a)) / (o * e.aspect * Su[0]),
      m + Math.abs(d.dot(l)) / (o * Su[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function tk(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function fp(e, t, n) {
  const i = dp(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function hp(e, t) {
  return e.updateMatrixWorld(), new Rm().setFromProjectionMatrix(
    new Hn().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const nk = /^color-([0-9a-f]{6})-/, ik = /^piece-\d+-1$/, rk = /^hardware-(brass|steel|rubber|bulb)$/, tl = (e) => rk.test(e), Qe = (e) => e === "context" || tl(e);
function pp(e) {
  const t = nk.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const ok = /^body-\d+-(\d+)$/, Bs = (e) => e.userData.color;
function sk(e) {
  const t = e.filter(({ paint: o }) => !Qe(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => pp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Qe(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Os.length : a.index % 2;
    const l = ok.exec(o);
    return l ? Number(l[1]) % Os.length : null;
  });
}
const ak = 1.15, lk = (e) => new pn().setPositions(_v(e, Yv)), mp = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Vm).l < 0.2, ck = 0.42;
function $s(e, t = ck) {
  const n = new Ct(e);
  return mp(n) ? n.lerp(new Ct(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function uk(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) } };
  }), s = sk(r), o = new pe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const m = new Ed({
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
    const p = new me(h, m);
    p.raycast = Gv;
    for (const y of [].concat(c.material)) y.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (y) => {
      a.has(h) || a.set(h, lk(h)), p.add(new ht(a.get(h), new Ut({ color: y, linewidth: ak, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (tl(u)) {
      const y = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      m.color.setHex(b), m.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g($s(b));
      const v = new me(
        h,
        new je({ color: b, transparent: !0, opacity: 0.35, depthFunc: Pm, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      v.renderOrder = 2, p.add(v);
    } else if (u === "context")
      m.color.setHex(n.context), m.transparent = !0, m.opacity = dk, m.side = bn;
    else {
      const y = s[l], b = pp(u) ?? (u === "text" ? n.text : ik.test(u) ? n.pieceAlt : y !== null ? Os[y] : n.part);
      p.userData.color = b, m.color.setHex(b), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g($s(b));
    }
  }
  return o;
}
const dk = 0.9, fk = 0.16;
function Tu(e, t) {
  for (const n of Hi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? fk : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Ui = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Qe(t.name));
function hk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Ui(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function pk(e, t) {
  for (const n of Ui(e)) n.visible = !t.includes(n.userData.piece.index);
}
const gp = (e, t) => Ui(e).filter((n) => n.visible && n.userData.piece.index === t), mk = 0.06, gk = 0.25, cr = 1e-3;
function xk(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new V();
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
const yk = (e, t) => e.lo[0] < t.hi[0] - cr && t.lo[0] < e.hi[0] - cr && e.lo[1] < t.hi[1] - cr && t.lo[1] < e.hi[1] - cr, Au = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function xp(e, t, n = [0, 0, 1]) {
  const i = Ui(e), r = new V(...n).normalize(), s = new V().crossVectors(r, Math.abs(r.z) < 0.9 ? new V(0, 0, 1) : new V(1, 0, 0)).normalize(), o = [s, new V().crossVectors(r, s), r], a = xk(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = mk * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), h = [...a].sort(
    ([g, y], [b, v]) => y.lo[2] - v.lo[2] || Au(v) - Au(y) || g - b
  ), m = /* @__PURE__ */ new Map();
  for (const [g, y] of h) {
    let b = 0;
    for (const [v, w] of m) {
      const S = a.get(v);
      yk(y, S) && (b = Math.max(b, S.hi[2] + w + d - y.lo[2]));
    }
    m.set(g, b);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, b = a.get(y), v = [0, 1].map((w) => ((b.lo[w] + b.hi[w]) / 2 - p[w]) * gk);
    g.position.copy(o[0]).multiplyScalar(v[0]).addScaledVector(o[1], v[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Cu(e, t, n, i) {
  const s = t.intersectObjects(Hi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const bk = 5592405, wk = 0.75;
function vk(e, t) {
  for (const n of Ui(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? bk : 0);
    for (const r of n.children) r instanceof ht && r.material.color.copy($s(Bs(n), i ? wk : void 0));
  }
}
const Hi = (e) => e.children.filter((t) => t.isMesh && !Qe(t.name) && t.name !== "target");
function kk(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new mt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new mt();
  for (const a of Hi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new V()), s = new V(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Er()) : new Er();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Gr(e, t = !1) {
  const n = new mt(), i = new V();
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
const Nu = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Dm
};
function Mk(e, t) {
  const n = new je({
    ...Nu,
    clippingPlanes: [t],
    side: Em,
    stencilFail: xo,
    stencilZFail: xo,
    stencilZPass: xo
  }), i = new je({
    ...Nu,
    clippingPlanes: [t],
    side: Lm,
    stencilFail: yo,
    stencilZFail: yo,
    stencilZPass: yo
  });
  return [n, i].map((r) => new me(e.geometry, r));
}
function Sk(e, t, n, i) {
  const r = new wn();
  r.setAttribute("position", new Gt(new Float32Array(e), 3));
  const s = new je({
    color: up(t, i),
    transparent: !0,
    opacity: qv[t],
    side: bn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new me(r, s);
}
function Tk(e, t, n) {
  const i = new wn();
  i.setAttribute("position", new Gt(new Float32Array(e), 3));
  const r = new vi(
    new ea(i, 1),
    new At({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Ak(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new wn();
  o.setAttribute("position", new Gt(new Float32Array(s), 3));
  const a = new pe(), l = new vi(o, new At({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new vi(
    o,
    new At({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new me(new Ii(1, 12, 8), new je({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Uo = { color: Ee.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function Ck(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new me(new Ii(1, 12, 8), new je({ ...Uo, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new ht(new pn().setPositions(l), new Ut({ ...Uo, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new wn();
  o.setAttribute("position", new Gt(e.slice(), 3));
  const a = new me(o, new je({ ...Uo, opacity: s, side: bn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function Nk(e, t, n) {
  const i = new pe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new ht(new pn().setPositions(a), new Ut({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, mn() ? 10135221 : 4871523, 1.75, 1), r(o, Ee.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(nl(e[a].toArray(), "fail", n, Ee));
  return i;
}
function Pk(e, t, n, i) {
  const r = new pe();
  if (e.length === 0) return r;
  const s = new Ii(1, 12, 8), o = new je({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new me(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new wn();
    c.setAttribute("position", new Gt(new Float32Array([...a, ...l]), 3));
    const u = new vi(
      c,
      new At({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function nl(e, t, n, i) {
  const r = new je({ color: up(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new me(new Ii(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const Ek = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function he(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Ek(n.material));
  });
}
function zs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function yp(e, t, n, i = new Hn()) {
  if ("axis" in e) {
    const r = new V(...e.origin);
    return i.makeRotationAxis(new V(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function Dk(e, t) {
  const n = new Hn();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? zs(t.track, i) : -1;
    t && r >= 0 ? yp(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function ho(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Lk(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(ho) ? "mm" : "°";
}
function Rk(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && ho(a)) {
    const l = a[0], c = a[a.length - 1], u = new V(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), h = n.clone().project(r), m = new ft((d.x - h.x) * s / 2, (h.y - d.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new ft(Math.min(260, s * 0.45), 0);
}
function Vk(e, t) {
  const n = Pu(e, t.children.filter((i) => !Qe(i.name)));
  return n.path.length ? n : Pu(e, t.children);
}
function Pu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? zs(e, m) >= 0 : zs(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (y, b) => new V().fromBufferAttribute(p, b * g));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new V()).divideScalar(l.length), u = new V();
    if ("axis" in e) {
      const m = new V(...e.axis).normalize(), p = new V(...e.origin), g = (w) => w.clone().sub(p).addScaledVector(m, -w.clone().sub(p).dot(m)), y = Math.max(...l.map((w) => g(w).length()));
      let b = g(c);
      b.length() < y * 0.05 && (b = g(l.reduce((w, S) => g(S).length() > g(w).length() ? S : w)));
      const v = l.map((w) => w.clone().sub(p).dot(m));
      u.copy(p).addScaledVector(m, (Math.min(...v) + Math.max(...v)) / 2).addScaledVector(b.normalize(), y * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], g = new V(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      ho(m) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, b) => b.distanceTo(c) > y.distanceTo(c) ? b : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((m, p) => u.clone().applyMatrix4(yp(e, p, o))), h = d.reduce((m, p, g) => g ? m + p.distanceTo(d[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: d, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function Ik(e, t, n, i) {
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
const Fk = (e) => "matrices" in e && e.matrices.every(ho);
function Ok({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = O({ handle: null, tag: null }), o = O(null), a = O(!1), [l, c] = $(!1), u = () => {
    o.current = null, c(!1);
  }, d = (y) => (b) => {
    s.current[y] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = Fk(t), m = Lk(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ k(X, { children: [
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
        onPointerDown: (y) => {
          if (a.current = !1, y.button !== 0) return;
          const b = i()[n], v = y.currentTarget.offsetParent?.getBoundingClientRect();
          !b || !v || (y.currentTarget.setPointerCapture(y.pointerId), o.current = { id: y.pointerId, dx: b.x - (y.clientX - v.left), dy: b.y - (y.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (y) => {
          y.stopPropagation();
          const b = o.current, v = y.currentTarget.offsetParent?.getBoundingClientRect();
          if (!b || b.id !== y.pointerId || !v) return;
          const w = Ik(i(), b.frame, y.clientX - v.left + b.dx, y.clientY - v.top + b.dy);
          w !== b.frame && (b.frame = w, a.current = !0, r(w));
        },
        onPointerUp: (y) => {
          a.current && y.stopPropagation(), u();
        },
        onWheel: (y) => y.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", y.nativeEvent)),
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
const il = 5e3, Ho = 1e4, Go = /* @__PURE__ */ new WeakMap();
function Jn(e) {
  if (Go.has(e)) return Go.get(e);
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
  return Go.set(e, n), n;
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
const We = (e, t) => new V(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function bp(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [y, b] = [p - n, g - i], v = y * y + b * b;
    r += y * y, s += y * b, o += b * b, a += y * v, l += b * v;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(u * u + d * d + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - u, g - i - d) - h)));
  return { x: u + n, y: d + i, r: h, off: m };
}
function Bk(e) {
  const t = e.length / 9;
  if (t > il) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let S = 0; S < t; S++) {
    const [A, E, N] = [We(e, S * 3), We(e, S * 3 + 1), We(e, S * 3 + 2)], P = E.sub(A).cross(N.sub(A));
    r.push(P.length()), i = Math.max(i, r[S]), n.push(P.normalize());
  }
  const s = n.filter((S, A) => r[A] > i * 1e-3);
  let o = new V();
  for (const S of s) {
    const A = new V().crossVectors(s[0], S);
    A.lengthSq() > o.lengthSq() && (o = A);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((S) => Math.abs(S) > 1e-3) < 0 && o.negate(), s.some((S) => Math.abs(S.dot(o)) > 4e-3))) return null;
  const l = new V().crossVectors(o, Math.abs(o.z) < 0.9 ? new V(0, 0, 1) : new V(1, 0, 0)).normalize(), c = new V().crossVectors(o, l), u = [];
  let [d, h] = [1 / 0, -1 / 0];
  for (let S = 0; S < t * 3; S++) {
    const A = We(e, S);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), h = Math.max(h, A.dot(o));
  }
  const m = bp(u);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(u.map(([S, A]) => Math.round(Math.atan2(A - m.y, S - m.x) * 18e3 / Math.PI) / 100))].sort((S, A) => S - A);
  if (p.length < 4) return null;
  const g = p.map((S, A) => (p[(A + 1) % p.length] - S + 360) % 360 || 360).sort((S, A) => A - S), y = g[0] < 60 && g[0] < g[1] * 1.8, b = We(e, 0).add(We(e, 1)).add(We(e, 2)).divideScalar(3), v = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), w = b.sub(v);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: v, radius: m.r, hollow: n[0].dot(w) < 0, lo: d, hi: h, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function Yn(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > il ? null : Bk(Kn(e, t.faces[n]))), t.round.get(n);
}
const wp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ze = (e) => [e.x, e.y, e.z], dt = (e) => `${Math.round(e.x * Ho)},${Math.round(e.y * Ho)},${Math.round(e.z * Ho)}`;
function vp(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [We(e, n * 3), We(e, n * 3 + 1), We(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(dt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function js([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function $k(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const m of h) n.set(dt(m), [...n.get(dt(m)) ?? [], h]);
  const i = (h, m) => {
    const p = (n.get(dt(h)) ?? []).filter((b) => b !== m);
    if (p.length !== 1) return null;
    const [g, y] = p[0];
    return dt(g) === dt(h) ? [g, y] : [y, g];
  }, r = ([h, m]) => m.clone().sub(h).normalize(), s = (h, m) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(m))))) * 180 / Math.PI, o = ([h, m]) => h.distanceTo(m), a = ([h, m]) => [m, h], l = [t, a(t)].some((h) => {
    const m = i(h[1], t);
    return !!m && s(h, m) > 0.3 && s(h, m) < 25 && o(m) < o(h) * 3 && o(h) < o(m) * 3;
  }), c = (h) => {
    const m = [];
    let p = t, g = h;
    for (let y = 0; y < e.length; y++) {
      const b = (n.get(dt(g[1])) ?? []).filter((S) => S !== p), v = i(g[1], p);
      if (!v || b[0] === t) break;
      const w = s(g, v);
      if (l ? w > 25 || o(v) > o(g) * 3 : w > 0.5) break;
      m.push(v[1]), p = b[0], g = v;
    }
    return m;
  }, u = c(t);
  return { points: l && u.length > 0 && dt(u[u.length - 1]) === dt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Rn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ze(e[n]), ...Ze(t), ...Ze(t)]) : [0, 1, 2].flatMap(() => Ze(e[0]))), Eu = (e) => e[0].distanceTo(e[e.length - 1]);
function Ri(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ze(n.clone().applyMatrix4(e.matrix)), normal: Ze(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Ze(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Rn([n]) }), h = Jn(o);
  if (!h) return d();
  const m = h.of[t];
  if (m === void 0 || h.faces[m].length > il) return d();
  const p = Kn(o, h.faces[m]);
  if (r > 0) {
    let b = null;
    h.border.has(m) || h.border.set(m, vp(p));
    const v = h.border.get(m);
    for (const w of v) {
      const S = js(w, n).distanceTo(n);
      S <= r && (!b || S < b.far) && (b = { line: w, far: S });
    }
    if (b) {
      const { points: w, curved: S } = $k(v, b.line), A = [w[0], w[w.length - 1]].find((I) => I.distanceTo(n) <= r), E = dt(w[0]) === dt(w[w.length - 1]);
      if (A && !E && Eu(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: Rn([A]) };
      if (!S) return { feature: { ...c, kind: "edge", length: Eu(w) }, mesh: e, shape: Rn(w) };
      const [N, P, T] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], M = P.clone().sub(N).cross(T.clone().sub(N)).normalize(), F = P.clone().sub(N).normalize(), U = new V().crossVectors(M, F), G = M.lengthSq() ? bp(w.map((I) => [I.dot(F), I.dot(U)])) : null, re = w.every((I) => Math.abs(I.clone().sub(N).dot(M)) < 0.01), R = Math.max(...w.slice(1).map((I, B) => I.distanceTo(w[B]))), K = w.slice(1).reduce((I, B, j) => I + B.distanceTo(w[j]), 0);
      if (G && re && G.off < 5e-3 + G.r * 5e-4) {
        const I = F.clone().multiplyScalar(G.x).addScaledVector(U, G.y).addScaledVector(M, N.dot(M)), B = G.r - Math.sqrt(Math.max(0, G.r ** 2 - (R / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: G.r * 2, axis: Ze(M.transformDirection(e.matrix)), center: u(I), slack: B },
          mesh: e,
          shape: Rn(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: K, slack: R / 8 }, mesh: e, shape: Rn(w) };
    }
  }
  const g = Yn(o, h, m);
  if (g) {
    const b = h.faces.flatMap((E, N) => {
      const P = Yn(o, h, N);
      return P && wp(g, P) && P.lo < g.hi - 0.01 && P.hi > g.lo + 0.01 ? [{ i: N, other: P }] : [];
    }), w = Math.min(360, b.reduce((E, N) => E + N.other.turn, 0)) > 350, [S, A] = [Math.min(...b.map((E) => E.other.lo)), Math.max(...b.map((E) => E.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? w ? "hole" : "groove" : w ? "post" : "round",
        across: g.radius * 2,
        length: A - S,
        axis: Ze(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (S + A) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: b.length > 1 ? Kn(o, b.flatMap((E) => h.faces[E.i])) : p
    };
  }
  let y = !0;
  for (let b = 0; y && b < p.length / 3; b++) y = Math.abs(We(p, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: p };
}
function zk({ feature: e, mesh: t }) {
  const n = new V(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Rn([n]) };
}
function jk(e, t) {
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
      a.at(p, new V()).sub(d.foot).addScaledVector(d.axis, -m).length() < d.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new V()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Ri(i.mesh, i.triangle, r, new V(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ze(e.direction.clone().negate()) } }, far: i.far } : null;
}
function Wk(e, t) {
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
      const h = Kn(o.geometry, c.slice(0, 1)), m = We(h, 0).add(We(h, 1)).add(We(h, 2)).divideScalar(3), p = Ri(o, c[0], m, new V(0, 0, 1), 0);
      a.faces.forEach((y, b) => {
        const v = Yn(o.geometry, a, b);
        v && wp(d, v) && v.lo < d.hi - 0.01 && v.hi > d.lo + 0.01 && l.add(b);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const _k = new V(), Uk = new V();
function Hk(e, t, n, i) {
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
function Du(e, t, n) {
  const i = n.getNormal(new V());
  if (!i.lengthSq()) return null;
  const [r, s] = [_k.copy(e).sub(n.a).dot(i), Uk.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function Gk(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...Hk(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Du(i[l], i[(l + 1) % 3], t), Du(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new V()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new V()), l);
  return s;
}
function Lu(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => We(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Ld(r, s, o), lo: Ze(a), hi: Ze(l) };
  });
}
const Ru = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function qk(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Lu(e.shape, e.mesh.matrix), Lu(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Ru(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Ru(a, c) >= o.far ** 2 || (o = Gk(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ze(o.from), to: Ze(o.to) };
}
function Kk(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new V(...i.at).distanceTo(new V(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : qk(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new V(...i.axis);
    if (Math.abs(c.dot(new V(...r.axis))) > 0.9999) {
      const u = new V(...r.center).sub(new V(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const Yk = 20, Xk = 40, Vu = 1.8, Qk = 60, qo = (e) => [e.x, e.y, e.z];
function Iu(e, t, n, i) {
  const r = Jn(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = Yn(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Kn(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new V().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function Zk(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new V(), new V(), new V()];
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
      const p = r.clone().add(s).multiplyScalar(0.5), g = Iu(t, n, i, p), y = Iu(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? Yk : Xk) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function Jk(e, t, n, i, r, s) {
  const o = Jn(t.geometry);
  if (!o) return null;
  const a = (p, g, y, b = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: p, at: qo(g), normal: qo(r), shown: qo(g.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Ri(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, b] = [0, 3].map((S) => new V().fromArray(l.shape, g + S)), v = js([y, b], i), w = v.distanceTo(i);
      (!p || w < p.far) && (p = { at: v, a: y, b, far: w });
    }
    if (p && Zk(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Ri(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = vp(Kn(t.geometry, u)), h = (p) => d.reduce((g, y) => Math.min(g, js(y, p).distanceTo(p)), 1 / 0);
  if (h(i) >= Vu) return a("hole", i.clone(), c);
  const m = Math.ceil(u.length / Qk);
  for (let p = 0; p < u.length; p += m) {
    const [g, y, b] = [0, 3, 6].map((v) => new V().fromArray(c.shape, p * 9 + v));
    if (h(g.add(y).add(b).divideScalar(3)) >= Vu) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function qM(e, t, n) {
  const i = new ts().setFromQuaternion(new Er().setFromUnitVectors(new V(0, 0, 1), new V(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const e5 = 2;
function t5(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new V(), new V(), new V()];
  for (const h of e) {
    h.updateMatrix();
    const m = h.geometry.getAttribute("position"), p = h.geometry.index, g = p ? p.count : m.count;
    for (let y = 0; y < g; y += 3) {
      let b = 0;
      for (let v = 0; v < 3; v++) {
        const w = l[v].fromBufferAttribute(m, p ? p.getX(y + v) : y + v).applyMatrix4(h.matrix).dot(r) - o;
        if (w > 0.02) return null;
        w > -0.02 && b++;
      }
      if (b === 3) for (const v of l) a.push(v.x, v.y, v.z);
    }
  }
  if (n5(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new V(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(u, h);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function n5(e, t) {
  if (!e.length) return !0;
  const n = new V().crossVectors(t, Math.abs(t.z) < 0.9 ? new V(0, 0, 1) : new V(1, 0, 0)).normalize(), i = new V().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new V(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < e5) return !0;
  }
  return !1;
}
function Fu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function i5(e, t, n) {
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
    const [g, y] = p.map(([v, w]) => ({ clientX: v * innerWidth, clientY: w * innerHeight }));
    if (m) {
      if (![g, y].every((v) => document.elementFromPoint(v.clientX, v.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = Fu(g, y);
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
    const p = Fu(m[0], m[1]);
    s && h.type === "touchmove" && l(s, p), s = p;
  }
  function d(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = h, y = { x: m, y: p, span: g };
    h.type === "gesturechange" && o && !s && l(o, y), o = h.type === "gestureend" ? null : y;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, u, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, d, r);
  return () => i.abort();
}
class r5 extends Qm {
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
const Ou = 0.9, Bu = 2.4, o5 = 1.6, s5 = 1.5, $u = 300, a5 = 1e3, Vn = [], l5 = [0, 0, 0, 0, 0, 0], kp = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ye = null, rl = -1 / 0, zu = 0, Mp = -1 / 0;
const ol = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Vn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, sl = () => performance.now() - Mp < a5 || !!document.querySelector("dialog[open], [aria-modal='true']");
function ju(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Mp = performance.now());
}
function KM({ axes: e, buttons: t }, n = 1) {
  const i = t & ~zu;
  zu = t, e.some((s) => s) && (rl = performance.now());
  const r = ol();
  if (!r || sl()) {
    Ye = null;
    return;
  }
  Ye = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** s5 * n), steps: kp, at: performance.now() } : null, Ye && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function YM(e, t = 1) {
  rl = performance.now();
  const n = ol();
  if (!n || sl()) return;
  const i = (s) => (Ye?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ye = { axes: l5, steps: r, at: performance.now() }, n.wake();
}
function c5(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Vn.length || window.addEventListener("keydown", ju, !0), Vn.push(i);
  const s = (o) => {
    performance.now() - rl > $u || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ye && !r) return !1;
      const o = performance.now();
      if (Ye && (o - Ye.at > $u || sl()) && (Ye = null), !Ye || !t.enabled || ol() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , h], steps: m } = Ye;
      Ye = { ...Ye, steps: kp };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Ou * a + m.right) * p,
        (u * Ou * a + m.sink) * p,
        -(h * Bu * a + m.twist),
        d * Bu * a + m.tip,
        Math.exp(c * o5 * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Vn.splice(Vn.indexOf(i), 1), !Vn.length && (window.removeEventListener("keydown", ju, !0), Ye = null);
    }
  };
}
const zt = 8;
function u5(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(zt, Math.min(m, n.width - zt - t.width)), a = e.top - s - zt, l = n.height - e.bottom - s - zt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, h = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(zt, n.height - e.top + s) } : { top: Math.max(zt, e.bottom + s) },
    maxWidth: n.width - 2 * zt,
    maxHeight: Math.max(0, Math.min(h, n.height - 2 * zt))
  };
}
function Sp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Xe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [h, m] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), p = u5(
        u,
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
const d5 = le.out;
function al({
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
  const [p, g] = $(!1), [y, b] = $(""), v = O(null), w = O(null), S = O(null), A = st(), E = O(h);
  E.current = h, z(() => {
    E.current?.(p), p || b("");
  }, [p]);
  const N = y.trim().toLowerCase(), P = N ? t.filter((T) => typeof T.label == "string" && T.label.toLowerCase().includes(N)) : t;
  return Sp(w, S, p, { align: n, above: i, gap: r }), Xe(() => {
    const T = w.current, M = p && m ? T?.querySelector("[aria-checked=true]") : null;
    T && M && M.offsetTop + 3 * M.offsetHeight > T.clientHeight && (T.scrollTop = M.offsetTop - (T.clientHeight - M.offsetHeight) / 2);
  }, [p]), z(() => {
    if (!p) return;
    const T = (F) => {
      const U = F.target;
      !v.current?.contains(U) && !w.current?.contains(U) && g(!1);
    }, M = (F) => {
      F.key === "Escape" && (g(!1), S.current?.focus());
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", M);
    };
  }, [p]), /* @__PURE__ */ k("div", { ref: v, className: W("relative", s), children: [
    /* @__PURE__ */ f(
      "button",
      {
        ref: S,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": A,
        disabled: u,
        onClick: (T) => {
          T.preventDefault(), T.stopPropagation(), g((M) => !M);
        },
        onKeyDown: (T) => {
          if ((T.key !== "Escape" || p) && T.stopPropagation(), T.key === "Escape" && g(!1), T.key === "Tab" && !T.shiftKey && p) {
            const M = Wu(w.current)[0];
            if (!M) return;
            T.preventDefault(), M.focus({ preventScroll: !0 });
          }
        },
        className: W(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ f(ee, { name: "dots" })
      }
    ),
    Cp(
      /* @__PURE__ */ f(He, { children: p ? /* @__PURE__ */ k(
        Ap,
        {
          id: A,
          ref: w,
          onKeyDown: (T) => {
            const M = Wu(w.current);
            if (T.key === "ArrowDown" || T.key === "ArrowUp") {
              T.preventDefault();
              const F = M.indexOf(document.activeElement);
              return M[(F + (T.key === "ArrowDown" ? 1 : -1) + M.length) % M.length]?.focus();
            }
            T.key === "Tab" && document.activeElement === (T.shiftKey ? M[0] : M[M.length - 1]) && (S.current?.focus({ preventScroll: !0 }), T.shiftKey ? T.preventDefault() : g(!1));
          },
          className: W(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            m ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            m ? /* @__PURE__ */ k("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ f(ee, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ f(
                "input",
                {
                  ref: f5,
                  value: y,
                  onChange: (T) => b(T.target.value),
                  onKeyDown: (T) => {
                    T.key === "Enter" && P[0] && (P[0].onSelect(), g(!1));
                  },
                  placeholder: m,
                  "aria-label": m,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            m && P.length === 0 ? /* @__PURE__ */ f("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ f(
              Ws,
              {
                items: P,
                onPick: (T) => {
                  T.onSelect(), T.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ f("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ f(
              Ws,
              {
                items: c,
                onPick: (T) => {
                  T.onSelect(), g(!1);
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
function Tp() {
  const [e, t] = $(null), [n, i] = $(), r = O(null), s = st();
  Xe(() => {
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
    }, c = (d) => d.key === "Escape" && t(null), u = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", u), window.addEventListener("scroll", u, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", u), window.removeEventListener("scroll", u, !0);
    };
  }, [e]);
  const o = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = Cp(
    /* @__PURE__ */ f(He, { children: e ? /* @__PURE__ */ f(
      Ap,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ f(
          Ws,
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
function Ws({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ f(X, { children: e.map((i, r) => /* @__PURE__ */ k(Zs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ k(X, { children: [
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
        className: W(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ f("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ f(ee, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ f(ee, { name: i.icon }) : null,
          /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ f("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Ap({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = ky();
  return /* @__PURE__ */ f(
    Y.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Z.tick, ease: d5 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function f5(e) {
  e?.focus({ preventScroll: !0 });
}
const Wu = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function Cp(e) {
  return typeof document < "u" ? Id(e, document.body) : e;
}
const $e = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Np = Object.keys($e);
function Pn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = $e[e].map((d, h) => d + a * n[h] + l * i[h]), u = Np.filter((d) => $e[d].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const h5 = [
  Pn("Front", "rotateY(0deg)", $e.Right, $e.Top),
  Pn("Right", "rotateY(90deg)", $e.Back, $e.Top),
  Pn("Back", "rotateY(180deg)", $e.Left, $e.Top),
  Pn("Left", "rotateY(-90deg)", $e.Front, $e.Top),
  Pn("Top", "rotateX(90deg)", $e.Right, $e.Back),
  Pn("Bottom", "rotateX(-90deg)", $e.Right, $e.Front)
];
function p5(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function m5({ onSave: e, onClose: t }) {
  const [n, i] = $(""), [r, s] = $(!1), [o, a] = $(null);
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
            ref: g5,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ f("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ k("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ f(ke, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ f(ke, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const g5 = (e) => e?.focus({ preventScroll: !0 });
function x5({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = $(""), [c, u] = $(!1), d = n.find((h) => h.name === i);
  return /* @__PURE__ */ k(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ f("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ f("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: h5.map(({ name: h, rotation: m, cells: p }) => /* @__PURE__ */ f(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: y, center: b }) => /* @__PURE__ */ f(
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
            al,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ f(ee, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === d, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...Np.map((h, m) => ({ label: h, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t($e[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ f(m5, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const y5 = (e, t) => Math.min(e / 5, t / 110);
function b5(e, t, n) {
  const i = e.diameter / 2, r = y5(i, n);
  return [-1, 1].map((s) => {
    const o = new V().setComponent(e.axis, s), a = new me(
      new Im(i - r / 2, i + r / 2, 96),
      new je({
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
    return a.position.set(...e.center).addScaledVector(o, e.depth / 2), a.quaternion.setFromUnitVectors(new V(0, 0, 1), o), a;
  });
}
const w5 = 5088255, _s = () => mn() ? 7189503 : 2847945, Us = 9226495, _u = 1.5, tn = Math.PI / 180, v5 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function k5({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Ii(t / 2, 24, 16);
  if (e === "cylinder") return new Fm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new ft(c, u));
    return new Om(l, 40).rotateX(Math.PI / 2);
  }
  return new Dd(t, n, i);
}
function Pp(e) {
  let t = [new V()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new V(...i), o)));
  return t;
}
function Hs(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new pe(), r = new pe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new je({ color: w5, opacity: n, ...s }), a = new Ut({ color: t ? Us : _s(), linewidth: _u, ...s }), l = new Ut({ color: t ? Us : _s(), linewidth: _u, ...s, opacity: 0.4 }), { motion: c } = e, u = new pe();
  if (c?.kind === "hinge") {
    const d = new Er().setFromAxisAngle(new V(...v5[c.axis]), c.angle * tn), h = new V(...c.at);
    u.quaternion.copy(d), u.position.copy(h).sub(h.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], m = new Hn().makeRotationFromEuler(new ts(d.rotate[0] * tn, d.rotate[1] * tn, d.rotate[2] * tn, "XYZ")).multiply(new Hn().makeRotationFromEuler(new ts(h[0] * tn, h[1] * tn, h[2] * tn))).setPosition(...d.at), p = k5(d).applyMatrix4(m), g = new pn().fromEdgesGeometry(new ea(p, 25));
    for (const y of Pp(d)) {
      const b = new me(p, o), v = new ht(g, a);
      if (b.position.copy(y), v.position.copy(y), b.renderOrder = 3, v.renderOrder = 4, r.add(b, v), c?.moves.includes(d.label)) {
        const w = new ht(g, l);
        w.position.copy(y), w.renderOrder = 4, u.add(w);
      }
    }
  }
  return i.add(r, u), i;
}
function qr(e) {
  return e.updateWorldMatrix(!0, !0), new mt().setFromObject(e.children[0]);
}
function M5(e) {
  e.traverse((t) => {
    t instanceof ht && t.material.color.getHex() !== Us && t.material.color.setHex(_s());
  });
}
function S5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Pp(o).map((a) => a.add(new V(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new V()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const T5 = ["x", "y", "z"], A5 = 0.25;
function Ep(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new V());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function C5(e, t) {
  const n = [], i = new Ld(), r = new V();
  for (const s of e.children) {
    if (!s.isMesh || Qe(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of d) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new wn().setAttribute("position", new Gt(new Float32Array(n), 3)) : null;
}
function N5(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Ep(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new V()).toArray(),
      at: l.getCenter(new V()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: T5[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new pe().add(
    Hs({ shapes: i, motion: null }, !1, A5),
    Hs({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = C5(t, l);
    if (!u) continue;
    const d = new me(u, new je({ color: 5088255, opacity: 0.45, side: bn, ...a })), h = new ht(
      new pn().fromEdgesGeometry(new ea(u)),
      new Ut({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, h.renderOrder = 4;
    for (const m of [d, h]) m.position.setComponent(l.axis, c * l.travel);
    o.add(d, h);
  }
  return o;
}
const Uu = 2.25;
class P5 {
  constructor() {
    this.mask = new Bm(1, 1, { samples: 4 }), this.flat = new je({ color: 16777215 }), this.pieces = new ns(), this.screen = new ns(), this.eye = new $m(-1, 1, 1, -1, 0, 1), this.ink = new Rd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new ft() }, color: { value: new Ct() } },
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
    }), this.screen.add(new me(new Jr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new ft());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Uu * t.getPixelRatio() / s.x, Uu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new me(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const E5 = 0.42, D5 = 1.75, L5 = new V(0.4, -0.9, 2.9).normalize();
class R5 {
  constructor(t) {
    this.scene = t, this.lamp = new zm(16777215, D5), this.ground = new me(
      new Jr(1, 1),
      new jm({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = E5, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Wm, t.shadowMap.enabled = !0, t.shadowMap.type = _m, t.shadowMap.autoUpdate = !1;
    const n = new Um(t), i = new Zm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new V()), r = n.getSize(new V()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(L5, r * 3);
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
let Kr = null;
function V5() {
  const e = Kr;
  if (Kr = null, e && !e.getContext().isContextLost()) return e;
  e && Dp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Hm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function I5(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Kr ? Dp(e) : Kr = e;
}
function Dp(e) {
  e.forceContextLoss(), e.dispose();
}
const Hu = { x: new V(1, 0, 0), y: new V(0, 1, 0), z: new V(0, 0, 1) }, F5 = 0.07, O5 = 0.32, Gu = 2e-3;
function B5(e, t, n) {
  const i = new Ct(e), r = mp(i), s = new me(
    new Jr(1, 1),
    new Rd({
      side: bn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Ct(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Gm,
      stencilFail: bo,
      stencilZFail: bo,
      stencilZPass: bo
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class $5 {
  constructor(t) {
    this.plane = t, this.group = new pe(), this.on = !1, this.away = new Vd(), this.caps = [], this.drawn = [], this.frame = new ht(new pn(), new Ut({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Bs(o), [...n.get(Bs(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of Mk(c, this.plane)) this.follow(d, c, r);
        this.follow(new me(c.geometry, new je({ color: o, opacity: F5, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof ht);
        u && this.follow(new ht(u.geometry, new Ut({ color: u.material.color, linewidth: 1, opacity: O5, ...i })), c, 3);
      }
      const l = B5(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Gu, Math.max(Gu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Hu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: h } of this.drawn) h.visible = d.visible;
    const l = n.getSize(new V()).length(), c = n.getCenter(new V());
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
    const t = this.box, n = t.getSize(new V()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((s) => s !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, o]) => {
      const a = new V();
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
    const l = s(a.p.clone().addScaledVector(Hu[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function z5({ ref: e, section: t, onSection: n, spot: i }) {
  const r = O(null), s = () => {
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
const Lp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function j5(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Lp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Rp(e, t, n) {
  const i = new V(...e.at), r = new V(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Lp(n))), target: t.localToWorld(i) };
}
const Vp = 1e6, qu = 10, W5 = 42, _5 = 4e3, U5 = Math.PI / 12, Ku = 1.8, H5 = 2, Yu = 0.9, G5 = 320, Gi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function po(e, t) {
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
const Xu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Qu = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function q5(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? Xu(t) : [], a = e ? Xu(e) : [];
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
    d = !1, Qu(o), n.onDone();
  };
  return u = r(h), () => {
    d && (d = !1, u && s(u), Qu(o));
  };
}
const K5 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Y5 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ll(e, t, n) {
  if (!e.controls) return !1;
  const i = new V().fromArray(t.position), r = new V().fromArray(t.target);
  if (!fp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new V()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), hp(e.camera, n);
}
function Ip(e, t) {
  return !e.controls || !fp(e.camera.position, e.controls.target, t) ? !1 : hp(e.camera, t);
}
function nn(e, t) {
  e.plate && (e.scene.remove(e.plate), he(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? Q5(e) : null, i = e.floorGrid && n === null ? t ?? Z5(e) : null;
  e.plateSize = i, n !== null && (e.plate = Qv(n, e.pitch), e.plate.position.z = e.part ? X5(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = Xv(i, e.pitch), e.keptClear && e.plate.add(Zv(e.keptClear)), e.scene.add(e.plate));
}
function X5(e) {
  const t = new mt();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function Q5(e) {
  const { min: t, max: n } = e.part ? new mt().setFromObject(e.part) : qr(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function Z5(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new mt().setFromObject(e.part) : qr(e.sketch)).getSize(new V()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Ko(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && xp(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, ei(e), Gs(e);
}
function Yo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Gr(e.part, e.previewing) : null;
  Dk(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  ei(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Gr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    sn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Cr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (he(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = cl(e, i);
  o.length && e.trail.add(Nk(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, h) => Math.abs(d.at - c) - Math.abs(h.at - c))[0];
    u && e.trail.add(nl(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ee));
  }
  e.render(!0);
}
function cl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, Vk(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Fp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), cl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Yr = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Zu(e, t) {
  !e.controls || !e.part || (e.leaving = Yr(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Yr(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Ju(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Yr(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Rp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new V(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Xr(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const ul = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new pe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(Ck(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Op(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (he(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(ul(e, i));
      const n = t?.gap;
      n && e.ruler.add(Pk([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ee));
    }
    e.render(!0);
  }
}
function Bp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (he(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(ul(e, n));
    }
    e.render(!0);
  }
}
function on(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, he(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(ul(e, t, !0))), e.render(!0));
}
function ed(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Op(e, null), Bp(e, null), on(e, null), Cr(e, void 0, !1);
}
const J5 = 1.1;
function wi(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new V(), added: 0 };
}
function Gs(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, wi(e), e.explode) {
    const t = Gr(e.part), n = t.getCenter(new V()).sub(e.box.getCenter(new V())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new Xm()).radius / Math.sin(r) * J5, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function dl(e) {
  e.controls && (e.keptClear && e.plateSize ? tk(e.camera, e.controls, e.plateSize) : Li(e.camera, e.controls, e.box));
}
function td(e, t) {
  if (!e.part) return;
  wi(e), e.explode && xp(e.part, 0), e.box = kk(e.part, !!e.keptClear), e.size = e.box.getSize(new V()).length(), e.quiet = !0, (e.framed ? Ip(e, e.box) : t && ll(e, t, e.box)) || dl(e), e.quiet = !1, e.framed = !0;
}
function nd(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Li(e.camera, e.controls, new mt(new V(-50, -50, 0), new V(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function e3(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ei(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = qr(e.sketch), i = n.getCenter(new V());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = qr(e.sketch), e.size = e.box.getSize(new V()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Ip(e, e.box) : t ? ll(e, t, e.box) : !1;
  o || Li(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Xr(e, r);
}
function Xo(e, t, n) {
  e.sketch = t ? Hs(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), e3(e, n);
}
function ui(e, t) {
  e.change && (e.root.remove(e.change), he(e.change)), e.change = t && e.part ? N5(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Ep(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ei(e));
}
function t3(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function n3(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, t3(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, dl(e), e.quiet = !1), e.render();
  };
  if (i || Gi()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Z.settle * 1e3));
    s(po(l, le.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const id = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Xr(e, t, n) {
  const i = e.controls;
  if (!i || Gi()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = id(t.position, t.target), o = id(r.position, r.target), a = un.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Z.arrive * 1e3)), d = po(u, le.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * d, m = un.lerp(s.tilt, o.tilt, d), p = new V(Math.cos(h) * Math.cos(m), Math.sin(h) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, un.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Qo(e, t, n, i) {
  if (i || Gi()) {
    if (!t) return;
    e.root.remove(t), he(t);
    return;
  }
  const r = t ?? new pe();
  e.fading = {
    group: r,
    cancel: q5(t, n, {
      seconds: Z.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), he(r), e.render();
      }
    })
  };
}
function ur(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), he(t.group));
}
function i3(e) {
  const t = e.controls;
  if (!t || Gi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new V(0, 0, 1), s = performance.now(), o = Z.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, U5 * po(l, le.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function qs(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), he(e.purge), e.purge = null);
}
function r3(e) {
  if (!e.plate || !e.plateSize || Gi()) return !1;
  const [t, n] = e.plateSize, i = Jv(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * po(a / Ku, le.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Ku - H5;
    if (r.opacity = c <= 0 ? Yu : Yu * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    qs(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function rd(e, t, n) {
  !t || n.current || (n.current = r3(e));
}
function o3(e, t, n, i) {
  return (e.localToWorld(new V().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function sn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Hi(e.part)));
    const n = Gr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: o3(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Vp);
  e.render();
}
function Zo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (he(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...b5(r, e.plane, e.size));
    }
    e.render();
  }
}
function di(e, t, n, i) {
  for (const o of e.marks.children) he(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = Sk(o.face, o.severity, e.plane, Ee);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Kv, c.add(Tk(o.face, e.plane, Ee))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = nl(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ee
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = Ak(o.line, o.at, s, e.plane, Ee);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function od(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function sd(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ei(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) tl(n.name) && (n.visible = t);
}
function ad(e, t, n) {
  pk(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, ei(e);
}
function s3(e) {
  const t = new mt();
  for (const n of e.children) {
    if (!n.isMesh || Qe(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const a3 = 10;
function Vi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function l3(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((F) => F !== o), l = t.min.toArray(), c = t.max.toArray(), u = (F) => {
    const U = e.localToWorld(new V(F[0], F[1], F[2])).project(i);
    return { x: (U.x + 1) / 2 * r, y: (1 - U.y) / 2 * s, z: U.z, world: e.localToWorld(new V(F[0], F[1], F[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const F of [l, c])
    for (const U of [l, c]) {
      const G = (B) => {
        const j = [0, 0, 0];
        return j[o] = B[o], j[a[0]] = F[a[0]], j[a[1]] = U[a[1]], j;
      }, re = u(G(l)), R = u(G(c)), K = u(G(l.map((B, j) => (B + c[j]) / 2)));
      if (K.z > 1) continue;
      const I = n === "z" ? K.x : U === l ? -K.world.distanceTo(i.position) : -1 / 0;
      (!h || I > h.score) && (h = { a: re, b: R, mid: K, score: I, ends: [G(l), G(c)] });
    }
  if (!h) return null;
  const m = c[o] - l[o];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const y = Math.hypot(p, g);
  if (!m || y < 1) return null;
  p /= y, g /= y, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const b = h.ends[0].map((F, U) => (F + h.ends[1][U]) / 2), v = (F) => {
    const U = [...b];
    U[F] += Math.sign(b[F] - (l[F] + c[F]) / 2) * m * 0.1;
    const G = u(U);
    return { k: F, away: Math.hypot(G.x - h.mid.x, G.y - h.mid.y), right: G.x - h.mid.x };
  }, S = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(v).sort((F, U) => U.right - F.right)[0], A = Math.sign(b[S.k] - (l[S.k] + c[S.k]) / 2) * m * 0.1 * c3 / Math.max(S.away, 0.5), E = h.ends.map((F) => F.map((U, G) => G === S.k ? U + A : U)), N = [h.ends[0], E[0], E[1], h.ends[1]].map(u).map((F) => [F.x, F.y]);
  let P = h.mid.x - d.x, T = h.mid.y - d.y;
  const M = Math.hypot(P, T) || 1;
  return P /= M, T /= M, {
    edge: [h.mid.x, h.mid.y],
    out: [P, T],
    dir: [p, g],
    pxPerMm: y / m,
    line: N
  };
}
const c3 = 40, dr = 14, $p = 800;
function ld(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new V();
  for (const p of gp(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / $p))
      p.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, y) => Math.max(g, Math.min(p, y)), u = l.left + l.width - n.offsetWidth, d = r + dr <= u ? r + dr : i - dr - n.offsetWidth >= l.left ? i - dr - n.offsetWidth : u, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = Vi(e.covers, c(d, l.left, u), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function u3(e) {
  const t = new mt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function d3(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Vi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const f3 = 4;
function h3(e, t, n, i) {
  const r = [], s = new V(), o = Math.ceil(t.reduce((d, h) => d + h.geometry.getAttribute("position").count, 0) / $p);
  for (const d of t) {
    const h = d.geometry.getAttribute("position");
    for (let m = 0; m < h.count; m += o)
      d.localToWorld(s.fromBufferAttribute(h, m)).project(e.camera), r.push(new ft((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Ym().setFromPoints(r).getCenter(new ft()), l = new ft(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + f3));
}
function p3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Fp(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = u[d];
    for (const M of [l.handle, l.tag]) M && (M.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: m, top: p, width: g, height: y } = e.free, b = (M, F, U, G) => Vi(e.covers, Math.max(m, Math.min(M, m + g - U)), Math.max(p, Math.min(F, p + y - G)), U, G), v = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? v, S = h3(e, cl(e, c).meshes, h, w);
    let [A, E] = b(S.x - v / 2, S.y - v / 2, v, v);
    r && Math.hypot(A + v / 2 - r[0], E + v / 2 - r[1]) < v / 2 + 12 && (A = r[0] - v - 14);
    for (let M = 0; M < 6 && s.some(([F, U]) => Math.hypot(F - A, U - E) < v); M++) A += 12;
    s.push([A, E]);
    const N = u[Math.max(0, d - 1)], P = u[Math.min(u.length - 1, d + 1)], T = Math.atan2(P.y - N.y, P.x - N.x);
    if (l.handle.style.transform = `translate(${A}px, ${E}px) rotate(${Math.abs(T) > Math.PI / 2 ? T + Math.PI : T}rad)`, l.tag) {
      const M = E - l.tag.offsetHeight - 8, F = b(A + v / 2 - l.tag.offsetWidth / 2, M < p ? E + v + 8 : M, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(F[0])}px, ${Math.round(F[1])}px)`;
    }
  }
}
const cd = ({ scenery: e = !0, explode: t }) => e && !t;
function XM(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: h, explode: m, className: p } = e, g = cd(e), [y, b] = $(!1), v = y || !!e.gridfinity, w = O(null), S = O(null), A = O(null), E = O(null), N = O(null), P = O(null), T = O(e);
  T.current = e;
  const M = O(!1), F = O([]), U = O([]), G = O(/* @__PURE__ */ new WeakSet()), re = O([]), R = O(null), K = O(null), I = O(null), B = O([]), [j, oe] = $(null), Me = O([]), we = Ue(() => S5(e.sketch), [e.sketch?.id]), Ge = O(we);
  Ge.current = we;
  const ti = e.anchors ?? [], at = e.sizes ?? [];
  z(() => {
    for (const { current: x } of e.covers ?? [])
      !x || G.current.has(x) || !A.current?.watch || (G.current.add(x), A.current.watch(x));
  });
  const Vt = [...ti.map((x) => `${x.key}@${x.point.join(",")}`), ...at.map((x) => `${x.key}@${x.axis}`)].join("|");
  Xe(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), z(() => {
    A.current?.render();
  }, [Vt]), z(() => {
    const x = S.current;
    if (!x) return;
    const D = new ns();
    D.background = new Ct(Di().stage);
    const L = new qm(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const q = new pe(), Q = new pe(), [H, J, ne, ae] = [new pe(), new pe(), new pe(), new pe()];
    q.add(Q, H, J, ne, ae), D.add(q);
    const ce = new Vd(new V(0, 0, -1), Vp), Ve = new $5(ce);
    D.add(Ve.group);
    const xe = new R5(D), C = {
      renderer: null,
      scene: D,
      camera: L,
      controls: null,
      plane: ce,
      studio: xe,
      cut: Ve,
      shade: !0,
      root: q,
      rims: new pe(),
      marks: Q,
      ruler: H,
      picks: J,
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
      pitch: qu,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new V(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new mt(),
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
    A.current = C, x.__nurbViewer = C;
    try {
      C.renderer = V5();
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const qe = C.renderer?.domElement ?? null;
    let Ot, Bt;
    const oi = () => {
      xe.furnish(C.renderer), C.render();
    };
    if (C.renderer && qe) {
      C.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), C.renderer.localClippingEnabled = !0, qe.className = "block h-full w-full";
      const { renderer: ue } = C;
      xe.furnish(ue), qe.addEventListener("webglcontextrestored", oi), x.appendChild(qe), C.controls = new r5(L, qe), Ot = i5(qe, C.controls, () => {
        E.current = N.current = null;
      }), Bt = c5(x, C.controls, { wake: () => C.render(!0), whole: hm });
    }
    const Pe = () => {
      if (C.raf = 0, !C.renderer || !C.controls) return;
      const ue = Bt.push(), de = C.controls.update() || ue;
      de || C.controls.stopMotion(), C.shade && (C.shade = !1, xe.cast(C.renderer, u3(C))), C.renderer.render(D, L);
      const Fe = T.current.piece;
      Fe && C.part && C.loaded === C.generation && (C.outline ??= new P5(), C.outline.draw(C.renderer, L, gp(C.part, Fe.index), mn() ? 15593974 : 1185825)), w.current && p5(w.current, L), C.place(), de && C.render(!0);
    };
    C.place = () => {
      const ue = x.getBoundingClientRect();
      C.covers = (T.current.covers ?? []).flatMap(({ current: Ke }) => {
        const Le = Ke?.getBoundingClientRect();
        return Le?.width ? [[Le.left - ue.left, Le.top - ue.top, Le.bottom - ue.top]] : [];
      });
      const de = C.part?.children.find((Ke) => Ke.isMesh && !Qe(Ke.name));
      let Fe = null;
      for (const [Ke, Le] of (T.current.anchors ?? []).entries()) {
        const te = F.current[Ke];
        if (!te) continue;
        const Oe = Le.asShown ? C.part : de, ye = Oe ? Oe.localToWorld(new V(...Le.point)).project(L) : null;
        if (!ye || ye.z > 1 || !Le.asShown && (C.explode || C.previewing) || C.loaded !== C.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const rt = (ye.x + 1) / 2 * C.lastW, ot = C.free.left + C.free.width, Re = rt > ot - G5;
        te.toggleAttribute("data-flip", Re), te.style.visibility = "visible";
        const Be = (1 - ye.y) / 2 * C.lastH;
        if (Le.asShown && (Fe = [rt, Be]), Le.keepVisible) {
          const $t = rt - (Re ? te.offsetWidth : 0), Qt = Math.max(C.free.left + 10, Math.min($t, ot - te.offsetWidth - 10)), Tn = C.free.top + C.free.height, An = Be + te.offsetHeight + 24 < Tn, Ji = $t === Qt ? 0 : An ? 20 : -te.offsetHeight - 10, er = Math.max(C.free.top + 12, Math.min(Be + Ji, Tn - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${$t - Qt}px`), te.style.setProperty("--pin-y", `${Be - er}px`), te.style.transform = `translate(${Qt}px, ${er}px)`;
        } else
          te.style.transform = `translate(${rt}px, ${Be}px)${Re ? " translateX(-100%)" : ""}`;
      }
      for (const [Ke, Le] of (T.current.sizes ?? []).entries()) {
        const te = U.current[Ke], Oe = re.current[Ke];
        if (Oe && (Oe.style.visibility = "hidden"), !te) continue;
        const ye = !de || !C.localBox || C.explode ? null : l3(de, C.changeBox ?? C.localBox, Le.axis, L, C.lastW, C.lastH);
        if (!ye || ye.edge[0] < 0 || ye.edge[0] > C.lastW || ye.edge[1] < 0 || ye.edge[1] > C.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(ye.dir[0]), te.dataset.dy = String(ye.dir[1]), te.dataset.pxMm = String(ye.pxPerMm);
        const [rt, ot] = ye.out, Re = te.offsetWidth / 2, Be = te.offsetHeight / 2;
        if (Le.line && Oe) {
          const [mm, Cn, Nn, gm] = ye.line, [xm, ym, bm] = Oe.querySelectorAll("line");
          for (const [Zt, li, Ll] of [[xm, mm, Cn], [ym, Cn, Nn], [bm, Nn, gm]])
            Zt.setAttribute("x1", String(li[0])), Zt.setAttribute("y1", String(li[1])), Zt.setAttribute("x2", String(Ll[0])), Zt.setAttribute("y2", String(Ll[1]));
          Oe.querySelectorAll("circle").forEach((Zt, li) => {
            Zt.setAttribute("cx", String([Cn, Nn][li][0])), Zt.setAttribute("cy", String([Cn, Nn][li][1]));
          }), Oe.style.visibility = "visible";
          const { left: Pl, top: El, width: wm, height: vm } = C.free, Dl = Vi(C.covers, Math.max(Pl + 4, Math.min((Cn[0] + Nn[0]) / 2 - Re, Pl + wm - 2 * Re - 4)), Math.max(El + 4, Math.min((Cn[1] + Nn[1]) / 2 - Be, El + vm - 2 * Be - 4)), 2 * Re, 2 * Be);
          te.style.transform = `translate(${Dl[0]}px, ${Dl[1]}px)`;
          continue;
        }
        const $t = a3 + Math.min(rt ? Re / Math.abs(rt) : 1 / 0, ot ? Be / Math.abs(ot) : 1 / 0), Qt = ye.edge[0] + rt * $t - Re, Tn = ye.edge[1] + ot * $t - Be, { left: An, top: Ji, width: er, height: pm } = C.free, Nl = Vi(C.covers, Math.max(An + 4, Math.min(Qt, An + er - 2 * Re - 4)), Math.max(Ji + 4, Math.min(Tn, Ji + pm - 2 * Be - 4)), 2 * Re, 2 * Be);
        te.style.transform = `translate(${Nl[0]}px, ${Nl[1]}px)`;
      }
      ld(C, T.current.piece?.index, K.current), d3(C, I.current), p3(C, T.current.playback, B.current, I.current, Fe);
      const De = [];
      for (const [Ke, Le] of Ge.current.entries()) {
        const te = Me.current[Ke];
        if (!te) continue;
        const Oe = C.sketch?.visible ? C.sketch.localToWorld(Le.point.clone()).project(L) : null, [ye, rt] = [te.offsetWidth, te.offsetHeight], ot = Oe ? (Oe.x + 1) / 2 * C.lastW - ye / 2 : 0, Re = Oe ? (1 - Oe.y) / 2 * C.lastH - rt / 2 : 0, Be = !!Oe && Oe.z <= 1 && De.every(([$t, Qt, Tn, An]) => ot > Tn || ot + ye < $t || Re > An || Re + rt < Qt);
        te.style.visibility = Be ? "visible" : "hidden", Be && (te.style.transform = `translate(${ot}px, ${Re}px)`, De.push([ot - 4, Re - 4, ot + ye + 4, Re + rt + 4]));
      }
    }, C.render = (ue) => {
      ue || (C.shade = !0), !(!C.renderer || C.raf) && (C.raf = requestAnimationFrame(Pe));
    };
    const si = (ue, de) => {
      const Fe = Math.floor(ue), De = Math.floor(de);
      !Fe || !De || Fe === C.lastW && De === C.lastH || (C.lastW = Fe, C.lastH = De, C.renderer?.setSize(Fe, De, !1), ai(!0));
    }, ai = (ue) => {
      const de = T.current.free?.current?.getBoundingClientRect(), Fe = x.getBoundingClientRect(), De = de?.width && de.height ? { left: de.left - Fe.left, top: de.top - Fe.top, width: de.width, height: de.height } : { left: 0, top: 0, width: C.lastW, height: C.lastH }, Ke = (T.current.covers ?? []).flatMap(({ current: Le }) => {
        const te = Le?.getBoundingClientRect();
        return te?.width && te.height > De.height * (C.beside ? 0.28 : 0.34) ? [te.left - Fe.left - 16 - De.left] : [];
      });
      C.beside = Ke.length > 0, de && (De.width = Math.max(De.width / 2, Math.min(De.width, ...Ke))), de && (x.style.setProperty("--free-left", `${De.left}px`), x.style.setProperty("--free-bottom", `${C.lastH - De.top - De.height}px`)), n3(C, De, !!T.current.camera || C.touched || !!C.nudgeRaf || !!C.before, ue || !C.free.width);
    }, Yt = new ResizeObserver((ue) => {
      const de = ue[ue.length - 1].contentRect;
      si(de.width, de.height);
    });
    Yt.observe(x), si(x.clientWidth, x.clientHeight);
    const Ie = T.current.free?.current, Xt = Ie ? new ResizeObserver(() => {
      x.clientWidth === C.lastW && x.clientHeight === C.lastH && ai(!1);
    }) : null;
    Ie && Xt?.observe(Ie), C.watch = (ue) => Xt?.observe(ue);
    const Ml = C.report = () => {
      C.camTimer = null, C.controls && T.current.onCamera?.({
        position: C.camera.position.toArray(),
        target: C.controls.target.toArray()
      });
    }, go = () => {
      C.before && (C.before = null, T.current.onTurned?.());
    }, Sl = () => {
      C.render(!0), !(C.quiet || !C.part && !C.sketch) && (C.touched = !0, oe(null), go(), C.camTimer && clearTimeout(C.camTimer), C.camTimer = setTimeout(Ml, 250));
    };
    C.controls?.addEventListener("change", Sl);
    function hm(ue) {
      if (!C.controls || !(C.part || C.sketch)) return;
      const de = Yr(C), Fe = de.position.clone().sub(de.target);
      C.controls.stopMotion(), C.quiet = !0, wi(C), ue && !C.keptClear ? Li(C.camera, C.controls, C.box, Fe) : dl(C), Gs(C), C.quiet = !1, C.touched = !0, oe(null), go(), Xr(C, de, C.report);
    }
    const Tl = () => {
      C.hand = !0, C.nudgeRaf && (cancelAnimationFrame(C.nudgeRaf), C.nudgeRaf = 0, C.quiet = !1, go());
    }, Al = () => {
      C.hand = !!C.controls?.hasPointer() || !!Bt?.holds();
    };
    C.controls?.addEventListener("start", Tl), C.controls?.addEventListener("end", Al);
    const Cl = new MutationObserver(() => {
      D.background = new Ct(Di().stage), C.plate && nn(C, C.plateSize), C.sketch && M5(C.sketch), Cr(C, C.previewing || T.current.trail ? T.current.playback : void 0, T.current.trail), xe.tint(), C.render();
    });
    return Cl.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Cl.disconnect(), Yt.disconnect(), Xt?.disconnect(), C.freeRaf && cancelAnimationFrame(C.freeRaf), C.outline?.dispose(), C.raf && cancelAnimationFrame(C.raf), C.nudgeRaf && cancelAnimationFrame(C.nudgeRaf), C.camTimer && (clearTimeout(C.camTimer), Ml()), C.generation++, C.targetGeneration++;
      for (const ue of [C.rims, C.ruler, C.picks, C.hover, C.trail]) he(ue);
      C.controls?.removeEventListener("change", Sl), C.controls?.removeEventListener("start", Tl), C.controls?.removeEventListener("end", Al), Ot?.(), Bt?.leave(), C.controls?.dispose(), Ve.dispose(), xe.dispose(), qs(C);
      for (const ue of Q.children) he(ue);
      ur(C), C.part && he(C.part), C.sketch && he(C.sketch), C.change && he(C.change), C.ghost && (C.ghost.geometry.dispose(), C.ghost.material.dispose()), C.plate && he(C.plate), qe?.removeEventListener("webglcontextrestored", oi), C.renderer && I5(C.renderer), delete x.__nurbViewer, A.current = null;
    };
  }, []), z(() => {
    const x = A.current;
    if (!x || !x.controls) return;
    const D = ++x.generation;
    ur(x);
    const L = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), he(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      ed(x), L(), ui(x, null), Ft(x, null), x.pieces = 0, T.current.onPieces?.([]), nn(x, T.current.bed), nd(x), x.cut.detach(), di(x, [], null, null), sn(x, T.current.section);
      return;
    }
    const q = new Rl();
    (e.comparison ? q.parseAsync(Uint8Array.from(atob(e.comparison.glb), (H) => H.charCodeAt(0)).buffer, "") : q.loadAsync(t)).then((H) => {
      if (D !== x.generation) {
        he(H.scene);
        return;
      }
      const J = uk(H.scene, x.plane, Ee);
      if (x.loaded = D, x.loadedUrl = t ?? void 0, !J.children.length) {
        L(), he(J), x.cut.detach(), di(x, [], null, null), sn(x, T.current.section);
        return;
      }
      ed(x);
      const ne = x.part;
      ne && x.ghost && ne.remove(x.ghost), x.ghost && J.add(x.ghost), sd(J, cd(T.current)), T.current.comparison && od(J, T.current.comparison.layer), x.hardware = T.current.hardware ?? !0, T.current.seeThrough && Tu(J, !0), x.root.add(J, x.rims), x.part = J, x.localBox = s3(J), ui(x, null), Ft(x, null);
      const ae = hk(J);
      x.pieces = ae.length, ad(x, J, T.current.hiddenPieces ?? []), td(x, T.current.camera), Ko(x, T.current.explode ?? 0, T.current.up), x.posed = "", Yo(x, T.current.playback, { ...T.current, section: null }), Cr(x, T.current.playback, T.current.trail), T.current.onPieces?.(ae), nn(x, T.current.bed), rd(x, T.current.purge, M), P.current = T.current.camera ?? null, ui(x, T.current.change), x.cut.detach(), sn(x, T.current.section), Zo(x, T.current), di(x, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges);
      const ce = x.sketch;
      Xo(x, T.current.sketch, null);
      const Ve = ne && ce ? new pe().add(ne, ce) : ne ?? ce;
      Ve && (x.root.add(Ve), Qo(x, Ve, J, !!T.current.instantSwap)), T.current.follow && (Zu(x, !0), Ju(x, T.current.follow, T.current.onTurned)), x.render();
    }).catch((H) => {
      if (D !== x.generation) return;
      ui(x, T.current.change), T.current.comparison?.failed();
      const J = x.sketch;
      Xo(x, T.current.sketch, null), Qo(x, J, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, H);
    });
  }, [t, e.comparison?.glb]), z(() => {
    const x = A.current;
    !x || !e.comparison || (od(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), z(() => {
    const x = A.current;
    if (!x) return;
    const { sketch: D } = T.current;
    if (t && x.loaded !== x.generation || !D && !x.sketch) return;
    ur(x);
    const L = x.sketch;
    Xo(x, D, T.current.camera), x.part || nn(x, T.current.bed), Qo(x, L, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const kn = JSON.stringify(e.change ?? null);
  z(() => {
    const x = A.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (ui(x, e.change), x.render());
  }, [kn]);
  const It = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const x = A.current;
    if (!x || !x.controls) return;
    const D = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new Rl().loadAsync(n).then((L) => {
      if (D !== x.targetGeneration) {
        he(L.scene);
        return;
      }
      const q = Y5(L.scene);
      if (!q) return;
      q.attributes.normal || q.computeVertexNormals();
      const Q = new me(
        q,
        new Ed({
          color: Ee.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: bn,
          clippingPlanes: [x.plane]
        })
      );
      Q.name = "target";
      const H = It.split(",").map(Number);
      Q.position.set(H[0], H[1], H[2]), x.ghost = Q, x.part?.add(Q), x.render();
    }).catch(() => {
    });
  }, [n, It]), Xe(() => {
    const x = A.current;
    x && Zo(x, T.current);
  }, [t, e.holes, e.activeSize]), Xe(() => {
    E.current = N.current = null, S.current && (S.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Mn = e.follow?.id;
  Xe(() => {
    const x = A.current;
    x && Zu(x, !!Mn);
  }, [Mn]);
  const Sn = O(e.posedBy);
  Xe(() => {
    const x = A.current;
    if (!x) return;
    const D = x.loadedUrl === t ? e.playback : void 0, L = Sn.current !== e.posedBy;
    L && !Sn.current && (x.recut = x.cut.keep()), L && !e.posedBy && (x.recut?.(), x.recut = null), Sn.current = e.posedBy, Yo(x, D, L ? { ...T.current, section: null } : T.current), Cr(x, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Xe(() => {
    const x = A.current;
    x && Op(x, e.measurement);
  }, [e.measurement]), Xe(() => {
    const x = A.current;
    x && Bp(x, e.selected);
  }, [e.selected]), z(() => {
    const x = A.current;
    x && !e.measuring && on(x, null);
  }, [e.measuring]), z(() => {
    const x = A.current;
    !x || x.loaded !== x.generation || di(x, r ?? [], s, o);
  }, [r, s, o]), z(() => {
    const x = A.current;
    x && (sd(x.part, g), x.render());
  }, [g]), z(() => A.current?.render(!0), [e.motionHandles]), z(() => {
    const x = A.current;
    x && (x.hardware = e.hardware ?? !0, ei(x), x.render());
  }, [e.hardware]), z(() => {
    const x = A.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.openFloor = !!e.openFloor, x.keptClear = e.keptClear, x.floorGrid || qs(x), nn(x, a), nd(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const ni = !!e.seeThrough;
  z(() => {
    const x = A.current;
    x?.part && (ur(x), Tu(x.part, ni), x.render());
  }, [ni]);
  const lt = O(d);
  z(() => {
    const x = A.current, D = lt.current;
    lt.current = d, !(!x || d === void 0 || d === D || x.before) && i3(x);
  }, [d]), z(() => {
    const x = A.current;
    x && rd(x, h, M);
  }, [h, a?.[0], a?.[1]]), z(() => {
    let x = null;
    const D = () => {
      b(!0), x && clearTimeout(x), x = setTimeout(() => b(!1), _5);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), x && clearTimeout(x);
    };
  }, []), z(() => {
    const x = A.current;
    x && (x.pitch = v ? W5 : qu, nn(x, T.current.bed), x.render());
  }, [v]);
  const ii = (l ?? [0, 0, 1]).join(",");
  z(() => {
    const x = A.current;
    if (!x) return;
    const D = new V(...ii.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(D, new V(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (td(x, T.current.camera), Ko(x, x.explode, T.current.up), nn(x, T.current.bed), sn(x, T.current.section), Zo(x, T.current), di(x, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges)), x.render();
  }, [ii]), z(() => {
    const x = A.current;
    if (x) {
      x.measured.length && x.explode !== (m ?? 0) && T.current.onMeasure?.(null), Ko(x, m ?? 0, T.current.up), !m && x.loadedUrl === t && Yo(x, T.current.playback, { ...T.current, section: null });
      for (const D of x.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), z(() => {
    const x = A.current;
    x && sn(x, c);
  }, [c]);
  const Yi = (e.hiddenPieces ?? []).join(",");
  z(() => {
    const x = A.current;
    x?.part && (ad(x, x.part, T.current.hiddenPieces ?? []), sn(x, T.current.section));
  }, [Yi]), z(() => {
    const x = A.current;
    x && Ju(x, T.current.follow, T.current.onTurned);
  }, [Mn]), Xe(() => {
    const x = A.current;
    x && (ld(x, e.piece?.index, K.current), x.render());
  }, [e.piece]);
  const Xi = !!e.onPick || !!e.measuring;
  z(() => {
    const x = A.current;
    x && Xi && Ft(x, null);
  }, [Xi]), z(() => {
    const x = A.current;
    if (!x || !(x.part || x.sketch) || !u || K5(u, P.current) || (P.current = u, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const D = ll(x, u, x.box);
    x.quiet = !1, D && x.render();
  }, [u]);
  function Qi(x) {
    const D = A.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), wi(D), x === "home")
        Li(D.camera, D.controls, D.box);
      else {
        const L = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(L).add(D.controls.target), D.controls.update();
      }
      Gs(D);
    }
  }
  function Kt(x) {
    const D = A.current;
    if (!D?.controls || !D.part) return;
    const L = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), wi(D);
    const { position: q, target: Q } = Rp(x, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(q), D.controls.target.copy(Q), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, T.current.onTurned?.()), Xr(D, L, () => {
      oe(x.name), D.report();
    }), D.render(!0);
  }
  function bl() {
    const x = A.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, T.current.onTurned?.());
  }
  const ri = (x, D) => {
    const L = S.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const q = new Km();
    return q.setFromCamera(
      new ft((x.clientX - L.left) / L.width * 2 - 1, -((x.clientY - L.top) / L.height) * 2 + 1),
      D.camera
    ), q;
  };
  function Zi(x, D, L, q = !1, Q = L) {
    const H = (x.part?.children ?? []).filter((C) => C.isMesh && C.visible), J = (C) => !x.cut.on || x.plane.distanceToPoint(C.point) >= 0, ne = D.intersectObjects(H.filter((C) => !Qe(C.name)), !1).find(J), ae = Q ? D.intersectObjects(H.filter((C) => C.name === "context"), !1).find(J) : void 0, ce = ae && (!ne || ae.distance < ne.distance) ? ae : ne, Ve = (C) => 2 * Math.tan(un.degToRad(x.camera.fov / 2)) * C / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const C = jk(D.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), H.filter((Ot) => !Qe(Ot.name)));
      if (C && (!ce || ce.distance > C.far && C.found.feature.across < Ve(C.far) * 40)) return C.found;
    }
    if (!ce?.face || ce.faceIndex == null) return null;
    const xe = Ve(x.camera.position.distanceTo(ce.point));
    return Ri(ce.object, ce.faceIndex, ce.object.worldToLocal(ce.point.clone()), ce.face.normal, L ? xe * (q ? 14 : 7) : 0, ce === ne ? "part" : "object");
  }
  function wl(x, D, L) {
    const q = L ?? Zi(x, D, !1, !1, !0);
    if (!q) return null;
    const Q = q.feature.on === "object" || ["spot", "curved"].includes(q.feature.kind), H = Q ? zk(q) : q, J = Q ? [H] : Wk(H, x.part.children.filter((ae) => ae.isMesh && !Qe(ae.name))), ne = `${H.mesh.uuid}:${H.shape.slice(0, 9).join()}`;
    return x.chosen = { id: ne, found: J }, { ...H.feature, id: ne, count: J.length };
  }
  function fm(x, D, L) {
    if (Zi(x, D, !1)?.feature.kind === "hole") return null;
    const q = (x.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && !Qe(ne.name)), Q = (x.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && ne.name === "context"), H = D.intersectObjects([...q, ...Q], !1).find((ne) => !x.cut.on || x.plane.distanceToPoint(ne.point) >= 0);
    if (!H?.face || H.faceIndex == null || H.object.name === "context") return null;
    const J = 2 * Math.tan(un.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(H.point) / (x.free.height || x.lastH || 1);
    return Jk(q, H.object, H.faceIndex, H.object.worldToLocal(H.point.clone()), H.face.normal, J * (L ? 14 : 7));
  }
  function vl(x, D) {
    const L = (x.part?.children ?? []).filter((H) => H.isMesh && H.visible && !Qe(H.name)), q = D.intersectObjects(L, !1)[0];
    if (!q?.face) return;
    const Q = q.object.userData.piece?.index;
    return t5(L.filter((H) => H.userData.piece?.index === Q), {
      mesh: q.object,
      point: q.object.worldToLocal(q.point.clone()),
      normal: q.face.normal
    });
  }
  function kl(x, D) {
    const L = T.current.playback;
    if (!L || !D || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const q = D.intersectObjects(x.part.children.filter((J) => J.visible && J.isMesh), !1).find((J) => !x.cut.on || x.plane.distanceToPoint(J.point) >= 0), Q = q?.object.userData.piece;
    if (!q || !Q) return;
    const H = L.tracks.findIndex((J) => J.pieces.includes(Q.index));
    if (H >= 0) return { index: H, piece: Q, point: q.point };
  }
  const Ft = (x, D, L, q = "") => {
    const Q = R.current, H = S.current?.getBoundingClientRect();
    if (Q && H && D && L) {
      Q.textContent = ve(D) + q;
      const J = Math.min(L.clientX - H.left + 14, H.width - Q.offsetWidth - 8), ne = Math.min(L.clientY - H.top + 14, H.height - Q.offsetHeight - 8);
      Q.style.transform = `translate(${J}px, ${ne}px)`, Q.style.visibility = "visible";
    } else Q && (Q.style.visibility = "hidden");
    S.current && (S.current.style.cursor = D ? "pointer" : ""), !(D === x.lit || !x.part) && (x.lit = D, vk(x.part, D), x.render(!0));
  };
  return /* @__PURE__ */ k(
    "div",
    {
      ref: S,
      className: W("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (x) => {
        const D = A.current, L = T.current.playback;
        if (E.current = null, N.current = x.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !N.current || !L || !D?.part || x.target !== D.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const q = kl(D, ri(x, D));
        if (!q) return;
        D.controls?.stopMotion();
        const Q = L.tracks[q.index], { width: H, height: J } = x.currentTarget.getBoundingClientRect();
        E.current = {
          id: x.pointerId,
          origin: new ft(x.clientX, x.clientY),
          index: q.index,
          active: !1,
          start: Q === L.track ? L.frame : Q.positions.indexOf(Q.at),
          path: Rk(Q, q.piece.index, q.point, D.part, D.camera, H, J)
        };
      },
      onLostPointerCapture: () => {
        E.current = null;
      },
      onPointerCancel: () => {
        E.current = N.current = null;
      },
      onPointerMove: (x) => {
        const D = A.current, L = E.current, { onPiece: q, onPick: Q, playback: H } = T.current;
        if (L && H && L.id === x.pointerId) {
          const ae = new ft(x.clientX, x.clientY).sub(L.origin);
          if (!L.active) {
            if (ae.length() <= 5) return x.stopPropagation();
            if (N.current = null, D && Ft(D, null), Math.abs(ae.cross(L.path)) > Math.abs(ae.dot(L.path))) {
              E.current = null;
              return;
            }
            L.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const ce = H.tracks[L.index], Ve = ce.positions.length - 1, xe = Math.round(ae.dot(L.path) / L.path.lengthSq() * Ve);
          bl(), H.seek(ce, Math.max(0, Math.min(Ve, L.start + xe)), !0);
          return;
        }
        if (T.current.onSide) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const ae = ri(x, D);
          return on(D, ae && vl(D, ae) || null);
        }
        if (T.current.measuring) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const ae = ri(x, D);
          return on(D, ae && Zi(D, ae, !0));
        }
        if (!D?.part || !D.pieces || !q && !H || Q || x.buttons) return;
        const J = ri(x, D), ne = kl(D, J);
        ne ? (Ft(D, ne.piece.part || null, x, " · Drag to move"), x.currentTarget.style.cursor = "grab") : Ft(D, J && q && Cu(D.part, J, D.plane, D.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = A.current;
        x && (Ft(x, null), on(x, null));
      },
      onPointerUp: (x) => {
        E.current && (x.currentTarget.style.cursor = ""), E.current = null;
        const D = N.current;
        N.current = null;
        const L = A.current, { onHighlight: q, onPick: Q, onPiece: H, measuring: J, onMeasure: ne, onSelect: ae, onSide: ce, onHand: Ve } = T.current;
        if (!D || !L || !q && !Q && !H && !J && !ae && !ce || Math.hypot(x.clientX - D[0], x.clientY - D[1]) > 5) return;
        const xe = ri(x, L);
        if (!xe) return;
        if (ce) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const Pe = vl(L, xe);
          return Pe === void 0 ? void 0 : (on(L, null), ce(Pe && { normal: Pe.feature.normal, piece: Pe.feature.piece }));
        }
        if (J) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const Pe = Zi(L, xe, !0, x.pointerType === "touch");
          if (!Pe) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Pe] : [Pe], on(L, null), ne?.(Kk(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (Q) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const Pe = (L.part?.children ?? []).filter((Ie) => Ie.isMesh && Ie.visible), si = (Ie) => !L.cut.on || L.plane.distanceToPoint(Ie.point) >= 0, ai = xe.intersectObjects(Pe.filter((Ie) => !Qe(Ie.name)), !1).find(si), Yt = ai ?? xe.intersectObjects(Pe.filter((Ie) => Ie.name === "context"), !1).find(si);
          if (Yt?.face) {
            const Ie = Yt.object.worldToLocal(Yt.point.clone()), Xt = Yt.face.normal;
            Q({ point: [Ie.x, Ie.y, Ie.z], normal: [Xt.x, Xt.y, Xt.z], on: ai ? "part" : "object" });
          }
          return;
        }
        const C = L.marks.visible ? xe.intersectObjects(L.glows, !1).find((Pe) => !L.cut.on || L.plane.distanceToPoint(Pe.point) >= 0) : void 0, qe = x.shiftKey;
        if (C && !qe) {
          q?.(C.object.userData.finding);
          return;
        }
        const Ot = H && L.part ? Cu(L.part, xe, L.plane, L.cut.on) : null, Bt = Ve && x.button === 0 && L.loaded === L.generation ? fm(L, xe, x.pointerType === "touch") : null;
        Ve?.(!qe && Bt?.spot || null, Ot);
        const oi = Bt?.spot.kind === "round" ? Bt.found : void 0;
        if (Ot && H && !qe) {
          Ft(L, null), H(Ot, L.loaded === L.generation ? wl(L, xe, oi) : null);
          return;
        }
        if (H?.(null), ae && x.button === 0 && L.loaded === L.generation) {
          const Pe = wl(L, xe, oi);
          (Pe || !qe) && ae(Pe, qe);
        }
        q?.(null);
      },
      children: [
        ti.map((x, D) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              F.current[D] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        at.some((x) => x.line) ? /* @__PURE__ */ f("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: at.map((x, D) => /* @__PURE__ */ k("g", { ref: (L) => {
          re.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ f("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ f("line", {}),
          /* @__PURE__ */ f("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ f("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ f("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, x.key)) }) : null,
        at.map((x, D) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              U.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.piece ? /* @__PURE__ */ f(
          "div",
          {
            ref: K,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        we.map(({ text: x }, D) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              Me.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((x, D) => /* @__PURE__ */ f(
          Ok,
          {
            ref: (L) => {
              B.current[D] = L;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => A.current ? Fp(A.current, x) : [],
            onSeek: (L) => {
              bl(), T.current.playback?.seek(x, L, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ f(
          z5,
          {
            ref: I,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const x = A.current;
              return x ? x.cut.handle(x.camera, x.lastW, x.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ f(
          "div",
          {
            ref: R,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ k(
          "div",
          {
            className: W("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              v && e.floorGrid !== !1 && /* @__PURE__ */ f("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ k("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ f("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ f(
                x5,
                {
                  cube: w,
                  snap: Qi,
                  views: e.views,
                  at: j,
                  onView: Kt,
                  onSave: e.onSaveView && t ? async (x) => {
                    const D = A.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(j5(x, D.part, D.camera, D.controls.target)), oe(x));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (x) => {
                    await e.onRemoveView?.(x), oe(null);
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
function m3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -zp(e));
  return { lo: Qr(Math.floor(n / r) * r, r), hi: Qr(Math.ceil(i / r) * r, r), step: r };
}
function g3(e, t) {
  const n = m3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function fl(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Ks = 25.4;
function Nr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? fl(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Ks);
}
function qi(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Ks, s = i === "int" ? 1 : (t === "mm" ? 1 : Ks / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? qa(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Nr(l, t) === Nr(a(c), t),
    read: (l) => {
      const c = o(Nr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function x3(e, t) {
  const n = qi(e);
  if (n) return n.read(t);
  const i = fl(t);
  return Number.isFinite(i) || mo(e) || pl(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Nr(t, "mm").toFixed(6);
}
function QM(e, t) {
  const n = e && qi(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function zp(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Qr(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const y3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function hl(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : y3.has(e.kind);
}
const b3 = 200;
function ZM(e, t) {
  const n = {};
  for (const i of e) {
    if (!hl(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function JM(e, t, n, i) {
  const r = e.filter(hl), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const w3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, mo = (e) => e.kind === "int" && !w3.test(e.name), e6 = (e) => e.filter((t) => hl(t) && (t.main || (t.kind === "int" ? mo(t) : t.kind !== "float")));
function v3(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function t6(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const k3 = /* @__PURE__ */ new Set(["str", "bool", "int", "float"]);
function n6(e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of e) {
    if (Array.isArray(s) || !k3.has(s.kind)) continue;
    const [, o, a] = /^(\D*[^\d_])_?(\d+)$/.exec(jp(s)) ?? [];
    if (!o) continue;
    const l = [o, s.kind, mo(s), pl(s)].join(), c = t.get(l) ?? { label: ve(o), items: [] };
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
const M3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, S3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, T3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function pl(e) {
  const t = qi(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return T3.test(n) || n.endsWith("_mm") ? "mm" : M3.test(n) ? "°" : S3.test(n) ? "" : "mm";
}
const jp = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, i6 = (e) => ve(jp(e));
function A3(e, t, n) {
  return String(t ? Math.round(e) : Qr(e, n));
}
function Wp({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const o = i ? qi(i) : null, a = () => o ? o.text(e) : A3(e, t, n), [l, c] = $(a), u = O(!1);
  if (!u.current) {
    const p = a();
    p !== l && c(p);
  }
  const d = (p) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, p)), h = () => {
    if (u.current = !1, o?.same(l, e)) return c(a());
    const p = i ? x3(i, l) : fl(l), g = d(t ? Math.round(p) : p);
    if (!Number.isFinite(p) || g === e) {
      c(a());
      return;
    }
    s(g);
  }, m = (p) => {
    const g = d(Math.max(Math.min(r, e), t ? Math.round(e + p * n) : o ? o.snap(e + p * n) : Qr(e + p * n, n)));
    g !== e && s(g);
  };
  return {
    value: l,
    onChange: (p) => {
      u.current = !0, c(p.target.value);
    },
    onBlur: h,
    onKeyDown: (p) => {
      p.key === "Enter" && h(), p.key === "Escape" && (u.current = !1, c(a())), (p.key === "ArrowUp" || p.key === "ArrowDown") && (p.preventDefault(), m((p.key === "ArrowUp" ? 1 : -1) * (p.shiftKey ? 10 : 1)));
    }
  };
}
const Ys = "mono-value shrink-0 font-normal text-muted";
function C3({ id: e, param: t, value: n, number: i, onValue: r }) {
  const s = t.kind === "int", o = pl(t), a = s ? 1 : qi(t)?.step ?? Math.min(g3(t, s).step, 10 ** -zp(n)), l = Wp({ value: n, int: s, step: a, param: t, floor: t.default > 0 ? 0 : void 0, onValue: r });
  return /* @__PURE__ */ k("span", { className: "flex h-7 min-w-0 flex-1 items-center gap-1 rounded-[4px] border border-line px-[7px] focus-within:border-accent", children: [
    /* @__PURE__ */ f("label", { htmlFor: e, className: Ys, children: i }),
    /* @__PURE__ */ f(
      "input",
      {
        id: e,
        ...l,
        inputMode: s ? "numeric" : "decimal",
        "aria-label": `${t.name} value`,
        "aria-describedby": o ? `${e}-unit` : void 0,
        className: "mono-value min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-ink outline-none"
      }
    ),
    o ? /* @__PURE__ */ f("span", { id: `${e}-unit`, "aria-hidden": "true", className: "mono-value font-normal text-muted", children: o }) : null
  ] });
}
function N3({ id: e, param: t, value: n, narrow: i, wide: r, onValue: s }) {
  const o = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), a = t.max ?? 1 / 0, l = Wp({ value: n, int: !0, step: 1, param: t, floor: o, onValue: s }), c = (u) => /* @__PURE__ */ f(
    "button",
    {
      type: "button",
      "aria-label": `${u < 0 ? "Fewer" : "More"} ${ve(v3(t.name)).toLowerCase()}`,
      title: u < 0 ? "One less" : "One more",
      disabled: u < 0 ? n <= o : n >= a,
      onClick: () => s(n + u),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ f(ee, { name: u < 0 ? "minus" : "plus" })
    }
  );
  return /* @__PURE__ */ k("span", { className: W("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", i ? "w-[66px]" : r ? "w-24" : "w-[74px]"), children: [
    c(-1),
    /* @__PURE__ */ f(
      "input",
      {
        id: e,
        ...l,
        inputMode: "numeric",
        "aria-label": `${t.name} value`,
        className: "mono-value min-w-0 flex-1 border-0 bg-transparent p-0 text-center text-ink outline-none"
      }
    ),
    c(1)
  ] });
}
function P3({ id: e, value: t, label: n, className: i, onValue: r }) {
  const s = O(t);
  return /* @__PURE__ */ f(
    "input",
    {
      id: e,
      type: "text",
      value: t,
      "aria-label": n,
      maxLength: b3,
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
function r6({ run: e, prefix: t, values: n, onValue: i }) {
  const { label: r, items: s } = e, [{ param: o }] = s, a = o.kind === "bool", l = o.kind === "str" && s.some(({ param: c }) => String(c.default).length > 8);
  return /* @__PURE__ */ k("div", { role: "group", "aria-label": r, className: W("flex px-3.5 py-1", a ? "flex-wrap items-center justify-between gap-x-3 gap-y-1.5" : "flex-col gap-1.5"), children: [
    /* @__PURE__ */ f("span", { className: "text-label min-w-0 truncate font-normal text-ink-soft", children: r }),
    /* @__PURE__ */ f("div", { className: a ? "flex flex-wrap gap-1" : W("grid gap-1.5", l ? "grid-cols-1" : "grid-cols-2"), children: s.map(({ number: c, param: u }) => {
      const d = t + u.name, h = n[u.name] ?? u.default;
      return a ? /* @__PURE__ */ f(
        "button",
        {
          id: d,
          type: "button",
          role: "switch",
          "aria-checked": h,
          "aria-label": ve(u.name),
          title: `${ve(u.name)}: ${h ? "on" : "off"}${u.description ? `
${u.description}` : ""}`,
          onClick: () => i(u.name, !h),
          className: W(
            "mono-value h-6 min-w-[26px] rounded-[4px] border px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            h ? "border-ink bg-ink text-ground" : "border-line font-normal text-muted hover:text-ink"
          ),
          children: c
        },
        d
      ) : u.kind === "str" ? /* @__PURE__ */ k("span", { title: u.description, className: "flex h-7 min-w-0 items-center gap-1.5 rounded-[4px] border border-line px-[7px] focus-within:border-accent", children: [
        /* @__PURE__ */ f("label", { htmlFor: d, className: Ys, children: c }),
        /* @__PURE__ */ f(P3, { id: d, label: ve(u.name), value: String(h), onValue: (m) => i(u.name, m), className: "min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" })
      ] }, d) : mo(u) ? /* @__PURE__ */ k("span", { title: u.description, className: "flex min-w-0 items-center justify-between gap-1", children: [
        /* @__PURE__ */ f("label", { htmlFor: d, className: Ys, children: c }),
        /* @__PURE__ */ f(N3, { narrow: !0, id: d, param: u, value: h, onValue: (m) => i(u.name, m) })
      ] }, d) : /* @__PURE__ */ f("span", { title: u.description, className: "flex min-w-0", children: /* @__PURE__ */ f(C3, { id: d, param: u, number: c, value: h, onValue: (m) => i(u.name, m) }) }, d);
    }) })
  ] });
}
const o6 = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
], E3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function D3(e, t) {
  return `${Vh(e, t)} ${t ?? "mm"}`;
}
function L3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function s6({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ f("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ k("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ f(ud, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ f(ud, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ f("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ k("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${E3[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ f(ke, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ k("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        L3(e.meshes)
      ] })
    ) : null
  ] });
}
function ud({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ k("span", { className: W("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ f("span", { className: "mono-value font-normal", children: D3(t, n) })
  ] });
}
const R3 = 6, V3 = 9, Jo = /* @__PURE__ */ new Set();
function _p(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Up(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: _p(e) };
}
function I3({ name: e, font: t, className: n, children: i }) {
  const r = O(null), [s, o] = $(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ f("span", { ref: r, className: n, style: s ? Up(e, t) : void 0, children: i });
}
function F3(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Jo.has(t.name) || (Jo.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(_p(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Jo.delete(t.name)));
}
function a6({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s,
  onOpen: o
}) {
  const [a, l] = $(!1), [c, u] = $(!1), d = O(o);
  d.current = o;
  const h = (R) => {
    l(R), R || u(!1), d.current?.(R);
  }, [m, p] = $(null), [g, y] = $(""), b = O(null), v = O(null), w = Ue(() => n.filter((R) => t.includes(R.name) || R.kind === "installed"), [n, t]), S = Ue(() => [...new Set(w.map((R) => R.kind))], [w]), A = w.length >= V3 && S.length > 1, E = g.trim().toLowerCase(), N = w.filter((R) => (!A || !m || R.kind === m) && (!E || R.name.toLowerCase().includes(E))), P = Ue(() => {
    const R = w.filter((I) => !I.error), K = R.filter((I, B) => R.findIndex((j) => j.kind === I.kind) === B);
    return [.../* @__PURE__ */ new Set([...R.filter((I) => I.name === i), ...K, ...R])].slice(0, R3);
  }, [w, a]), T = c ? N : P, M = n.find((R) => R.name === i), F = n.length > 0 && !M;
  z(() => F3(w), [w]), z(() => {
    if (!a) return;
    v.current?.parentElement?.scrollIntoView?.({ block: "nearest" }), v.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const R = (K) => {
      b.current?.contains(K.target) || h(!1);
    };
    return document.addEventListener("pointerdown", R), () => document.removeEventListener("pointerdown", R);
  }, [a]);
  const U = (R) => r.trim() || R, G = (R) => {
    R.error || (s(R.name), h(!1), b.current?.querySelector("button")?.focus());
  }, re = (R) => {
    const K = [...v.current?.querySelectorAll('[role="option"]') ?? []], I = K.indexOf(document.activeElement);
    if (R.key === "ArrowDown" || R.key === "ArrowUp") {
      R.preventDefault();
      const B = R.key === "ArrowDown" ? Math.min(I + 1, K.length - 1) : Math.max(I - 1, 0);
      K[B]?.focus();
    } else R.key === "Escape" && (R.preventDefault(), h(!1), b.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ k("div", { ref: b, className: "contents", children: [
    /* @__PURE__ */ k(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": a,
        onClick: () => h(!a),
        className: W(
          "flex w-full items-center gap-2 rounded-control border text-left outline-none transition-colors focus-visible:border-accent",
          "h-8 px-2",
          a ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ f("span", { className: W("min-w-0 flex-1 truncate text-ink", "text-[17px] leading-7"), style: Up(F ? "Standard" : i, M), children: U(i) }),
          /* @__PURE__ */ f("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: F ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ f(ee, { name: a ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    a ? /* @__PURE__ */ k("div", { className: W("flex flex-col overflow-hidden border border-line bg-ground", "col-span-2 rounded-content"), onKeyDown: re, children: [
      A && c ? /* @__PURE__ */ f(
        "input",
        {
          type: "search",
          value: g,
          onChange: (R) => y(R.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      A && c ? /* @__PURE__ */ f("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...S].map((R) => /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          "aria-pressed": m === R,
          onClick: () => p(R),
          className: W(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            m === R ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: R ? R[0].toUpperCase() + R.slice(1) : "All"
        },
        R ?? "all"
      )) }) : null,
      /* @__PURE__ */ k("div", { ref: v, role: "listbox", "aria-labelledby": `${e}-label`, className: W("flex flex-col overflow-y-auto p-1", "max-h-[212px]"), children: [
        T.length === 0 ? /* @__PURE__ */ f("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        T.map((R, K) => {
          const I = R.name === i, B = c && R.kind === "installed" && T[K - 1]?.kind !== "installed" && K > 0;
          return /* @__PURE__ */ k("div", { role: "presentation", className: "flex flex-col", children: [
            B ? /* @__PURE__ */ f("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ f(
              "div",
              {
                role: "option",
                "aria-selected": I,
                "aria-disabled": R.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => G(R),
                onKeyDown: (j) => {
                  (j.key === "Enter" || j.key === " ") && (j.preventDefault(), G(R));
                },
                className: W(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  R.error ? "cursor-default" : "cursor-pointer",
                  I ? "bg-raised" : !R.error && "hover:bg-raised"
                ),
                children: /* @__PURE__ */ k("span", { className: W("flex min-w-0 flex-1", R.error ? "flex-col" : "items-center justify-between gap-2"), children: [
                  /* @__PURE__ */ f(I3, { name: R.name, font: R, className: W("truncate", "text-[17px] leading-[22px]", R.error ? "text-muted" : "text-ink"), children: U(R.name) }),
                  /* @__PURE__ */ f("span", { className: W("text-xs leading-4", "shrink-0", I ? "font-medium text-ink-soft" : "text-muted"), children: R.error ? `${R.name} · can't be used: ${R.error}` : R.name })
                ] })
              }
            )
          ] }, R.name);
        })
      ] }),
      !c && w.length > T.length ? /* @__PURE__ */ k(
        "button",
        {
          type: "button",
          onClick: () => {
            u(!0), v.current?.querySelector('[aria-selected="true"]')?.focus();
          },
          className: "mx-1 flex h-8 items-center justify-between border-t border-line-soft px-2 text-xs text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          children: [
            "All ",
            w.length,
            " fonts",
            /* @__PURE__ */ f(ee, { name: "chevron-right" })
          ]
        }
      ) : null
    ] }) : null
  ] });
}
const Hp = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", ml = 12;
function O3(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Hp.includes(i)) ? null : Ki(n).every((i) => $3(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const B3 = (e) => e.map((t) => t.join("")).join("/");
function Ki(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function $3(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Gp(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Ki(e);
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
function z3(e, t) {
  return Ki(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function j3(e, t) {
  const n = Gp(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function gl(e, t) {
  const n = new Set(e.flat()), i = [...Hp].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function W3(e, t) {
  const n = Ki(e).find((s) => s.name === t);
  if (!n) return e;
  const i = gl(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function _3(e, t) {
  const n = e[0].length;
  if (t < 1 || t > ml) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = gl(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function U3(e, t) {
  const n = e.length;
  if (t < 1 || t > ml) return null;
  if (t <= n) return e.slice(0, t);
  const i = gl(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const H3 = 198, dd = "nurb.layout-hint", G3 = 220, xt = 4;
function l6({
  param: e,
  value: t,
  footprint: n,
  sizes: i,
  onValue: r
}) {
  const [s] = $(() => {
    try {
      const I = !localStorage.getItem(dd);
      return localStorage.setItem(dd, "1"), I;
    } catch {
      return !1;
    }
  }), o = Ue(() => O3(t), [t]), [a, l] = $(null), c = O(null), u = O(null);
  if (z(() => l(null), [t]), !o)
    return /* @__PURE__ */ f("p", { className: "p-2 text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it." });
  const d = o[0].length, h = o.length, [m, p] = n && n[0] > 0 && n[1] > 0 ? n : [d, h], g = Math.min(H3 / m, G3 / p), y = Math.round(m * g), b = Math.round(p * g), v = (y - xt) / d, w = (b - xt) / h, S = Ki(o), A = a ? Gp(o, a) : null, E = A ? z3(o, A) : [], N = E.length > 1, P = E.length === 1 && E[0].cols * E[0].rows > 1 ? E[0] : null, T = (I) => E.some((B) => B.name === I), M = (I) => {
    const B = i?.[I];
    return B ? `${Math.round(B[0])} × ${Math.round(B[1])}` : null;
  }, F = (I) => {
    if (!I) return;
    l(null);
    const B = B3(I);
    B !== t && r(B);
  }, U = (I) => {
    const B = u.current.getBoundingClientRect(), j = Math.min(d - 1, Math.max(0, Math.floor((I.clientX - B.left - xt / 2) / v))), oe = Math.min(h - 1, Math.max(0, Math.floor((I.clientY - B.top - xt / 2) / w)));
    return { col: j, row: oe };
  }, G = (I) => {
    if (I.button !== 0) return;
    const B = U(I), j = I.shiftKey && a ? { col: a.c0, row: a.r0 } : B;
    c.current = j, l({ c0: j.col, r0: j.row, c1: B.col, r1: B.row }), I.currentTarget.setPointerCapture?.(I.pointerId);
  }, re = (I) => {
    if (!c.current || !I.buttons) return;
    const B = U(I);
    l({ c0: c.current.col, r0: c.current.row, c1: B.col, r1: B.row });
  }, R = () => {
    c.current = null;
  }, K = (I, B, j) => /* @__PURE__ */ k("div", { className: "flex h-7 min-w-0 flex-1 items-center justify-between rounded-control border border-line text-xs whitespace-nowrap text-ink-soft", children: [
    /* @__PURE__ */ f(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${I}`,
        disabled: B <= 1,
        onClick: () => F(j(B - 1)),
        className: "size-6 shrink-0 rounded-control text-muted hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40",
        children: /* @__PURE__ */ f(ee, { name: "minus", className: "mx-auto" })
      }
    ),
    /* @__PURE__ */ k("span", { className: "tabular-nums", children: [
      B,
      " ",
      I
    ] }),
    /* @__PURE__ */ f(
      "button",
      {
        type: "button",
        "aria-label": `More ${I}`,
        disabled: B >= ml,
        onClick: () => F(j(B + 1)),
        className: "size-6 shrink-0 rounded-control text-muted hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40",
        children: /* @__PURE__ */ f(ee, { name: "plus", className: "mx-auto" })
      }
    )
  ] });
  return /* @__PURE__ */ k("div", { className: "flex flex-col gap-2 p-2", role: "group", "aria-label": `${ve(e.name)}: ${S.length} compartments`, children: [
    /* @__PURE__ */ f("div", { className: "flex flex-col items-center", children: /* @__PURE__ */ f(
      "div",
      {
        ref: u,
        "data-testid": "layout-plan",
        onPointerDown: G,
        onPointerMove: re,
        onPointerUp: R,
        onPointerCancel: R,
        onKeyDown: (I) => {
          I.key === "Escape" && l(null);
        },
        className: "relative touch-none rounded-[6px] border-[1.5px] border-transparent select-none",
        style: { width: y + 3, height: b + 3 },
        children: S.map((I) => {
          const B = I.cols * v - xt, j = I.rows * w - xt, oe = M(I.name), Me = oe && B >= oe.length * 6 + 8 && j >= 18;
          return /* @__PURE__ */ f(
            "button",
            {
              type: "button",
              "aria-pressed": T(I.name),
              "aria-label": oe ? `Compartment ${oe} mm` : `Compartment ${I.cols} by ${I.rows} ${I.cols * I.rows === 1 ? "cell" : "cells"}`,
              onKeyDown: (we) => {
                if (we.key !== "Enter" && we.key !== " ") return;
                we.preventDefault();
                const Ge = { c0: I.col, r0: I.row, c1: I.col + I.cols - 1, r1: I.row + I.rows - 1 };
                l(we.shiftKey && a ? { c0: Math.min(a.c0, Ge.c0), r0: Math.min(a.r0, Ge.r0), c1: Math.max(a.c1, Ge.c1), r1: Math.max(a.r1, Ge.r1) } : Ge);
              },
              className: W(
                "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                T(I.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
              ),
              style: {
                left: xt / 2 + I.col * v + xt / 2,
                top: xt / 2 + I.row * w + xt / 2,
                width: B,
                height: j
              },
              children: Me ? oe : null
            },
            I.name
          );
        })
      }
    ) }),
    /* @__PURE__ */ k("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          disabled: !N,
          onClick: () => A && F(j3(o, A)),
          className: W(
            "h-7 flex-1 rounded-control text-xs font-medium transition-colors",
            N ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: N ? `Join ${E.length}` : "Join"
        }
      ),
      /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          disabled: !P,
          onClick: () => P && F(W3(o, P.name)),
          className: W(
            "h-7 flex-1 rounded-control text-xs transition-colors",
            P ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ k("div", { className: "flex gap-1.5", children: [
      K("across", d, (I) => _3(o, I)),
      K("deep", h, (I) => U3(o, I))
    ] }),
    s && !A ? /* @__PURE__ */ f("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to join them." }) : null
  ] });
}
const qp = Js(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = O(null);
  return Pd(l, () => c.current), Sp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Id(
    /* @__PURE__ */ f(
      "div",
      {
        ref: c,
        style: { width: n },
        className: W("fixed overflow-y-auto", s),
        ...a,
        children: o
      }
    ),
    document.body
  );
}), Kp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Yp = "nurb.exportFormat";
function q3() {
  try {
    const e = localStorage.getItem(Yp);
    if (Kp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function c6({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = $(q3), [c, u] = $(!1), [d, h] = $(null), [m, p] = $(null), g = O(null), y = O(null), b = O(null), v = O(null), w = O(0);
  Pd(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const S = O({ partId: t, revision: r, runId: s });
  z(() => {
    const P = S.current;
    P.partId === t && Object.is(P.revision, r) && Object.is(P.runId, s) || (S.current = { partId: t, revision: r, runId: s }, w.current += 1, h(null), p(null));
  }, [t, r, s]), z(() => {
    if (!c) return;
    const P = (M) => {
      const F = M.target;
      g.current?.contains(F) || v.current?.contains(F) || u(!1);
    }, T = (M) => {
      if (M.key === "Escape") {
        u(!1), y.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const F = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (F.length === 0) return;
      M.preventDefault();
      const U = M.key === "ArrowDown" ? 1 : -1, G = F.indexOf(document.activeElement), re = G === -1 ? U === 1 ? 0 : F.length - 1 : (G + U + F.length) % F.length;
      F[re].focus();
    };
    return document.addEventListener("pointerdown", P), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", P), document.removeEventListener("keydown", T);
    };
  }, [c]);
  const A = async (P, T) => {
    const M = ++w.current;
    h(P), p(null);
    try {
      await T(), M === w.current && u(!1);
    } catch (F) {
      if (M !== w.current) return;
      p(F instanceof Error ? F.message : "The download did not finish."), u(!0);
    } finally {
      M === w.current && h(null);
    }
  }, E = (P) => A(P, () => n(P)), N = (P) => {
    l(P);
    try {
      localStorage.setItem(Yp, P);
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
            o ? null : /* @__PURE__ */ f(ee, { name: "download" }),
            d ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ f(
        "button",
        {
          ref: y,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => u((P) => !P),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ f(ee, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ k(
      qp,
      {
        ref: v,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ f("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ f("span", { className: "text-caption text-muted", children: Ga(r) }) : null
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
                Kp.map((P) => {
                  const T = d === P.format, M = !o && a === P.format;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": M || void 0,
                      onClick: () => N(P.format),
                      className: W(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ k("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ f("span", { className: "text-label text-ink", children: P.format.toUpperCase() }),
                          M ? /* @__PURE__ */ f(ee, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          T ? /* @__PURE__ */ k("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
function u6({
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
  const c = O(null);
  return z(() => {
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
    qp,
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
              className: W(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ f("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ f(ee, { name: "check" }) : null }),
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
              /* @__PURE__ */ f("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ f(ee, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Xp({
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
const fd = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", En = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", fr = "text-caption text-muted";
function d6({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = $("catalog"), [c, u] = $(""), [d, h] = $(null), [m, p] = $(""), [g, y] = $("256"), [b, v] = $("256"), [w, S] = $("256"), [A, E] = $(""), [N, P] = $(""), [T, M] = $(null);
  z(() => {
    const R = (K) => {
      K.key === "Escape" && o();
    };
    return window.addEventListener("keydown", R), () => window.removeEventListener("keydown", R);
  }, [o]);
  const F = Ue(() => {
    const R = c.trim().toLowerCase(), K = R ? e.filter(
      (j) => j.label.toLowerCase().includes(R) || j.brand.toLowerCase().includes(R) || fd(j.bed).toLowerCase().includes(R)
    ) : e, I = [], B = /* @__PURE__ */ new Map();
    for (const j of K)
      B.has(j.brand) || (B.set(j.brand, []), I.push(j.brand)), B.get(j.brand).push(j);
    return I.map((j) => ({ brand: j, rows: B.get(j) }));
  }, [e, c]), U = (R) => {
    R && !m.trim() && p(R.trim()), M(null), l("custom");
  }, G = () => {
    if (!s) return;
    const R = m.trim();
    if (!R) {
      M("Give this printer a name.");
      return;
    }
    const K = [Number(g), Number(b), Number(w)];
    if (K.some((I) => !Number.isFinite(I) || I < 10 || I > 2e3)) {
      M("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    M(null), s({
      label: R,
      bed: [K[0], K[1], K[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, re = T || i;
  return /* @__PURE__ */ f(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (R) => R.target === R.currentTarget && o(),
      children: /* @__PURE__ */ k(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ f(
              Xp,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ f(fo, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ k("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ k("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ f("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ f(
                  Fs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (R) => {
                      M(null), l(R);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ k("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ f("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ f(ee, { name: "search" }) }),
                /* @__PURE__ */ f(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (R) => u(R.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ k(X, { children: [
              /* @__PURE__ */ f("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: F.length === 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ f("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ k(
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
              ] }) : F.map((R) => /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ f("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: R.brand }),
                R.rows.map((K) => {
                  const I = d === K.name;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": I,
                      onClick: () => h(K.name),
                      className: W(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        I ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ f("span", { className: "flex size-3 shrink-0 items-center justify-center", children: I ? /* @__PURE__ */ f(ee, { name: "check" }) : null }),
                        /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: K.label }),
                        /* @__PURE__ */ f("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: fd(K.bed) })
                      ]
                    },
                    K.name
                  );
                })
              ] }, R.brand)) }),
              re ? /* @__PURE__ */ f("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: re }) : null,
              /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ k("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ f(
                    "button",
                    {
                      type: "button",
                      onClick: () => U(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ f("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ f(ke, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ f(
                  ke,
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
                onSubmit: (R) => {
                  R.preventDefault(), G();
                },
                children: [
                  /* @__PURE__ */ k("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: fr, children: "Printer name" }),
                      /* @__PURE__ */ f(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: En,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (R) => p(R.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: fr, children: "Build volume (mm)" }),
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
                              onChange: (R) => y(R.target.value)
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
                              onChange: (R) => v(R.target.value)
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
                              onChange: (R) => S(R.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: fr, children: "Preferred slicer" }),
                      /* @__PURE__ */ k(
                        "select",
                        {
                          name: "slicer-app",
                          className: En,
                          value: N,
                          onChange: (R) => P(R.target.value),
                          children: [
                            /* @__PURE__ */ f("option", { value: "", children: "Automatic" }),
                            t.map((R) => /* @__PURE__ */ f("option", { value: R.name, children: R.label }, R.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: fr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ f(
                        "input",
                        {
                          name: "slicer-profile",
                          className: En,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: (R) => E(R.target.value)
                        }
                      ),
                      /* @__PURE__ */ f("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  re ? /* @__PURE__ */ f("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: re }) : null,
                  /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ f(ke, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ f(ke, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const K3 = [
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
function Qp(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const Y3 = K3.map(([e, t]) => ({ name: e, at: Qp(t) }));
function f6(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Qp(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return Y3.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const X3 = "" + new URL("nurb-lockup.svg", import.meta.url).href, Q3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Z3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, J3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, e4 = "" + new URL("favicon.svg", import.meta.url).href, t4 = "" + new URL("auth-plane.svg", import.meta.url).href, n4 = "" + new URL("ghost-bracket.svg", import.meta.url).href, i4 = "" + new URL("404-squiggle.svg", import.meta.url).href, xl = { lockup: X3, mark: Q3, markOutline: Z3, markSmall: J3, favicon: e4, authPlane: t4, ghostBracket: n4, squiggle: i4 }, yl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), fi = 240, hr = 148;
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
  ], u = c.map((M) => M[0]), d = c.map((M) => M[1]), h = Math.min(...u), m = Math.max(...u), p = Math.min(...d), g = Math.max(...d), y = Math.min((fi - 60) / (m - h), (hr - 40) / (g - p)), b = fi / 2 - (h + m) / 2 * y, v = hr / 2 - (p + g) / 2 * y, w = (M) => `${(c[M][0] * y + b).toFixed(1)},${(c[M][1] * y + v).toFixed(1)}`, S = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, A = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, E = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, N = fi / 2, P = Math.max(...c.map((M) => M[1])) * y + v + 6, T = (m - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ f("svg", { viewBox: `0 0 ${fi} ${hr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ k("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ f("polygon", { points: S }),
    /* @__PURE__ */ f("polygon", { points: A }),
    /* @__PURE__ */ f("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ k("svg", { viewBox: `0 0 ${fi} ${hr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ f("ellipse", { cx: N, cy: P, rx: T, ry: T * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ k("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ f("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ f("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ f("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Jp = le.out, em = 2.5, pr = 20, r4 = 10;
function o4({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = $(0), [s, o] = $("idle"), a = O("idle"), l = O(!1), c = O(0), u = O(0), d = O(0), h = O(null), m = O(e);
  m.current = e;
  const p = be((w) => {
    a.current = w, o(w);
  }, []), g = be(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), y = be(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = w ?? null, l.current = !0, p("holding"), Gn("press"), d.current)) return;
      u.current = performance.now();
      const S = (A) => {
        const E = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? E : -E * em, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(pr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(pr, Math.floor(c.current / t * pr));
        r((P) => P === N ? P : N), d.current = requestAnimationFrame(S);
      };
      d.current = requestAnimationFrame(S);
    },
    [n, t, p]
  ), b = be(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return z(() => {
    const w = () => b(), S = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", w), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", w), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (w) => {
      w.pointerType === "mouse" && w.button !== 0 || (w.currentTarget.setPointerCapture?.(w.pointerId), y({ x: w.clientX, y: w.clientY }));
    },
    onPointerMove: (w) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(w.clientX - S.x, w.clientY - S.y) > r4 && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (w) => {
      if (w.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (w.preventDefault(), g());
        return;
      }
      w.repeat || (w.key === " " || w.key === "Enter") && (w.preventDefault(), y());
    },
    onKeyUp: (w) => {
      (w.key === " " || w.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (w) => w.preventDefault(),
    onContextMenu: (w) => w.preventDefault()
  }, phase: s, progress: i / pr, reset: g };
}
function s4({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = o4({ onConfirm: i, holdMs: n, disabled: s }), u = ge(), d = st(), h = l === "committed", m = Math.round(n / 100) / 10, p = Wr(0), g = Tr(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return z(() => {
    if (!h) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [h, c]), z(() => {
    if (u) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const v = Un(p, 1, { duration: Z.tick, ease: "linear" });
      return () => v.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const v = Un(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => v.stop();
    }
    const b = Un(p, 0, { duration: n * y / em / 1e3, ease: Jp });
    return () => b.stop();
  }, [l, n, u, p]), /* @__PURE__ */ k(
    ke,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ f(hd, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ f(
          Y.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ f(hd, { committed: h, label: e, confirmLabel: t })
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
function hd({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: Jp };
  return /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ f(
      Y.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ k(
      Y.span,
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
const a4 = le.out;
function h6({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = O(null), a = O(null);
  return z(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ k(
    Y.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: a4 },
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
          /* @__PURE__ */ f(ke, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ f(s4, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ f(ke, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const l4 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', c4 = l4.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function p6({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ f(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: c4 }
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
const u4 = le.out, d4 = { duration: 0 }, f4 = typeof window > "u" ? z : Xe;
function h4({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = O(null), [r, s] = $({ status: "loading", instant: !1 }), o = O(t);
  o.current = t;
  const a = O(n);
  return a.current = n, f4(() => {
    const l = i.current, c = (p, g) => s((y) => y.status === p && y.instant === g ? y : { status: p, instant: g });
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
function p4({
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
  const d = ge() === !0, { ref: h, status: m, instant: p } = h4({ src: e, onReady: l, onError: c }), g = m === "ready", y = d || p, b = y ? d4 : { duration: Z.arrive, ease: u4 };
  return /* @__PURE__ */ k(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: W("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ f(
          Y.img,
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
            transition: b
          }
        ),
        m === "error" ? /* @__PURE__ */ f("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ f(ee, { name: "image" }) }) : null
      ]
    }
  );
}
const pd = 3e4;
function m4(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = $(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + pd - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < pd : !1;
}
function m6({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Vh(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Rh(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = m4(c, e.buildingSince), h = Tp(), m = $d(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                p4,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ f(Zp, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ f("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ f(
          al,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ f(g4, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ f("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ f("span", { className: "text-warn", children: /* @__PURE__ */ f(ee, { name: "warning" }) }) : c ? /* @__PURE__ */ f(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ f("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ f(ee, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ f("span", { className: "text-pass", children: /* @__PURE__ */ f(ee, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ f("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ k("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          u ? /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ f("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ f("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : Ga(e.revision)) })
        ] })
      ]
    }
  );
}
function g4({ name: e, onDone: t }) {
  const [n, i] = $(e), r = O(!1), s = (o) => {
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
function g6({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Tp(), r = $d(), s = Rh(e.builtAt), o = e.pictures.slice(0, 4);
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
          className: W(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ f("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ f(ee, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ f(Zp, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ f("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ f(
        al,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ f("span", { className: "text-muted", children: /* @__PURE__ */ f(ee, { name: "folder" }) }),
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
function x6({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ k("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ f("span", { "aria-hidden": "true", style: yl(xl.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ f("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ f("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ f("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ f(ke, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ f(ke, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function y6({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ k("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ f("span", { "aria-hidden": "true", style: yl(xl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ f("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ f("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const x4 = 300, tm = "nurb.odd-drawer", md = 40, nm = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function y4() {
  try {
    return localStorage.getItem(tm) !== nm();
  } catch {
    return !1;
  }
}
function b6({ query: e, onAsk: t }) {
  const [n, i] = $(null), [r] = $(y4), s = n !== null;
  z(() => {
    const l = setTimeout(() => i(e.trim()), x4);
    return () => clearTimeout(l);
  }, [e]), z(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(tm, nm());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > md ? `${o.slice(0, md).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ f(b4, {}) : null,
    /* @__PURE__ */ k("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ f("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ f("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ f(ke, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ k("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const _t = "#2B3748", im = "#CBD3DE", mr = "#8E6D3C", gd = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function gr({ shaft: e, head: [t, n], slot: i, color: r = im }) {
  return /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f("path", { d: e, stroke: _t, strokeWidth: "4.8" }),
    /* @__PURE__ */ f("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ f("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: _t }),
    i ? /* @__PURE__ */ f("path", { d: i, stroke: _t, strokeWidth: "0.9" }) : null
  ] });
}
function b4() {
  return /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ f("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ f("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: mr }),
      /* @__PURE__ */ f("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ f("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ f("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ f("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ f(gr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ f(gr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ f("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: _t, strokeWidth: "4.8" }),
    /* @__PURE__ */ f("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ f("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: im, stroke: _t }),
    /* @__PURE__ */ f("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: mr, stroke: _t }),
    /* @__PURE__ */ f("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: _t }),
    /* @__PURE__ */ f("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: mr, stroke: _t }),
    /* @__PURE__ */ f("path", { d: gd, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ f("path", { d: gd, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ f("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ f("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: mr, stroke: "#6E5216" }),
    /* @__PURE__ */ f(gr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ f("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ f(gr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function w6({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: W("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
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
function w4({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ f(
    "div",
    {
      onContextMenu: n,
      className: W("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function v6({ children: e, className: t }) {
  return /* @__PURE__ */ f(w4, { className: W("items-center justify-center", t), children: e });
}
const xd = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, rm = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function om(e, t) {
  return rm.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const k6 = (e, t) => rm.has(e.kind) && om(e, t), v4 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function M6({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ f("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !om(s, t);
      return /* @__PURE__ */ k("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? v4(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ f("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ f(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${xd.oring}` } : { backgroundColor: xd[s.kind] ?? "#5A5E66" }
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
function S6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function T6({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ k(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ k(X, { children: [
          /* @__PURE__ */ f("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function A6() {
  return /* @__PURE__ */ f("div", { className: "h-full w-px bg-line" });
}
function k4({ children: e, className: t }) {
  return /* @__PURE__ */ f("div", { className: W("flex h-full items-center px-4", t), children: e });
}
function C6({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ f(k4, { className: n, children: /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ f("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function N6({ children: e, className: t }) {
  return /* @__PURE__ */ f("div", { className: W("flex h-full items-center gap-1 px-3", t), children: e });
}
const M4 = yn(null);
function P6({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ce(M4);
  return /* @__PURE__ */ k("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ f("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ f(
      Xp,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ k("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ f(fo, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ f("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ f("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const S4 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function E6({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ k("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ f("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ k("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ k("div", { className: "min-h-0 overflow-y-auto", style: S4, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ f("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function D6({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ f("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ f("span", { className: "text-label text-ink", children: e })
  ] });
}
const yd = le.out;
function L6({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ f(He, { children: e ? /* @__PURE__ */ f(T4, { expected: t ?? null, label: n }, "building") : null });
}
function T4({ expected: e, label: t }) {
  const n = ge(), [i] = $(() => performance.now()), [r, s] = $(0), [o, a] = $(!1);
  return z(() => {
    const l = setInterval(() => s((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ k(
    Y.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Z.settle, ease: yd, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: Z.settle, ease: yd },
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
        /* @__PURE__ */ f("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Zn(r) }),
        e ? /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ f(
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
const A4 = le.out, C4 = le.inOut, Wt = 31, Pr = 226, Xs = Pr - Wt, N4 = 700, P4 = 7;
function E4(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Xs / e * i >= P4) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: Wt - 1 + (r + 1) * n * Xs / e, long: (r + 1) % 5 === 0 }));
}
function D4({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = ge() === !0, o = st(), a = Wr(Wt), l = Wr(0), c = O(r);
  c.current = r;
  const [u, d] = $(t), h = Wt + Xs * Math.min(1, Math.max(0, e / t)), m = O({ to: h, total: t });
  m.current = { to: h, total: t };
  const p = O(Wt), g = O(void 0);
  z(() => {
    if (i) return;
    const w = (S) => {
      clearTimeout(g.current), g.current = void 0, p.current = m.current.to, d(m.current.total), s ? a.jump(p.current) : Un(a, p.current, S ? { duration: Z.arrive, ease: C4 } : { duration: Z.settle, ease: A4 });
    };
    h >= p.current ? w(!1) : g.current ??= setTimeout(() => w(!0), N4);
  }, [h, t, i, s]), z(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), z(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = Wt, s) return c.current?.();
    let w;
    const S = Un(a, Wt, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = Un(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      S.stop(), w?.stop();
    };
  }, [i, s]);
  const y = Tr(a, (w) => Math.min(w + 4, Pr)), b = Tr(a, (w) => Math.max(0, w - 24)), v = Tr(a, (w) => w > Wt + 0.5 ? 1 : 0);
  return /* @__PURE__ */ f("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ k("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ f(Y.line, { x1: y, x2: Pr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ f("path", { d: `M${Pr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ f("clipPath", { id: o, children: /* @__PURE__ */ f(Y.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ k(Y.g, { style: { opacity: v }, children: [
      /* @__PURE__ */ f(Y.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ f("path", { clipPath: `url(#${o})`, d: E4(u).map(({ at: w, long: S }) => `M${w.toFixed(1)} 17.5v${S ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ k(Y.g, { style: { x: a }, children: [
      /* @__PURE__ */ f("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ f("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ k(Y.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ f("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ f("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ f("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const L4 = 12, R4 = 700;
function R6({ open: e = !0, ...t }) {
  return /* @__PURE__ */ f(He, { children: e ? /* @__PURE__ */ f(V4, { ...t }, "waiting") : null });
}
function V4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Wa(), [a] = $(() => performance.now()), [l, c] = $(0);
  z(() => {
    const v = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(v);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, h] = $(null), [m, p] = $(!1);
  z(() => {
    if (u)
      return h({ done: n, total: i }), p(!1);
    const v = setTimeout(() => p(!0), R4);
    return () => clearTimeout(v);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = O(!1), b = () => {
    if (!s) return o();
    y.current = !0, h(null);
  };
  return z(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ k("div", { "aria-hidden": s ? void 0 : !0, className: W("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ f("span", { "aria-hidden": "true", style: yl(xl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ f("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ f("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ k("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ k("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ f(D4, { ...g, label: e, over: !s || m && !u, onGone: b }),
          /* @__PURE__ */ f("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ k(Y.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Z.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ f("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ f("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Zn(l) })
        ] })
      ] }),
      /* @__PURE__ */ f("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= L4 ? r : null })
    ] })
  ] });
}
const sm = le.out, I4 = 3e3;
function V6({ on: e }) {
  const t = ge();
  return /* @__PURE__ */ f(He, { children: e ? /* @__PURE__ */ f(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Z.settle, ease: sm },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function I6({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = ge(), a = O(e), [l, c] = $(!1), [u, d] = $(!1), h = u || r;
  z(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), I4);
    return () => clearTimeout(y);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Z.settle, ease: sm }
  };
  return /* @__PURE__ */ f("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ f(He, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ f(
    Y.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ k(X, { children: [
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
        t ? /* @__PURE__ */ k(X, { children: [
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
      ] }) : /* @__PURE__ */ k(X, { children: [
        /* @__PURE__ */ f("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ f("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ f("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    m
  ) : null }) });
}
const F4 = le.out;
function F6({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = ge() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ k(
    Y.div,
    {
      ...o,
      transition: { duration: s ? 0 : Z.settle, ease: F4 },
      className: W("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ f(ke, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ f(ke, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const O4 = le.out, B4 = { duration: Z.settle, ease: O4 }, $4 = { duration: 0 };
function z4({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = $("idle"), r = O("idle"), s = O(0), o = O(null), a = O(!0), l = O(e);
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
  return z(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
function j4({ still: e }) {
  return /* @__PURE__ */ k(
    Y.svg,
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
        /* @__PURE__ */ f("path", { d: e }),
        t ? /* @__PURE__ */ f("path", { d: t }) : null
      ]
    }
  );
}
function O6({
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
  const c = ge(), { status: u, run: d, pending: h } = z4({ action: r, resetAfter: s }), m = c ? $4 : B4, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ f(j4, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ f(bd, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ f(bd, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((y) => y.key === u) ?? p[0];
  return /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f(
      ke,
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
        children: /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ k(
          Y.span,
          {
            initial: !1,
            animate: y.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const wd = le.out;
function W4(e, t = 900) {
  const [n, i] = $({ direction: null, from: e, changeId: 0, flashing: !1 }), r = O(e), s = O(null);
  return z(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), z(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function B6({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = W4(e, i), l = ge(), c = t ? t(e) : String(e), [u, d] = $(c);
  z(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : Z.settle, ease: wd }, m = { duration: l ? 0 : Z.tick * 2, ease: wd };
  return /* @__PURE__ */ k(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: W(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ f(
          Y.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: h,
            className: W(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ f(He, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ f(
          Y.span,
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
        /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ f(He, { initial: !1, children: o && s ? /* @__PURE__ */ f(
          Y.svg,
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
const _4 = le.out, vd = [100, 93, 97, 88, 95, 91];
function U4(e, t) {
  return t > 1 && e === t - 1 ? 62 : vd[(e * 7 + 3) % vd.length];
}
function H4({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = $(!1), s = O(0);
  return z(() => {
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
function $6({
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
  const { showSkeleton: c } = H4({ loading: e, delay: s, minVisible: o }), u = ge(), d = O(null), h = O(null), [m, p] = $(!1), g = r ?? n * i, y = { duration: u ? 0 : Z.settle, ease: _4 };
  return z(() => {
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
      className: W("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ f(
          Y.div,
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
        /* @__PURE__ */ f(He, { initial: !1, children: c ? /* @__PURE__ */ f(
          Y.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (b, v) => /* @__PURE__ */ f("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ f("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${U4(v, n)}%` } }) }, v))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ f("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const kd = le.out, Md = 0.35, G4 = 2200;
function z6({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = ge(), l = st(), [c, u] = $(0), d = e === null;
  z(() => {
    if (!d || a) return;
    const w = performance.now();
    let S = requestAnimationFrame(function A() {
      const E = Md * (1 - Math.exp(-(performance.now() - w) / G4));
      u((N) => Math.max(N, E)), Md - E > 2e-3 && (S = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(S);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), y = !d && p >= 1, b = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, v = { duration: a ? 0 : Z.settle, ease: kd };
  return /* @__PURE__ */ k("div", { className: W("w-full", o), children: [
    /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ f("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ k("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ f(
          Y.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: v,
            children: r
          }
        ),
        /* @__PURE__ */ k(
          Y.span,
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
        children: n ? /* @__PURE__ */ f("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (w, S) => /* @__PURE__ */ f(
          Y.span,
          {
            "data-lit": S < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Z.tick, ease: kd }
          },
          S
        )) }) : /* @__PURE__ */ f(
          Y.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: v
          }
        )
      }
    ),
    /* @__PURE__ */ f("span", { "aria-live": "polite", className: "sr-only", children: y ? s : d ? r : "" })
  ] });
}
const es = le.out, Sd = { duration: 0 }, Td = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function q4({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = $(t), o = e ?? r, a = O(n);
  a.current = n;
  const l = O(i);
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
function j6({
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
  const h = ge() === !0, m = st(), p = `${m}-body`, g = `${m}-title`, { state: y, open: b, dismissed: v, toggle: w, fold: S, dismiss: A } = q4({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), N = { duration: h ? 0 : Z.settle, ease: es };
  return /* @__PURE__ */ k(X, { children: [
    /* @__PURE__ */ f(
      Y.div,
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
            className: W("rounded-[12px] border", Td[r].surface, d),
            children: [
              /* @__PURE__ */ k("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ f("span", { "aria-hidden": "true", className: W("flex shrink-0", Td[r].mark), children: /* @__PURE__ */ f(ee, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ k(
                  "button",
                  {
                    type: "button",
                    onClick: w,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !b || (P.stopPropagation(), S());
                    },
                    "aria-expanded": b,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ f("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ f(
                        Y.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? Sd : { duration: Z.tick, ease: es },
                          children: /* @__PURE__ */ f(ee, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ f("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ f(fo, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              E ? /* @__PURE__ */ f(
                Y.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? Sd : { height: N, opacity: { duration: Z.tick, ease: es, delay: b ? 0.05 : 0 } },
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
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: y === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const K4 = le.out, am = { duration: 0 }, Y4 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function W6({ linger: e = 2e3 } = {}) {
  const [t, n] = $(null), i = O(0), r = O(null), s = be(() => {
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
  return z(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function _6({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ge() === !0, s = X4(e, r ? 0 : Z.settle * 1e3), o = !e && s !== null, [a, l] = $(""), c = O(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ k("div", { role: "region", "aria-label": n, className: W("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ k(
      Y.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? am : { duration: Z.settle, ease: K4 },
        style: { transformOrigin: "50% 0%" },
        className: W(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ f(Q4, { tone: u, reduced: r }),
          /* @__PURE__ */ k("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ f("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ f(
              "span",
              {
                className: W(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ f(fo, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function X4(e, t) {
  const [n, i] = $(e);
  return e && e !== n && i(e), z(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function Q4({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ f("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ f(ee, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ f("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ f(ee, { name: "warning" }) }) : /* @__PURE__ */ f(
    Y.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? am : Y4,
      children: /* @__PURE__ */ f(ee, { name: "loader" })
    }
  );
}
const Z4 = le.out, Ad = { duration: 0 }, J4 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function U6({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = J4,
  className: r
}) {
  const s = ge() === !0, [o, a] = $(0);
  z(() => {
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
      className: W(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ f(He, { initial: !1, children: e > 0 ? /* @__PURE__ */ k(
          Y.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Ad } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Ad : { duration: Z.settle, ease: Z4 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ f("span", { "aria-hidden": "true", className: W("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ f(ee, { name: "arrow-up" }) }),
              /* @__PURE__ */ f("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const lm = le.out, In = { duration: 0 };
function eM({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function tM({ reduced: e }) {
  return /* @__PURE__ */ f("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ f(
    Y.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Z.settle, ease: lm }
    }
  ) });
}
function nM() {
  return /* @__PURE__ */ f("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ f("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function iM({ reduced: e }) {
  return /* @__PURE__ */ k(
    Y.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? In : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ f("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ f("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const rM = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function H6({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = eM({ steps: e, current: t, failed: n }), l = ge() === !0, [c, u] = $("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => u(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : Z.settle, ease: lm };
  return /* @__PURE__ */ k("div", { className: W("w-full", r), children: [
    /* @__PURE__ */ f("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ k(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ f("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ f(He, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ f(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: In },
              transition: d,
              children: /* @__PURE__ */ f(tM, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ f(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: In },
              transition: d,
              children: /* @__PURE__ */ f(nM, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ f(
            Y.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: In },
              transition: d,
              children: /* @__PURE__ */ f(iM, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ f(
            Y.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: In },
              transition: In
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ f("span", { className: W("text-caption min-w-0 flex-1 truncate transition-colors", rM[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ f(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: W(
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
const oM = le.out, cm = /-?\d*\.?\d+/g, sM = "12", aM = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function lM(e) {
  const t = e.match(cm);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function cM(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(cm, sM);
    return { key: s, d: l, visible: !lM(l) };
  });
}
function G6({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = aM[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ue(() => cM(o, a), [o, a]), u = ge() ? { duration: 0 } : { duration: Z.settle, ease: oM };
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
        Y.path,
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
const um = le.out;
function uM({ value: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ f("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ f(He, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ f(
    Y.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: um },
      children: e
    },
    e
  ) }) });
}
function q6({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = $(0), s = O(!1), o = e.length;
  z(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Gn("scan"));
  }, [o]);
  const a = Ka(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ k("div", { className: W("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ k("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ f(uM, { value: u }),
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
    /* @__PURE__ */ f(Y.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: a.ref, children: /* @__PURE__ */ f(He, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ k(
      Y.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: um },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ f("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ f("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ f("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ f(ke, { variant: h.variant ?? "outline", onClick: () => d(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const dM = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function fM(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Cd(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(dM);
  if (!n) return t;
  for (const i of fM(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function hM(e, t) {
  const n = Cd(e), i = Cd(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function pM(e, t) {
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
function mM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Nd = 12;
function K6({ input: e, className: t }) {
  const [n, i] = $(null), [r, s] = $(!1), o = Ka(n !== null), a = mM(e), l = a?.before !== void 0 ? hM(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = pM(a.before ?? "", a.after), d = r ? u : u.slice(0, Nd);
  return /* @__PURE__ */ k("div", { className: W("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ f("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ f(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: W(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ f(Y.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((h, m) => /* @__PURE__ */ k(
        "span",
        {
          className: W(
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
      !r && u.length > Nd ? /* @__PURE__ */ f(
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
const dm = le.out;
function Y6({ active: e, label: t = "Drop the photo here" }) {
  const n = ge() === !0;
  return /* @__PURE__ */ f(He, { initial: !1, children: e ? /* @__PURE__ */ f(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: dm },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ f("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function X6({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = $(0), o = ge() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ f("span", { "aria-hidden": "true", className: W("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ f(He, { initial: !1, children: /* @__PURE__ */ f(
    Y.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Z.settle, ease: dm },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function Q6(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Lv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  d6 as AddPrinterDialog,
  q6 as ApprovalCard,
  BM as AssistantMarkdown,
  p4 as BlurUpImage,
  OM as BuildCard,
  ke as Button,
  P6 as ChatPanel,
  j6 as CollapsibleBanner,
  h6 as ConfirmDialog,
  X6 as CyclingPlaceholder,
  WM as DesignsCard,
  Y6 as DropHint,
  K6 as EditChips,
  y6 as EmptyProject,
  x6 as EmptyShelf,
  c6 as ExportMenu,
  o6 as FILAMENTS,
  qp as Floating,
  T6 as FloatingHeader,
  M4 as FoldChatContext,
  a6 as FontPicker,
  M6 as HardwareList,
  k4 as HeaderCell,
  A6 as HeaderDivider,
  N6 as HeaderIcons,
  C6 as HeaderStack,
  s4 as HoldToConfirm,
  ee as Icon,
  fo as IconButton,
  G6 as IconMorph,
  Zp as IsoBox,
  l6 as LayoutEditor,
  _6 as LiveActivity,
  O6 as LoadingButton,
  p6 as Lockup,
  zM as MeasurementCard,
  al as Menu,
  U6 as NewItemsPill,
  b6 as NothingMatches,
  r6 as NumberedRow,
  HM as PRINTER,
  Xp as PanelStrip,
  m6 as PartCard,
  E6 as PartRail,
  s6 as PartSize,
  u6 as PrinterMenu,
  z6 as ProgressBar,
  g6 as ProjectCard,
  Fs as SegmentedControl,
  UM as SizeCard,
  $6 as SkeletonSwap,
  $M as SpecCard,
  w6 as Stage,
  L6 as StageBuilding,
  w4 as StageColumn,
  v6 as StageEmpty,
  D6 as StageNotice,
  R6 as StageWaiting,
  I6 as StageWorking,
  N3 as Stepper,
  b3 as TEXT_MAX,
  H6 as TaskSteps,
  P3 as TextBox,
  Oh as ToolStepCard,
  tw as ToolStepGroup,
  F6 as UpdateCard,
  B6 as ValueFlash,
  XM as ViewerIsland,
  V6 as WorkingFrame,
  hl as adjustable,
  _M as askedSizes,
  fd as bedLine,
  xl as brand,
  pM as changedLines,
  Ov as changedSize,
  t6 as choiceRows,
  e6 as choicesOf,
  Lh as clock,
  f6 as colorName,
  Ki as compartments,
  v3 as countName,
  Gn as cue,
  JM as currentVariant,
  zp as decimals,
  hM as diffDefaults,
  Fv as dimensionSource,
  ZM as dirtyValues,
  Z as duration,
  le as ease,
  Zn as elapsedLabel,
  Vh as formatBbox,
  qa as inches,
  FM as initials,
  mo as isCount,
  mn as isDark,
  Cd as keywordDefaults,
  Lk as motionUnit,
  n6 as numberedRows,
  k6 as owned,
  i6 as paramWords,
  O3 as parseLayout,
  Q6 as photoDescription,
  v4 as plainRow,
  qM as plug,
  g3 as rangeFor,
  x3 as readSize,
  NM as readSoundPrefs,
  pg as readThemeChoice,
  Rh as relativeTime,
  Ga as rev,
  qi as saidIn,
  PM as setSoundEnabled,
  EM as setSoundVolume,
  DM as setThemeChoice,
  jM as settledDesigns,
  QM as sizeSaid,
  m3 as sliderRange,
  mM as sourceEdit,
  IM as stackLabel,
  LM as startTheme,
  KM as steer,
  YM as step,
  Qr as tidy,
  GM as toolUnits,
  S6 as totalHardware,
  fl as typedNumber,
  pl as unitOf,
  z4 as useAsyncAction,
  Ka as useAutoHeight,
  Sp as useBeside,
  h4 as useBlurUpImage,
  q4 as useCollapsibleBanner,
  Tp as useContextMenu,
  RM as useCopyToClipboard,
  o4 as useHoldToConfirm,
  $d as useIsDark,
  W6 as useLiveActivity,
  H4 as useSkeletonSwap,
  eM as useTaskSteps,
  W4 as useValueFlash,
  ve as words
};
