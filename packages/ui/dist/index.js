import * as Ur from "react";
import { useSyncExternalStore as Up, useState as I, useRef as F, useEffect as _, useCallback as Me, createContext as An, useLayoutEffect as Ge, useId as ut, useContext as Ve, useInsertionEffect as Ks, useMemo as Ee, Children as Hp, isValidElement as Gp, Fragment as Xs, createElement as qp, forwardRef as Ys, Component as Kp, useImperativeHandle as nd } from "react";
import { jsx as u, jsxs as b, Fragment as X } from "react/jsx-runtime";
import $ from "clsx";
import Xp from "react-markdown";
import { MathUtils as Kn, Mesh as Se, Ray as Yp, Matrix4 as Zn, Group as Pe, MeshStandardMaterial as id, MeshBasicMaterial as We, GreaterDepth as Qp, DoubleSide as Pn, IncrementWrapStencilOp as co, BackSide as Zp, AlwaysStencilFunc as Jp, DecrementWrapStencilOp as uo, FrontSide as em, LineBasicMaterial as Zt, PlaneGeometry as Hr, SphereGeometry as Ii, Vector3 as L, BufferGeometry as En, BufferAttribute as Dn, LineSegments as ki, EdgesGeometry as Qs, Box3 as Bt, Color as kn, Quaternion as Nr, Frustum as tm, SRGBColorSpace as nm, BoxGeometry as rd, Vector2 as vt, Triangle as od, Euler as Qo, RingGeometry as im, CylinderGeometry as rm, LatheGeometry as om, WebGLRenderTarget as sm, Scene as Zo, OrthographicCamera as am, ShaderMaterial as sd, DirectionalLight as lm, ShadowMaterial as cm, NeutralToneMapping as um, PCFShadowMap as dm, PMREMGenerator as fm, WebGLRenderer as hm, Plane as ad, ReplaceStencilOp as fo, NotEqualStencilFunc as pm, PerspectiveCamera as mm, Raycaster as gm, Box2 as xm, Sphere as ym } from "three";
import { LineMaterial as Jt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as kt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as Nn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as bm } from "three/addons/controls/OrbitControls.js";
import { createPortal as ld } from "react-dom";
import { GLTFLoader as dl } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as wm } from "three/addons/environments/RoomEnvironment.js";
const cd = {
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
function vm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(cd, e);
}
const Zs = 0.05, km = 0.05, Nm = 1e-3, Mm = 4;
function Sm(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Zs);
}
function Tm(e, t, n, i) {
  const r = n.attack + n.decay + Zs, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let f = 0; f < s; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function Cm(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Am(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Zs));
}
function Pm(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Nm) / Math.log(e.feedback)));
}
let ho = null;
function Em(e) {
  if (ho)
    return ho;
  const t = e.createGain();
  t.gain.value = Mm;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ho = t, t;
}
function fl(e, t, n) {
  const i = e.currentTime, r = Em(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Cm(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Sm(e, s, l, c) : Tm(e, s, l, c);
  }
  const a = (Am(t) + Pm(t.shimmer) + km) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Qi = null, Jo = !0, es = 1;
function ud(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Dm(e) {
  typeof e == "boolean" && (Jo = e);
}
function Rm(e) {
  es = ud(e, es);
}
function Lm() {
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
function Vm(e = "chime", t) {
  if (!Jo || !vm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = es * ud(t?.volume, 1);
  if (n === 0)
    return;
  const i = Lm();
  if (!i)
    return;
  const r = cd[e];
  if (i.state === "running")
    fl(i, r, n);
  else
    try {
      i.resume().then(() => {
        Jo && i.state === "running" && fl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Xn = "nurb-sound-enabled", Js = "nurb-sound-volume", hl = "nurb-completion-sound", ea = 0.6;
function gn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Mr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ta(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ea;
}
function JN() {
  const e = gn(hl);
  e !== null && (e === "off" && gn(Xn) === null && Mr(Xn, "off"), Mr(hl, null));
  const t = gn(Xn) !== "off", n = gn(Js), i = n === null ? ea : ta(Number(n));
  return na(t, i), { enabled: t, volume: i };
}
function e4(e) {
  Mr(Xn, e ? null : "off"), na(e, Im());
}
function t4(e) {
  const t = ta(e);
  Mr(Js, String(t)), na(gn(Xn) !== "off", t);
}
function Im() {
  const e = gn(Js);
  return e === null ? ea : ta(Number(e));
}
function na(e, t) {
  try {
    Dm(e), Rm(t);
  } catch {
  }
}
function Mn(e, t) {
  if (!(typeof window > "u") && gn(Xn) !== "off")
    try {
      Vm(e, t);
    } catch {
    }
}
const ts = "nurb-theme", dd = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Fm() {
  let e = null;
  try {
    e = localStorage.getItem(ts);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ns() {
  const e = Fm(), t = e === "dark" || e === "system" && !!dd?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function n4(e) {
  try {
    e === "system" ? localStorage.removeItem(ts) : localStorage.setItem(ts, e);
  } catch {
  }
  ns();
}
function i4() {
  ns(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), dd?.addEventListener("change", ns);
}
const Sn = () => document.documentElement.dataset.theme === "dark", Om = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, fd = () => Up(Om, Sn, () => !1), te = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, pe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function r4({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = I("idle"), s = F(null);
  _(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = Me(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Me(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!$m(l)) throw new Error("clipboard unavailable");
        Mn("success"), t?.(l), o("copied");
      } catch (c) {
        Mn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function $m(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const zm = {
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
      children: zm[e]
    }
  );
}
const ia = An({});
function Fi(e) {
  const t = F(null);
  return t.current === null && (t.current = e()), t.current;
}
const Bm = typeof window < "u", Ni = Bm ? Ge : _, Oi = /* @__PURE__ */ An(null);
function ra(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Tn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Mt = (e, t, n) => n > t ? t : n < e ? e : n;
function is(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Rn = () => {
}, ct = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Rn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(is(t, n));
}, ct = (e, t, n) => {
  if (!e)
    throw new Error(is(t, n));
});
const jt = {}, oa = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), sa = (e) => typeof e == "object" && e !== null, aa = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function hd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Nt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, $i = (...e) => e.reduce((t, n) => (i) => n(t(i))), Jn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Sr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ra(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Tn(this.subscriptions, t);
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
const tt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, at = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, pd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, pl = /* @__PURE__ */ new Set();
function Gr(e, t, n) {
  e || pl.has(t) || (console.warn(is(t, n)), pl.add(t));
}
const jm = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, md = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, _m = 1e-7, Wm = 12;
function Um(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = md(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > _m && ++a < Wm);
  return o;
}
// @__NO_SIDE_EFFECTS__
function zi(e, t, n, i) {
  if (e === t && n === i)
    return Nt;
  const r = (s) => Um(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : md(r(s), t, i);
}
const gd = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, la = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), xd = /* @__PURE__ */ zi(0.33, 1.53, 0.69, 0.99), ca = /* @__PURE__ */ la(xd), yd = /* @__PURE__ */ gd(ca), bd = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ca(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ua = (e) => 1 - Math.sin(Math.acos(e)), wd = /* @__PURE__ */ la(ua), vd = /* @__PURE__ */ gd(ua), Hm = /* @__PURE__ */ zi(0.42, 0, 1, 1), Gm = /* @__PURE__ */ zi(0, 0, 0.58, 1), kd = /* @__PURE__ */ zi(0.42, 0, 0.58, 1), Nd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Md(e, t) {
  return /* @__PURE__ */ Nd(e) ? e[jm(0, e.length, t)] : e;
}
const Sd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", ml = {
  linear: Nt,
  easeIn: Hm,
  easeInOut: kd,
  easeOut: Gm,
  circIn: ua,
  circInOut: vd,
  circOut: wd,
  backIn: ca,
  backInOut: yd,
  backOut: xd,
  anticipate: bd
}, qm = (e) => typeof e == "string", gl = (e) => {
  if (/* @__PURE__ */ Sd(e)) {
    ct(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ zi(t, n, i, r);
  } else if (qm(e))
    return ct(ml[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), ml[e];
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
function Km(e) {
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
const Xm = 40;
function Td(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Zi.reduce((N, M) => (N[M] = Km(s), N), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = o, g = () => {
    const N = jt.useManualTiming, M = N ? r.timestamp : performance.now();
    n = !1, N || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, Xm), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, w = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Zi.reduce((N, M) => {
    const T = o[M];
    return N[M] = (P, C = !1, S = !1) => (n || w(), T.schedule(P, C, S)), N;
  }, {}), cancel: (N) => {
    for (let M = 0; M < Zi.length; M++)
      o[Zi[M]].cancel(N);
  }, state: r, steps: o };
}
const { schedule: ce, cancel: _t, state: Re, steps: po } = /* @__PURE__ */ Td(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Nt, !0);
let hr;
function Ym() {
  hr = void 0;
}
const _e = {
  now: () => (hr === void 0 && _e.set(Re.isProcessing || jt.useManualTiming ? Re.timestamp : performance.now()), hr),
  set: (e) => {
    hr = e, queueMicrotask(Ym);
  }
}, Yn = (e) => Math.round(e * 1e5) / 1e5, Cd = (e) => (t) => typeof t == "string" && t.startsWith(e), Ad = /* @__PURE__ */ Cd("--"), Qm = /* @__PURE__ */ Cd("var(--"), da = (e) => Qm(e) ? Zm.test(e.split("/*")[0].trim()) : !1, Zm = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function xl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ni = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Mi = {
  ...ni,
  transform: (e) => Mt(0, 1, e)
}, Ji = {
  ...ni,
  default: 1
}, fa = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Jm(e) {
  return e == null;
}
const eg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ha = (e, t) => (n) => !!(typeof n == "string" && eg.test(n) && n.startsWith(e) || t && !Jm(n) && Object.prototype.hasOwnProperty.call(n, t)), Pd = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(fa);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, tg = (e) => Mt(0, 255, e), mo = {
  ...ni,
  transform: (e) => Math.round(tg(e))
}, xn = {
  test: /* @__PURE__ */ ha("rgb", "red"),
  parse: /* @__PURE__ */ Pd("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + mo.transform(e) + ", " + mo.transform(t) + ", " + mo.transform(n) + ", " + Yn(Mi.transform(i)) + ")"
};
function ng(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const rs = {
  test: /* @__PURE__ */ ha("#"),
  parse: ng,
  transform: xn.transform
}, Bi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Ot = /* @__PURE__ */ Bi("deg"), Rt = /* @__PURE__ */ Bi("%"), W = /* @__PURE__ */ Bi("px"), ig = /* @__PURE__ */ Bi("vh"), rg = /* @__PURE__ */ Bi("vw"), yl = {
  ...Rt,
  parse: (e) => Rt.parse(e) / 100,
  transform: (e) => Rt.transform(e * 100)
}, Wn = {
  test: /* @__PURE__ */ ha("hsl", "hue"),
  parse: /* @__PURE__ */ Pd("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Rt.transform(Yn(t)) + ", " + Rt.transform(Yn(n)) + ", " + Yn(Mi.transform(i)) + ")"
}, Le = {
  test: (e) => xn.test(e) || rs.test(e) || Wn.test(e),
  parse: (e) => xn.test(e) ? xn.parse(e) : Wn.test(e) ? Wn.parse(e) : rs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? xn.transform(e) : Wn.transform(e),
  getAnimatableNone: (e) => {
    const t = Le.parse(e);
    return t.alpha = 0, Le.transform(t);
  }
}, og = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Ed = /* @__PURE__ */ new RegExp(fa.source), Dd = /* @__PURE__ */ new RegExp(og.source, "i");
function sg(e) {
  return isNaN(e) && typeof e == "string" && (Ed.test(e) || Dd.test(e));
}
const Rd = "number", Ld = "color", ag = "var", lg = "var(", bl = "${}", cg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function ug(e) {
  const t = e.toString();
  return Ed.test(t) || Dd.test(t);
}
function Si(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(cg, (l) => (Le.test(l) ? (i.color.push(s), r.push(Ld), n.push(Le.parse(l))) : l.startsWith(lg) ? (i.var.push(s), r.push(ag), n.push(l)) : (i.number.push(s), r.push(Rd), n.push(parseFloat(l))), ++s, bl)).split(bl);
  return { values: n, split: a, indexes: i, types: r };
}
function dg(e) {
  return Si(e).values;
}
function Vd({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Rd ? r += Yn(i[s]) : o === Ld ? r += Le.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function fg(e) {
  return Vd(Si(e));
}
const hg = (e) => typeof e == "number" ? 0 : Le.test(e) ? Le.getAnimatableNone(e) : e, pg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : hg(e);
function mg(e) {
  const t = Si(e);
  return Vd(t)(t.values.map((i, r) => pg(i, t.split[r])));
}
const lt = {
  test: sg,
  parse: dg,
  createTransformer: fg,
  getAnimatableNone: mg
};
function go(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function gg({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = go(l, a, e + 1 / 3), s = go(l, a, e), o = go(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function Tr(e, t) {
  return (n) => n > 0 ? t : e;
}
const de = (e, t, n) => e + (t - e) * n, xo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, xg = [rs, xn, Wn], yg = (e) => xg.find((t) => t.test(e));
function wl(e) {
  const t = yg(e);
  if (!t)
    return Rn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Wn && (n = gg(n)), n;
}
const vl = (e, t) => {
  const n = wl(e), i = wl(t);
  if (!n || !i)
    return Tr(e, t);
  const r = { ...n };
  return (s) => (r.red = xo(n.red, i.red, s), r.green = xo(n.green, i.green, s), r.blue = xo(n.blue, i.blue, s), r.alpha = de(n.alpha, i.alpha, s), xn.transform(r));
}, os = /* @__PURE__ */ new Set(["none", "hidden"]);
function bg(e, t) {
  return os.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function wg(e, t) {
  return (n) => de(e, t, n);
}
function pa(e) {
  return typeof e == "number" ? wg : typeof e == "string" ? da(e) ? Tr : Le.test(e) ? vl : Ng : Array.isArray(e) ? Id : typeof e == "object" ? Le.test(e) ? vl : vg : Tr;
}
function Id(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => pa(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function vg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = pa(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function kg(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const Ng = (e, t) => {
  const n = lt.createTransformer(t), i = Si(e), r = Si(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? os.has(e) && !r.values.length || os.has(t) && !i.values.length ? bg(e, t) : $i(Id(kg(i, r), r.values), n) : (Rn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Tr(e, t));
}, kl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Mg(e, t) {
  const n = kl.exec(e);
  if (!n)
    return;
  const i = kl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Yn(de(s, o, a)) + r;
}
function ma(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return de(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Mg(e, t);
    if (r)
      return r;
  }
  return pa(e)(e, t);
}
const Sg = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ce.update(t, n),
    stop: () => _t(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Re.isProcessing ? Re.timestamp : _e.now()
  };
}, Fd = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ga = 2e4;
function xa(e, t = 50, n = ga, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Od(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(xa(i), ga);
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
function ss(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Tg = 12;
function Cg(e, t, n) {
  let i = n;
  for (let r = 1; r < Tg; r++)
    i = i - e(i) / t(i);
  return i;
}
const yo = 1e-3;
function Ag({ duration: e = we.duration, bounce: t = we.bounce, velocity: n = we.velocity, mass: i = we.mass }) {
  let r, s;
  Rn(e <= /* @__PURE__ */ tt(we.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Mt(we.minDamping, we.maxDamping, o), e = Mt(we.minDuration, we.maxDuration, /* @__PURE__ */ at(e)), o < 1 ? (r = (c) => {
    const d = c * o, f = d * e, h = d - n, m = ss(c, o), p = Math.exp(-f);
    return yo - h / m * p;
  }, s = (c) => {
    const f = c * o * e, h = f * n + n, m = o * o * c * c * e, p = Math.exp(-f), g = ss(c * c, o);
    return (-r(c) + yo > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -yo + d * f;
  }, s = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = Cg(r, s, a);
  if (e = /* @__PURE__ */ tt(e), isNaN(l))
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
const $d = ["duration", "bounce"], zd = ["stiffness", "damping", "mass"];
function Cr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Pg(e) {
  let t = {
    velocity: we.velocity,
    stiffness: we.stiffness,
    damping: we.damping,
    mass: we.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Cr(e, zd) && Cr(e, $d))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Mt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: we.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Ag({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: we.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ti(e = we.visualDuration, t = we.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Pg({
    ...n,
    velocity: -/* @__PURE__ */ at(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ at(Math.sqrt(o / l)), p = h * m, g = {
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
  let y, k, N;
  if (h < 1) {
    const C = ss(m, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    N = () => {
      S.A = (g.velocity + p * g.delta) / C, S.sinC = p * S.A + g.delta * C, S.cosC = p * g.delta - S.A * C;
    };
    const E = (v) => {
      v !== S.t && (S.t = v, S.env = Math.exp(-p * v), S.sin = Math.sin(C * v), S.cos = Math.cos(C * v));
    };
    y = (v) => (E(v), g.target - S.env * (S.A * S.sin + g.delta * S.cos)), k = (v) => (E(v), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    y = (S) => g.target - Math.exp(-m * S) * (g.delta + (g.velocity + m * g.delta) * S);
    const C = { C: 0 };
    N = () => {
      C.C = g.velocity + m * g.delta;
    }, k = (S) => Math.exp(-m * S) * (m * C.C * S - g.velocity);
  } else {
    const C = m * Math.sqrt(h * h - 1);
    y = (E) => {
      const v = Math.exp(-p * E), z = Math.min(C * E, 300);
      return g.target - v * ((g.velocity + p * g.delta) * Math.sinh(z) + C * g.delta * Math.cosh(z)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    N = () => {
      S.P = (g.velocity + p * g.delta) / C, S.sinh = p * S.P - g.delta * C, S.cosh = p * g.delta - S.P * C;
    }, k = (E) => {
      const v = Math.exp(-p * E), z = Math.min(C * E, 300);
      return v * (S.sinh * Math.sinh(z) + S.cosh * Math.cosh(z));
    };
  }
  N();
  const M = !Cr(n, zd) && Cr(n, $d), T = f && c || null, P = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = M ? 0 : -/* @__PURE__ */ at(S), n.restSpeed && n.restDelta || w(), P.calculatedDuration = T, s.done = !1, N();
    },
    velocity: (C) => /* @__PURE__ */ tt(k(C)),
    next: (C) => {
      const S = y(C);
      if (f)
        s.done = C >= c;
      else {
        const E = /* @__PURE__ */ tt(k(C));
        s.done = Math.abs(E) <= g.restSpeed && Math.abs(g.target - S) <= g.restDelta;
      }
      return s.value = s.done ? g.target : S, s;
    },
    toString: () => {
      const C = Math.min(xa(P), ga), S = Fd((E) => P.next(C * E).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
Ti.applyToOptions = (e) => {
  const t = Od(e, 100, Ti);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ tt(t.duration), e.type = "keyframes", e;
};
function as({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (C) => C < a || C > l, p = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const w = f + g, y = o === void 0 ? w : o(w);
  y !== w && (g = y - f);
  const k = (C) => -g * Math.exp(-C / i), N = (C) => {
    const S = k(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? y : y + S;
  };
  let M, T;
  const P = (C) => {
    m(h.value) && (M = C, T = Ti({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -k(C) / i * 1e3,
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
      return !T && M === void 0 && (S = !0, N(C), P(C)), M !== void 0 && C >= M ? T.next(C - M) : (!S && N(C), h);
    }
  };
}
function Eg(e, t, n) {
  const i = [], r = n || jt.mix || ma, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || Nt : t;
      a = $i(l, a);
    }
    i.push(a);
  }
  return i;
}
function Bd(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (ct(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Eg(t, i, r), l = a.length, c = (d) => {
    if (o && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Jn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Mt(e[0], e[s - 1], d)) : c;
}
function jd(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Jn(0, t, i);
    e.push(de(n, 1, r));
  }
}
function _d(e) {
  const t = [0];
  return jd(t, e.length - 1), t;
}
function Dg(e, t) {
  return e.map((n) => n * t);
}
function Rg(e, t) {
  return e.map(() => t || kd).splice(0, e.length - 1);
}
function Un({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Nd(i) ? i.map(gl) : gl(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (jt.mix || ma)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (s.value = d ? d(r(e > 0 ? Mt(0, 1, f / e) : 1)) : c, s.done = f >= e, s)
    };
  }
  const o = Dg(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : _d(t),
    e
  ), a = Bd(o, t, {
    ease: Array.isArray(r) ? r : Rg(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const Lg = 5;
function Vg(e, t, n) {
  const i = Math.max(t - Lg, 0);
  return /* @__PURE__ */ pd(n - e(i), t - i);
}
function Ig(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Vg((i) => e.next(i).value, t, e.next(t).value);
}
const Fg = (e) => e !== null;
function qr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(Fg), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const Og = {
  decay: as,
  inertia: as,
  tween: Un,
  keyframes: Un,
  spring: Ti
};
function Wd(e) {
  typeof e.type == "string" && (e.type = Og[e.type]);
}
function Ud(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: _e.now(),
    frameTimestamp: Re.timestamp,
    frameIsProcessing: Re.isProcessing
  };
}
function Hd(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Ud("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function $g(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Ud("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ya {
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
const zg = (e) => e / 100;
class Ar extends ya {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== _e.now() && this.tick(_e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Hd(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Wd(t);
    const { type: n = Un, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Un;
    process.env.NODE_ENV !== "production" && l !== Un && ct(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Un && typeof a[0] != "number" && (this.mixKeyframes = $i(zg, ma(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = xa(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: w } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const y = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), k = this.playbackSpeed >= 0 ? y < 0 : y > r;
    this.currentTime = Math.max(y, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let N = this.currentTime, M = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let E = Math.floor(S), v = S % 1;
      !v && S >= 1 && (v = 1), v === 1 && E--, E = Math.min(E, f + 1), E % 2 && (h === "reverse" ? (v = 1 - v, m && (v -= m / a)) : h === "mirror" && (M = o)), N = Mt(0, 1, v) * a;
    }
    let T;
    k ? (this.delayState.value = d[0], T = this.delayState) : T = M.next(N), s && !k && (T.value = s(T.value));
    let { done: P } = T;
    !k && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && p !== as && (T.value = qr(d, this.options, w, this.speed)), g && g(T.value), C && this.finish(), T;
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
    t = /* @__PURE__ */ tt(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Ig(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = Sg, startTime: n } = this.options;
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
const Bg = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function jg(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(fa) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = Bg.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const _g = /\b([a-z-]*)\(.*?\)/gu, ls = {
  ...lt,
  getAnimatableNone: (e) => {
    const t = e.match(_g);
    return t ? t.map(jg).join(" ") : e;
  }
}, cs = {
  ...lt,
  getAnimatableNone: (e) => {
    const t = lt.parse(e);
    return lt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Nl = {
  ...ni,
  transform: Math.round
}, us = {
  rotate: Ot,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Ot,
  rotateX: Ot,
  rotateY: Ot,
  rotateZ: Ot,
  scale: Ji,
  scaleX: Ji,
  scaleY: Ji,
  scaleZ: Ji,
  skew: Ot,
  skewX: Ot,
  skewY: Ot,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: Mi,
  originX: yl,
  originY: yl,
  originZ: W
}, Lt = {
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
  ...us,
  zIndex: Nl,
  // SVG
  fillOpacity: Mi,
  strokeOpacity: Mi,
  numOctaves: Nl
}, Wg = {
  ...Lt,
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
  filter: ls,
  WebkitFilter: ls,
  mask: cs,
  WebkitMask: cs
}, Gd = (e) => Wg[e], Ug = /* @__PURE__ */ new Set([ls, cs]);
function ba(e, t) {
  let n = Gd(e);
  return Ug.has(n) || (n = lt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Hg(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const yn = (e) => e * 180 / Math.PI, ds = (e) => {
  const t = yn(Math.atan2(e[1], e[0]));
  return fs(t);
}, Gg = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ds,
  rotateZ: ds,
  skewX: (e) => yn(Math.atan(e[1])),
  skewY: (e) => yn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, fs = (e) => (e = e % 360, e < 0 && (e += 360), e), Ml = ds, Sl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Tl = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), qg = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Sl,
  scaleY: Tl,
  scale: (e) => (Sl(e) + Tl(e)) / 2,
  rotateX: (e) => fs(yn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => fs(yn(Math.atan2(-e[2], e[0]))),
  rotateZ: Ml,
  rotate: Ml,
  skewX: (e) => yn(Math.atan(e[4])),
  skewY: (e) => yn(Math.atan(e[1])),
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
    i = qg, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Gg, r = a;
  }
  if (!r)
    return hs(t);
  const s = i[t], o = r[1].split(",").map(Kg);
  return typeof s == "function" ? s(o) : o[s];
}
const qd = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ps(n, t);
};
function Kg(e) {
  return parseFloat(e.trim());
}
const en = [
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
], Ht = /* @__PURE__ */ new Set([...en, "pathRotation"]), Cl = (e) => e === ni || e === W, Xg = /* @__PURE__ */ new Set(["x", "y", "z"]), Yg = en.filter((e) => !Xg.has(e));
function Qg(e) {
  const t = [];
  return Yg.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const Zg = /* @__PURE__ */ new Set(["bottom", "right"]);
function Al(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const bn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Al(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Al(e, r, "y", t, n, i),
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
bn.translateX = bn.x;
bn.translateY = bn.y;
const wn = /* @__PURE__ */ new Set();
let ms = !1, gs = !1, xs = !1;
function Kd() {
  if (gs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    wn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Zg.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = Qg(r);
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
  gs = !1, ms = !1, wn.forEach((e) => e.complete(xs)), wn.clear();
}
function Xd() {
  wn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (gs = !0);
  });
}
function Jg() {
  xs = !0, Xd(), Kd(), xs = !1;
}
function e0(e, t, n) {
  if (typeof e == "string") {
    if (oa(e) || aa(e))
      return parseFloat(e);
    if (!lt.test(e) && lt.test(n))
      return ba(t, n);
  }
  return e ?? void 0;
}
class wa {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (wn.add(this), ms || (ms = !0, ce.read(Xd), ce.resolveKeyframes(Kd))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = e0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    Hg(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), wn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (wn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const va = (e) => e.startsWith("--");
function Yd(e, t, n) {
  va(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const t0 = {};
function Qd(e, t) {
  const n = /* @__PURE__ */ hd(e);
  return () => t0[t] ?? n();
}
const n0 = /* @__PURE__ */ Qd(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Zd = /* @__PURE__ */ Qd(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), gi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Pl = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ gi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ gi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ gi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ gi([0.33, 1.53, 0.69, 0.99])
};
function Jd(e, t) {
  if (e)
    return typeof e == "function" ? Zd() ? Fd(e, t) : "ease-out" : /* @__PURE__ */ Sd(e) ? gi(e) : Array.isArray(e) ? e.map((n) => Jd(n, t) || Pl.easeOut) : Pl[e];
}
function i0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Jd(a, r);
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
function ka(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function r0({ type: e, ...t }) {
  return ka(e) && Zd() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class ef extends ya {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, ct(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = r0(t);
    this.animation = i0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const d = qr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Yd(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Hd(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ tt(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && n0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Nt) : r(this);
  }
}
const tf = {
  anticipate: bd,
  backInOut: yd,
  circInOut: vd
};
function o0(e) {
  return e in tf;
}
function s0(e) {
  typeof e.ease == "string" && o0(e.ease) && (e.ease = tf[e.ease]);
}
const bo = 10;
class a0 extends ef {
  constructor(t) {
    s0(t), Wd(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Ar({
      ...o,
      autoplay: !1
    }), l = Math.max(bo, _e.now() - this.startTime), c = Mt(0, bo, l - bo), d = a.sample(l).value, { name: f } = this.options;
    s && f && Yd(s, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const El = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(lt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function l0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function c0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = El(r, t), a = El(s, t);
  return !o || !a ? (o !== a && Rn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : l0(e) || (n === "spring" || ka(n)) && i;
}
function ys(e) {
  e.duration = 0, e.type = "keyframes";
}
const bs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), u0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function d0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && u0.test(e[t]))
      return !0;
  return !1;
}
const Dl = /* @__PURE__ */ new Set([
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
]), f0 = /* @__PURE__ */ hd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function h0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(bs.has(n) || Dl.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return f0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (bs.has(n) || Dl.has(n) && d0(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const p0 = 40;
class m0 extends ya {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = _e.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || wa;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, o, !d), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = _e.now();
    let f = !0;
    c0(t, s, o, a) || (f = !1, (jt.instantAnimations || !l) && d?.(qr(t, i, n)), t[0] = t[t.length - 1], ys(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > p0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && h0(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new a0(i);
      } catch {
        g = new Ar(i);
      }
    } else
      g = new Ar(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Jg()), this._animation;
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
class g0 {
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
    return Rl(this.animations, "duration");
  }
  get iterationDuration() {
    return Rl(this.animations, "iterationDuration");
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
function Rl(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class x0 extends g0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function nf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Ll = 30, y0 = (e) => !isNaN(parseFloat(e)), xi = {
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
      const r = _e.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = _e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = y0(this.current));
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
    return process.env.NODE_ENV !== "production" && Gr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Sr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Sr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    const t = _e.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Ll)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Ll);
    return /* @__PURE__ */ pd(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Wt(e, t) {
  return new yi(e, t);
}
function rf(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Na(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? rf(n, e) : n;
}
const b0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, w0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), v0 = {
  type: "keyframes",
  duration: 0.8
}, k0 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, N0 = (e, { keyframes: t }) => t.length > 2 ? v0 : Ht.has(e) ? e.startsWith("scale") ? w0(t[1]) : b0 : k0, M0 = /* @__PURE__ */ new Set([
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
function S0(e) {
  for (const t in e)
    if (!M0.has(t))
      return !0;
  return !1;
}
const Kr = (e, t, n, i = {}, r, s) => (o) => {
  const a = Na(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ tt(l);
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
  S0(a) || Object.assign(d, N0(e, d)), d.duration && (d.duration = /* @__PURE__ */ tt(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ tt(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (ys(d), d.delay === 0 && (f = !0)), (jt.instantAnimations || jt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, ys(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !s && t.get() !== void 0) {
    const h = qr(d.keyframes, a);
    if (h !== void 0) {
      ce.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Ar(d) : new m0(d);
}, T0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function C0(e) {
  const t = T0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const A0 = 4;
function of(e, t, n = 1) {
  ct(n <= A0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = C0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return oa(o) ? parseFloat(o) : o;
  }
  return da(r) ? of(r, t, n + 1) : r;
}
function Vl(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ma(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Vl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Vl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function vn(e, t, n) {
  const i = e.getProps();
  return Ma(i, t, n !== void 0 ? n : i.custom, e);
}
const Sa = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...en
]), ws = (e) => Array.isArray(e);
function P0(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Wt(n));
}
function E0(e) {
  return ws(e) ? e[e.length - 1] || 0 : e;
}
function D0(e, t) {
  const n = vn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = E0(s[o]);
    P0(e, o, a);
  }
}
const Ie = (e) => !!(e && e.getVelocity);
function R0(e) {
  return !!(Ie(e) && e.add);
}
function vs(e, t) {
  const n = e.getValue("willChange");
  if (R0(n))
    return n.add(t);
  if (!n && jt.WillChange) {
    const i = new jt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function ji(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const L0 = "framerAppearId", sf = "data-" + ji(L0);
function af(e) {
  return e.props[sf];
}
const V0 = typeof window < "u";
function I0({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function lf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? rf(s, l) : l;
  const c = s?.reduceMotion, d = s?.skipAnimations;
  i && (s = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, f);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), w = a[p];
    if (w === void 0 || h && I0(h, p))
      continue;
    const y = {
      delay: n,
      ...Na(s || {}, p)
    };
    d && (y.skipAnimations = !0);
    const k = g.get();
    if (k !== void 0 && !g.isAnimating() && !Array.isArray(w) && w === k && !y.velocity) {
      ce.update(() => g.set(w));
      continue;
    }
    let N = !1;
    if (V0 && window.MotionHandoffAnimation) {
      const P = af(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, p, ce);
        C !== null && (y.startTime = C, N = !0);
      }
    }
    vs(e, p);
    const M = c ?? e.shouldReduceMotion;
    g.start(Kr(p, g, w, M && Sa.has(p) ? { type: !1 } : y, e, N));
    const T = g.animation;
    T && f.push(T);
  }
  if (o) {
    const p = () => ce.update(() => {
      o && D0(e, o);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function ks(e, t, n = {}) {
  const i = vn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(lf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return F0(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function F0(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ks(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + nf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function O0(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ks(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ks(e, t, n);
  else {
    const r = typeof t == "function" ? vn(e, t, n.custom) : t;
    i = Promise.all(lf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const $0 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, z0 = (e) => (t) => t.test(e), B0 = [ni, W, Rt, Ot, rg, ig, $0], Il = (e) => B0.find(z0(e));
function j0(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || aa(e) : !0;
}
const _0 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function W0(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !_0.has(s) && ug(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ba(n, r));
}
class cf extends wa {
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
      if (typeof f == "string" && (f = f.trim(), da(f))) {
        const h = of(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Sa.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Il(r), a = Il(s), l = xl(r), c = xl(s);
    if (l !== c && bn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Cl(o) && Cl(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else bn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || j0(t[r])) && i.push(r);
    i.length && W0(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return bn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
], Ca = [];
function U0(e) {
  ct(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), uf(e), Ca.unshift(e);
}
function uf(e) {
  Tn(Ca, e);
}
function H0(e) {
  return Ca.find((t) => t.test(e));
}
function df(e, t, n = {}, i) {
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
    d.start(Kr(l, d, c, o && Sa.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function ff(e, t, n, i, r) {
  return df((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = G0(l) ?? e.read(t, s, l), ct(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Wt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function G0(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Qn(e) {
  return sa(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function ii(e) {
  return sa(e) && "ownerSVGElement" in e;
}
const Ut = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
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
class q0 {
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
function Pa(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new q0(t);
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
const K0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Fl = {};
function X0(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Fl[o] || (Fl[o] = (K0[o] || o) + "(")) + Ut(a, us[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Ut(r, us.pathRotation) + ")"), t || "none";
}
const Y0 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), wo = (e, t) => Ut(e.get(t)?.get(), Lt[t]), Ea = (e, t, n, i) => {
  let r, s;
  if (Ht.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => en.indexOf(a) - en.indexOf(l)));
    }
    t.get("transform") || (!Qn(e) && !t.get("transformBox") && Ea(e, t, "transformBox", new yi("fill-box")), t.set("transform", new yi("none"), () => {
      e.style.transform = X0(t);
    })), s = t.get("transform");
  } else Y0.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new yi(""), () => {
    const o = wo(t, "originX") ?? "50%", a = wo(t, "originY") ?? "50%", l = wo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : va(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Ut(i.get(), Lt[n]);
  };
  return t.set(n, i, r, s);
}, Q0 = (e) => Qn(e) || ii(e), hf = (e, t) => {
  if (Ht.has(t))
    return qd(e, t);
  const n = getComputedStyle(e), i = va(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Z0 = /* @__PURE__ */ Pa(Ea, {
  test: Q0,
  read: hf
}), J0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ex = en.length;
function tx(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < ex; o++) {
    const a = en[o], l = e[a];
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
      const d = Ut(l, Lt[a]);
      if (!c) {
        r = !1;
        const f = J0[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Ut(s, Lt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Da(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Ht.has(l)) {
      o = !0;
      continue;
    } else if (Ad(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Ut(c, Lt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (o || n ? i.transform = tx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = s;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const nx = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, ix = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function rx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? nx : ix;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Ra = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function pf(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Da(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Ra)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && rx(f, r, s, o, !1);
}
function ox(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Ol = (e, t, n, i, r = n) => {
  const s = ox(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = ji(r));
  const o = Lt[n] || Lt[r], a = s ? () => {
    e[r] = Ut(i.get(), Lt[n]);
  } : () => {
    const l = Ut(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function sx(e, t, n, i) {
  return ce.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new yi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const ax = (e, t, n, i) => n.startsWith("path") ? sx(e, t, n, i) : n.startsWith("attr") ? Ol(e, t, n, i, mf(n)) : (n in e.style ? Ea : Ol)(e, t, n, i), lx = (e, t) => Ht.has(t) ? Lt[t]?.default || 0 : Ra.includes(t) ? hf(e, t) : (t = mf(t), e.getAttribute(ji(t)) ?? e.getAttribute(t) ?? void 0), cx = /* @__PURE__ */ Pa(ax, {
  test: ii,
  read: lx
});
function mf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function gf({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function ux({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function dx(e, t) {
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
function vo(e) {
  return e === void 0 || e === 1;
}
function Ns({ scale: e, scaleX: t, scaleY: n }) {
  return !vo(e) || !vo(t) || !vo(n);
}
function hn(e) {
  return Ns(e) || xf(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function xf(e) {
  return $l(e.x) || $l(e.y);
}
function $l(e) {
  return e && e !== "0%";
}
function Pr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function zl(e, t, n, i, r) {
  return r !== void 0 && (e = Pr(e, r, i)), Pr(e, n, i) + t;
}
function Ms(e, t = 0, n = 1, i, r) {
  e.min = zl(e.min, t, n, i, r), e.max = zl(e.max, t, n, i, r);
}
function yf(e, { x: t, y: n }) {
  Ms(e.x, t.translate, t.scale, t.originPoint), Ms(e.y, n.translate, n.scale, n.originPoint);
}
const Bl = 0.999999999999, jl = 1.0000000000001;
function fx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Dt(e.x, -s.scroll.offset.x), Dt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, yf(e, o)), i && hn(s.latestValues) && pr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < jl && t.x > Bl && (t.x = 1), t.y < jl && t.y > Bl && (t.y = 1);
}
function Dt(e, t) {
  e.min += t, e.max += t;
}
function _l(e, t, n, i, r = 0.5) {
  const s = de(e.min, e.max, r);
  Ms(e, t, n, s, i);
}
function Wl(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function pr(e, t, n) {
  const i = n ?? e;
  _l(e.x, Wl(t.x, i.x), t.scaleX, t.scale, t.originX), _l(e.y, Wl(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function La(e, t) {
  return gf(dx(e.getBoundingClientRect(), t));
}
function hx(e, t, n) {
  const i = La(e, n), { scroll: r } = t;
  return r && (Dt(i.x, r.offset.x), Dt(i.y, r.offset.y)), i;
}
const px = {}, mx = (e) => ii(e) ? cx : Z0;
class gx {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = cf;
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
    return La(this.current);
  }
  getProps() {
    return px;
  }
}
function xx(e, t, n, i) {
  if (i)
    return df((s) => i.getValue(s, null), t, n, i);
  const r = mx(e);
  return ff(r, e, t, n, new gx(r, e));
}
const yx = /* @__PURE__ */ Pa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => sa(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Va } = /* @__PURE__ */ Td(queueMicrotask, !1), bt = {
  x: !1,
  y: !1
};
function bf() {
  return bt.x || bt.y;
}
function bx(e) {
  return e === "x" || e === "y" ? bt[e] ? null : (bt[e] = !0, () => {
    bt[e] = !1;
  }) : bt.x || bt.y ? null : (bt.x = bt.y = !0, () => {
    bt.x = bt.y = !1;
  });
}
function wf(e, t) {
  const n = Aa(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function wx(e) {
  return !(e.pointerType === "touch" || bf());
}
function vx(e, t, n = {}) {
  const [i, r, s] = wf(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const d = () => {
      o.removeEventListener("pointerleave", p);
    }, f = (w) => {
      c && (c(w), c = void 0), d();
    }, h = (w) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(w));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (w) => {
      if (w.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(w);
      }
    }, g = (w) => {
      if (!wx(w))
        return;
      l = !1;
      const y = t(o, w);
      typeof y == "function" && (c = y, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const vf = (e, t) => t ? e === t ? !0 : vf(e, t.parentElement) : !1, Ia = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, kx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Nx(e) {
  return kx.has(e.tagName) || e.isContentEditable === !0;
}
const Mx = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Sx(e) {
  return Mx.has(e.tagName) || e.isContentEditable === !0;
}
const mr = /* @__PURE__ */ new WeakSet();
function Ul(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function ko(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Tx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Ul(() => {
    if (mr.has(n))
      return;
    ko(n, "down");
    const r = Ul(() => {
      ko(n, "up");
    }), s = () => ko(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Hl(e) {
  return Ia(e) && !bf();
}
const Gl = /* @__PURE__ */ new WeakSet();
function Cx(e, t, n = {}) {
  const [i, r, s] = wf(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!Hl(a) || Gl.has(a))
      return;
    mr.add(l), n.stopPropagation && Gl.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), mr.has(l) && mr.delete(l), Hl(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || vf(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Qn(a) && (a.addEventListener("focus", (c) => Tx(c, r)), !Nx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const gr = /* @__PURE__ */ new WeakMap();
let xr;
const kf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : ii(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Ax = /* @__PURE__ */ kf("inline", "width", "offsetWidth"), Px = /* @__PURE__ */ kf("block", "height", "offsetHeight");
function Ex({ target: e, borderBoxSize: t }) {
  gr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Ax(e, t);
      },
      get height() {
        return Px(e, t);
      }
    });
  });
}
function Dx(e) {
  e.forEach(Ex);
}
function Rx() {
  typeof ResizeObserver > "u" || (xr = new ResizeObserver(Dx));
}
function Lx(e, t) {
  xr || Rx();
  const n = Aa(e);
  return n.forEach((i) => {
    let r = gr.get(i);
    r || (r = /* @__PURE__ */ new Set(), gr.set(i, r)), r.add(t), xr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = gr.get(i);
      r?.delete(t), r?.size || xr?.unobserve(i);
    });
  };
}
const yr = /* @__PURE__ */ new Set();
let Hn;
function Vx() {
  Hn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    yr.forEach((t) => t(e));
  }, window.addEventListener("resize", Hn);
}
function Ix(e) {
  return yr.add(e), Hn || Vx(), () => {
    yr.delete(e), !yr.size && typeof Hn == "function" && (window.removeEventListener("resize", Hn), Hn = void 0);
  };
}
function ql(e, t) {
  return typeof e == "function" ? Ix(e) : Lx(e, t);
}
function Fx(e) {
  return ii(e) && e.tagName === "svg";
}
function Ox(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Bd(r, s, o);
  return t ? a(i) : a;
}
const Kl = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Gn = () => ({
  x: Kl(),
  y: Kl()
}), Xl = () => ({ min: 0, max: 0 }), De = () => ({
  x: Xl(),
  y: Xl()
}), Nf = /* @__PURE__ */ new WeakMap();
function Xr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ci(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Fa = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Er = ["initial", ...Fa];
function Yr(e) {
  if (Xr(e.animate))
    return !0;
  for (let t = 0; t < Er.length; t++)
    if (Ci(e[Er[t]]))
      return !0;
  return !1;
}
function Mf(e) {
  return !!(Yr(e) || e.variants);
}
function $x(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ie(r))
      e.addValue(i, r);
    else if (Ie(s))
      e.addValue(i, Wt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Wt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Dr = { current: null }, Oa = { current: !1 }, zx = typeof window < "u";
function Sf() {
  if (Oa.current = !0, !!zx)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Dr.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Dr.current = !1;
}
const Yl = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Rr = {};
function Tf(e) {
  Rr = e;
}
function Bx() {
  return Rr;
}
class jx {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = wa, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = _e.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ce.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Yr(n), this.isVariantNode = Mf(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && Ie(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Nf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Oa.current || Sf(), this.shouldReduceMotion = Dr.current), process.env.NODE_ENV !== "production" && Gr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), _t(this.notifyUpdate), _t(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
      const { factory: o, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new ef({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ tt(d)
      }), h = o(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Ht.has(t);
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
    for (t in Rr) {
      const n = Rr[t];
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
    for (let i = 0; i < Yl.length; i++) {
      const r = Yl[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = $x(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Wt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (oa(i) || aa(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !lt.test(i) && lt.test(n) && (i = ba(t, n))
    ), this.setBaseTarget(t, Ie(i) ? i.get() : i)), Ie(i) ? i.get() : i;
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
      const s = Ma(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ie(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Sr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Va.render(this.render);
  }
}
class Cf extends jx {
  constructor() {
    super(...arguments), this.KeyframeResolver = cf;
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
    Ie(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class tn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Af(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Ql(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const di = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Ql(e, t.target.x), i = Ql(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, _x = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = lt.parse(e);
    if (r.length > 5)
      return i;
    const s = lt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = de(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ss = {
  borderRadius: {
    ...di,
    applyTo: [...Ta]
  },
  borderTopLeftRadius: di,
  borderTopRightRadius: di,
  borderBottomLeftRadius: di,
  borderBottomRightRadius: di,
  boxShadow: _x
};
function Pf(e, { layout: t, layoutId: n }) {
  return Ht.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ss[e] || e === "opacity");
}
function $a(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ie(i[o]) || r && Ie(r[o]) || Pf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function Wx(e) {
  return window.getComputedStyle(e);
}
class Ux extends Cf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Af;
  }
  mount(t) {
    ct(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Ht.has(n))
      return this.projection?.isProjecting ? hs(n) : qd(t, n);
    {
      const i = Wx(t), r = (Ad(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return La(t, n);
  }
  build(t, n, i) {
    Da(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return $a(t, n, i);
  }
}
const Ef = /* @__PURE__ */ new Set([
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
]), Df = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Hx(e, t, n, i) {
  Af(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Ef.has(r) ? r : ji(r), t.attrs[r]);
}
function Rf(e, t, n) {
  const i = $a(e, t, n);
  for (const r in e)
    if (Ie(e[r]) || Ie(t[r])) {
      const s = en.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Gx extends Cf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = De;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Ht.has(n)) {
      const i = Gd(n);
      return i && i.default || 0;
    }
    if (Ra.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Ef.has(n) ? n : ji(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Rf(t, n, i);
  }
  build(t, n, i) {
    pf(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Hx(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Df(t.tagName), super.mount(t);
  }
}
const qx = Er.length;
function Lf(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Lf(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < qx; n++) {
    const i = Er[n], r = e.props[i];
    (Ci(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Vf(e, t) {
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
const Kx = [...Fa].reverse(), Xx = Fa.length;
function Yx(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => O0(e, n, i)));
}
function Qx(e) {
  let t = Yx(e), n = Zl(), i = !0, r = !1;
  const s = (c) => (d, f) => {
    const h = vn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = Lf(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let y = 0; y < Xx; y++) {
      const k = Kx[y], N = n[k], M = d[k] !== void 0 ? d[k] : f[k], T = Ci(M), P = k === c ? N.isActive : null;
      P === !1 && (g = y);
      let C = M === f[k] && M !== d[k] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), N.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !N.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !M && !N.prevProp || // Or if the prop doesn't define an animation
      Xr(M) || typeof M == "boolean")
        continue;
      if (k === "exit" && N.isActive && P !== !0) {
        N.prevResolvedValues && (p = {
          ...p,
          ...N.prevResolvedValues
        });
        continue;
      }
      const S = Zx(N.prevProp, M);
      let E = S || // If we're making this variant active, we want to always make it active
      k === c && N.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      y > g && T, v = !1;
      const z = Array.isArray(M) ? M : [M];
      let H = z.reduce(s(k), {});
      P === !1 && (H = {});
      const { prevResolvedValues: B = {} } = N, oe = {
        ...B,
        ...H
      }, j = (G) => {
        E = !0, m.has(G) && (v = !0, m.delete(G)), N.needsAnimating[G] = !0;
        const V = e.getValue(G);
        V && (V.liveStyle = !1);
      };
      for (const G in oe) {
        const V = H[G], Q = B[G];
        if (p.hasOwnProperty(G))
          continue;
        let se = !1;
        ws(V) && ws(Q) ? se = !Vf(V, Q) || S : se = V !== Q, se ? V != null ? j(G) : m.add(G) : V !== void 0 && m.has(G) ? j(G) : N.protectedKeys[G] = !0;
      }
      N.prevProp = M, N.prevResolvedValues = H, N.isActive && (p = { ...p, ...H }), (i || r) && e.blockInitialAnimation && (E = !1);
      const ie = C && S;
      E && (!ie || v) && h.push(...z.map((G) => {
        const V = { type: k };
        if (typeof G == "string" && (i || r) && !ie && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Q } = e, se = vn(Q, G);
          if (Q.enteringChildren && se) {
            const { delayChildren: me } = se.transition || {};
            V.delay = nf(Q.enteringChildren, e, me);
          }
        }
        return {
          animation: G,
          options: V
        };
      }));
    }
    if (m.size) {
      const y = {};
      if (typeof d.initial != "boolean") {
        const k = vn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        k && k.transition && (y.transition = k.transition);
      }
      m.forEach((k) => {
        const N = e.getBaseTarget(k), M = e.getValue(k);
        M && (M.liveStyle = !0), y[k] = N ?? null;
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
      n = Zl(), r = !0;
    }
  };
}
function Zx(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Vf(t, e) : !1;
}
function ln(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Zl() {
  return {
    animate: ln(!0),
    whileInView: ln(),
    whileHover: ln(),
    whileTap: ln(),
    whileDrag: ln(),
    whileFocus: ln(),
    exit: ln()
  };
}
function Ts(e, t) {
  e.min = t.min, e.max = t.max;
}
function yt(e, t) {
  Ts(e.x, t.x), Ts(e.y, t.y);
}
function Jl(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const If = 1e-4, Jx = 1 - If, e1 = 1 + If, Ff = 0.01, t1 = 0 - Ff, n1 = 0 + Ff;
function Xe(e) {
  return e.max - e.min;
}
function i1(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ec(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = de(t.min, t.max, e.origin), e.scale = Xe(n) / Xe(t), e.translate = de(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Jx && e.scale <= e1 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= t1 && e.translate <= n1 || isNaN(e.translate)) && (e.translate = 0);
}
function bi(e, t, n, i) {
  ec(e.x, t.x, n.x, i ? i.originX : void 0), ec(e.y, t.y, n.y, i ? i.originY : void 0);
}
function tc(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Xe(t);
}
function r1(e, t, n, i) {
  tc(e.x, t.x, n.x, i?.x), tc(e.y, t.y, n.y, i?.y);
}
function nc(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Xe(t);
}
function Lr(e, t, n, i) {
  nc(e.x, t.x, n.x, i?.x), nc(e.y, t.y, n.y, i?.y);
}
function ic(e, t, n, i, r) {
  return e -= t, e = Pr(e, 1 / n, i), r !== void 0 && (e = Pr(e, 1 / r, i)), e;
}
function o1(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Rt.test(t) && (t = parseFloat(t), t = de(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = de(s.min, s.max, i);
  e === s && (a -= t), e.min = ic(e.min, t, n, a, r), e.max = ic(e.max, t, n, a, r);
}
function rc(e, t, [n, i, r], s, o) {
  o1(e, t[n], t[i], t[r], t.scale, s, o);
}
const s1 = ["x", "scaleX", "originX"], a1 = ["y", "scaleY", "originY"];
function oc(e, t, n, i) {
  rc(e.x, t, s1, n ? n.x : void 0, i ? i.x : void 0), rc(e.y, t, a1, n ? n.y : void 0, i ? i.y : void 0);
}
function sc(e) {
  return e.translate === 0 && e.scale === 1;
}
function Of(e) {
  return sc(e.x) && sc(e.y);
}
function ac(e, t) {
  return e.min === t.min && e.max === t.max;
}
function l1(e, t) {
  return ac(e.x, t.x) && ac(e.y, t.y);
}
function lc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function $f(e, t) {
  return lc(e.x, t.x) && lc(e.y, t.y);
}
function cc(e) {
  return Xe(e.x) / Xe(e.y);
}
function uc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Et(e) {
  return [e("x"), e("y")];
}
function c1(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const u1 = Ta.length, dc = (e) => typeof e == "string" ? parseFloat(e) : e, fc = (e) => typeof e == "number" || W.test(e);
function d1(e, t, n, i, r, s) {
  r ? (e.opacity = de(0, n.opacity ?? 1, f1(i)), e.opacityExit = de(t.opacity ?? 1, 0, h1(i))) : s && (e.opacity = de(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < u1; o++) {
    const a = Ta[o];
    let l = hc(t, a), c = hc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || fc(l) === fc(c) ? (e[a] = Math.max(de(dc(l), dc(c), i), 0), (Rt.test(c) || Rt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = de(t.rotate || 0, n.rotate || 0, i));
}
function hc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const f1 = /* @__PURE__ */ zf(0, 0.5, wd), h1 = /* @__PURE__ */ zf(0.5, 0.95, Nt);
function zf(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Jn(e, t, i));
}
function Bf(e, t, n) {
  const i = Ie(e) ? e : Wt(e);
  return i.start(Kr("", i, t, n)), i.animation;
}
function Ai(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const p1 = (e, t) => e.depth - t.depth;
class m1 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ra(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Tn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(p1), this.isDirty = !1, this.children.forEach(t);
  }
}
function g1(e, t) {
  const n = _e.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (_t(i), e(s - t));
  };
  return ce.setup(i, !0), () => _t(i);
}
function br(e) {
  return Ie(e) ? e.get() : e;
}
class x1 {
  constructor() {
    this.members = [];
  }
  add(t) {
    ra(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Tn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Tn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
}, No = ["", "X", "Y", "Z"], y1 = 1e3;
let b1 = 0;
function Mo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function jf(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = af(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ce, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && jf(i);
}
function _f({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = b1++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(k1), this.nodes.forEach(A1), this.nodes.forEach(P1), this.nodes.forEach(N1);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new m1());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Sr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = ii(o) && !Fx(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ce.read(() => {
          f = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = g1(h, 250), wr.hasAnimatedSinceResize && (wr.hasAnimatedSinceResize = !1, this.nodes.forEach(gc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || V1, { onLayoutAnimationStart: g, onLayoutAnimationComplete: w } = c.getProps(), y = !this.targetLayout || !$f(this.targetLayout, m), k = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || k || f && (y || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const N = {
            ...Na(p, "layout"),
            onPlay: g,
            onComplete: w
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (N.delay = 0, N.type = !1), this.startAnimation(N), this.setAnimationOrigin(d, k, N.path);
        } else
          f || gc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), _t(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(E1), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && jf(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(S1), this.nodes.forEach(pc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(mc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(T1), this.nodes.forEach(C1), this.nodes.forEach(w1), this.nodes.forEach(v1)) : this.nodes.forEach(mc), this.clearAllSnapshots();
      const a = _e.now();
      Re.delta = Mt(0, 1e3 / 60, a - Re.timestamp), Re.timestamp = a, Re.isProcessing = !0, po.update.process(Re), po.preRender.process(Re), po.render.process(Re), Re.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Va.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(M1), this.sharedNodes.forEach(D1);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Xe(this.snapshot.measuredBox.x) && !Xe(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Of(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || hn(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), I1(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(F1))) {
        const { scroll: c } = this.root;
        c && (Dt(a.x, c.offset.x), Dt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = De();
      if (yt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && yt(a, o), Dt(a.x, d.offset.x), Dt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || De();
      yt(c, o);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Dt(c.x, -f.scroll.offset.x), Dt(c.y, -f.scroll.offset.y)), hn(f.latestValues) && pr(c, f.latestValues, f.layout?.layoutBox);
      }
      return hn(this.latestValues) && pr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = De();
      yt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!hn(c.latestValues))
          continue;
        let d;
        c.instance && (Ns(c.latestValues) && c.updateSnapshot(), d = De(), yt(d, c.measurePageBox())), oc(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return hn(this.latestValues) && oc(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = De(), this.targetWithTransforms = De()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), r1(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : yt(this.target, this.layout.layoutBox), yf(this.target, this.targetDelta)) : yt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ns(this.parent.latestValues) || xf(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = De(), this.relativeTargetOrigin = De(), Lr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), yt(this.relativeTarget, this.relativeTargetOrigin);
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
      yt(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      fx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = De());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Jl(this.prevProjectionDelta.x, this.projectionDelta.x), Jl(this.prevProjectionDelta.y, this.projectionDelta.y)), bi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !uc(this.projectionDelta.x, this.prevProjectionDelta.x) || !uc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = Gn(), this.projectionDelta = Gn(), this.projectionDeltaWithTransform = Gn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Gn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = De(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, w = p !== g, y = this.getStack(), k = !y || y.members.length <= 1, N = !!(w && !k && this.options.crossfade === !0 && !this.path.some(L1));
      this.animationProgress = 0;
      let M;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, S = T?.(C);
        S ? (h.x.translate = S.x, h.x.scale = de(o.x.scale, 1, C), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = S.y, h.y.scale = de(o.y.scale, 1, C), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (xc(h.x, o.x, C), xc(h.y, o.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Lr(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), R1(this.relativeTarget, this.relativeTargetOrigin, m, C), M && l1(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = De()), yt(M, this.relativeTarget)), w && (this.animationValues = f, d1(f, d, this.latestValues, C, N, k)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (_t(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ce.update(() => {
        wr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Wt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Bf(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), $g(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(y1), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: d } = o;
      if (!(!a || !d || !l)) {
        if (this !== o && this.layout && l && Wf(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || De();
          const f = Xe(this.layout.layoutBox.x);
          d.x.min = o.target.x.min, d.x.max = d.x.min + f;
          const h = Xe(this.layout.layoutBox.y);
          d.y.min = o.target.y.min, d.y.max = d.y.min + h;
        }
        yt(a, d), pr(a, c), bi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new x1()), this.sharedNodes.get(o).add(a);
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
      l.z && Mo("z", o, c, this.animationValues);
      for (let d = 0; d < No.length; d++)
        Mo(`rotate${No[d]}`, o, c, this.animationValues), Mo(`skew${No[d]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = br(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = br(a?.pointerEvents) || ""), this.hasProjected && !hn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = c1(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), o.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : o.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Ss) {
        if (d[p] === void 0)
          continue;
        const { correct: g, applyTo: w, isCSSVariable: y } = Ss[p], k = f === "none" ? d[p] : g(d[p], c);
        if (w) {
          const N = w.length;
          for (let M = 0; M < N; M++)
            o[w[M]] = k;
        } else
          y ? this.options.visualElement.renderState.vars[p] = k : o[p] = k;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? br(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(pc), this.root.sharedNodes.clear();
    }
  };
}
function w1(e) {
  e.updateLayout();
}
function v1(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Et((d) => {
        const f = s ? t.measuredBox[d] : t.layoutBox[d], h = Xe(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Ts(s ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Wf(r, t.layoutBox, n) && Et((d) => {
      const f = s ? t.measuredBox[d] : t.layoutBox[d], h = Xe(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const o = Gn();
    bi(o, n, t.layoutBox);
    const a = Gn();
    s ? bi(a, e.applyTransform(i, !0), t.measuredBox) : bi(a, n, t.layoutBox);
    const l = !Of(o);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = De();
          Lr(p, t.layoutBox, f.layoutBox, m);
          const g = De();
          Lr(g, n, h.layoutBox, m), $f(p, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function k1(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function N1(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function M1(e) {
  e.clearSnapshot();
}
function pc(e) {
  e.clearMeasurements();
}
function S1(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function mc(e) {
  e.isLayoutDirty = !1;
}
function T1(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function C1(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function gc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function A1(e) {
  e.resolveTargetDelta();
}
function P1(e) {
  e.calcProjection();
}
function E1(e) {
  e.resetSkewAndRotation();
}
function D1(e) {
  e.removeLeadSnapshot();
}
function xc(e, t, n) {
  e.translate = de(t.translate, 0, n), e.scale = de(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function yc(e, t, n, i) {
  e.min = de(t.min, n.min, i), e.max = de(t.max, n.max, i);
}
function R1(e, t, n, i) {
  yc(e.x, t.x, n.x, i), yc(e.y, t.y, n.y, i);
}
function L1(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const V1 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, bc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), wc = bc("applewebkit/") && !bc("chrome/") ? Math.round : Nt;
function vc(e) {
  e.min = wc(e.min), e.max = wc(e.max);
}
function I1(e) {
  vc(e.x), vc(e.y);
}
function Wf(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !i1(cc(t), cc(n), 0.2);
}
function F1(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const O1 = _f({
  attachResizeListener: (e, t) => Ai(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), So = {
  current: void 0
}, Uf = _f({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!So.current) {
      const e = new O1({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), So.current = e;
    }
    return So.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Qr = An({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function kc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function $1(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = kc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : kc(e[r], null);
        }
      };
  };
}
function z1(...e) {
  return Ur.useCallback($1(...e), e);
}
class B1 extends Ur.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Qn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Qn(i) && i.offsetWidth || 0, s = Qn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function j1({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = ut(), a = F(null), l = F({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ve(Qr), d = s !== !1 ? e.props?.ref ?? e?.ref : void 0, f = z1(a, d);
  return Ks(() => {
    const { width: h, height: m, top: p, left: g, right: w, bottom: y, direction: k } = l.current;
    if (t || s === !1 || !a.current || !h || !m)
      return;
    const N = k === "rtl", M = n === "left" ? N ? `right: ${w}` : `left: ${g}` : N ? `left: ${g}` : `right: ${w}`, T = i === "bottom" ? `bottom: ${y}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${M}px !important;
            ${T}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(B1, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Ur.cloneElement(e, { ref: f }) });
}
const _1 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const d = Fi(W1), f = ut(), h = F(n), m = F(i);
  Ni(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = Ee(() => (p = !1, {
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
      d.delete(w), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return s && p && (g = { ...g }), Ee(() => {
    d.forEach((w, y) => d.set(y, !1));
  }, [n]), Ur.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(j1, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Oi.Provider, { value: g, children: e });
};
function W1() {
  return /* @__PURE__ */ new Map();
}
function Hf(e = !0) {
  const t = Ve(Oi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = ut();
  _(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Me(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function U1() {
  return H1(Ve(Oi));
}
function H1(e) {
  return e === null ? !0 : e.isPresent;
}
const er = (e) => e.key || "";
function Nc(e) {
  const t = [];
  return Hp.forEach(e, (n) => {
    Gp(n) && t.push(n);
  }), t;
}
const ze = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Hf(o), h = Ee(() => Nc(e), [e]), m = o && !d ? [] : h.map(er), p = F(!0), g = F(h), w = Fi(() => /* @__PURE__ */ new Map()), y = F(/* @__PURE__ */ new Set()), [k, N] = I(h), [M, T] = I(h);
  Ni(() => {
    o && !d && !M.length && f?.();
  }, [d, o, M.length, f]), Ni(() => {
    p.current = !1, g.current = h;
    for (let S = 0; S < M.length; S++) {
      const E = er(M[S]);
      m.includes(E) ? (w.delete(E), y.current.delete(E)) : w.get(E) !== !0 && w.set(E, !1);
    }
  }, [M, m.length, m.join("-")]);
  const P = [];
  if (h !== k) {
    let S = [...h], E = 0;
    for (const v of M) {
      const z = m.indexOf(er(v));
      z === -1 ? (S.splice(E++, 0, v), P.push(v)) : E = z + P.length + 1;
    }
    return s === "wait" && P.length && (S = P), T(Nc(S)), N(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ve(ia);
  return u(X, { children: M.map((S) => {
    const E = er(S), v = o && !d ? !1 : h === M || m.includes(E), z = () => {
      if (y.current.has(E))
        return;
      if (w.has(E))
        y.current.add(E), w.set(E, !0);
      else
        return;
      let H = !0;
      w.forEach((B) => {
        B || (H = !1);
      }), H && (C?.(), T(g.current), o && f?.(), i && i());
    };
    return u(_1, { isPresent: v, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: v ? void 0 : z, anchorX: a, anchorY: l, children: S }, E);
  }) });
}, Gf = An({ strict: !1 }), Mc = {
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
let Sc = !1;
function G1() {
  if (Sc)
    return;
  const e = {};
  for (const t in Mc)
    e[t] = {
      isEnabled: (n) => Mc[t].some((i) => !!n[i])
    };
  Tf(e), Sc = !0;
}
function qf() {
  return G1(), Bx();
}
function q1(e) {
  const t = qf();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Tf(t);
}
const Zr = /* @__PURE__ */ An({});
function K1(e, t) {
  if (Yr(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ci(n) ? n : void 0,
      animate: Ci(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function X1(e) {
  const { initial: t, animate: n } = K1(e, Ve(Zr));
  return Ee(() => ({ initial: t, animate: n }), [Tc(t), Tc(n)]);
}
function Tc(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const za = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Kf(e, t, n) {
  for (const i in t)
    !Ie(t[i]) && !Pf(i, n) && (e[i] = t[i]);
}
function Y1({ transformTemplate: e }, t) {
  return Ee(() => {
    const n = za();
    return Da(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Q1(e, t) {
  const n = e.style || {}, i = {};
  return Kf(i, n, e), Object.assign(i, Y1(e, t)), i;
}
function Z1(e, t) {
  const n = {}, i = Q1(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Xf = () => ({
  ...za(),
  attrs: {}
});
function J1(e, t, n, i) {
  const r = Ee(() => {
    const s = Xf();
    return pf(s, t, Df(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    Kf(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const ey = /* @__PURE__ */ new Set([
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
function Vr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || ey.has(e);
}
function ty(e, t) {
  return e.startsWith("on") ? !Vr(e) : t?.(e) ?? !Vr(e);
}
function ny(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ie(e[s]) || (ty(s, i) || n === !0 && Vr(s) || !t && !Vr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const iy = [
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
      !!(iy.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function ry(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Ba(e) ? J1 : Z1)(t, i, r, e), d = ny(t, typeof e == "string", s, a), f = e !== Xs ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = Ee(() => Ie(h) ? h.get() : h, [h]);
  return qp(e, {
    ...f,
    children: m
  });
}
function oy({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: sy(n, i, r, e),
    renderState: t()
  };
}
function sy(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = br(s[h]);
  let { initial: o, animate: a } = e;
  const l = Yr(e), c = Mf(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || o === !1;
  const f = d ? a : o;
  if (f && typeof f != "boolean" && !Xr(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = Ma(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: w, ...y } = p;
        for (const k in y) {
          let N = y[k];
          if (Array.isArray(N)) {
            const M = d ? N.length - 1 : 0;
            N = N[M];
          }
          N !== null && (r[k] = N);
        }
        for (const k in g)
          r[k] = g[k];
      }
    }
  }
  return r;
}
const Yf = (e) => (t, n) => {
  const i = Ve(Zr), r = Ve(Oi), s = () => oy(e, t, i, r);
  return n ? s() : Fi(s);
}, ay = /* @__PURE__ */ Yf({
  scrapeMotionValuesFromProps: $a,
  createRenderState: za
}), ly = /* @__PURE__ */ Yf({
  scrapeMotionValuesFromProps: Rf,
  createRenderState: Xf
}), cy = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function uy(e, t, n) {
  const i = F(n);
  Ks(() => {
    i.current = n;
  });
  const r = F(null);
  return Me((s) => {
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
const Qf = An({});
function zn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function dy(e, t, n, i, r, s) {
  const { visualElement: o } = Ve(Zr), a = Ve(Gf), l = Ve(Oi), c = Ve(Qr), d = c.reducedMotion, f = c.skipAnimations, h = F(null), m = F(!1);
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
  const p = h.current, g = Ve(Qf);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && fy(h.current, n, r, g);
  const w = F(!1);
  Ks(() => {
    p && w.current && p.update(n, l);
  });
  const y = n[sf], k = F(!!y && typeof window < "u" && !window.MotionHandoffIsComplete?.(y) && window.MotionHasOptimisedAnimation?.(y));
  return Ni(() => {
    m.current = !0, p && (w.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), k.current && p.animationState && p.animationState.animateChanges());
  }), _(() => {
    p && (!k.current && p.animationState && p.animationState.animateChanges(), k.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(y);
    }), k.current = !1), p.enteringChildren = void 0);
  }), p;
}
function fy(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Zf(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && zn(a),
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
function Zf(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Zf(e.parent);
}
function To(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && q1(i);
  const s = n ? n === "svg" : Ba(e), o = s ? ly : ay;
  function a(c, d) {
    let f;
    const h = {
      ...Ve(Qr),
      ...c,
      layoutId: hy(c)
    }, { isStatic: m, isValidProp: p } = h, g = X1(c), w = o(c, m);
    if (!m && typeof window < "u") {
      py(h, i);
      const y = my(h);
      f = y.MeasureLayout, g.visualElement = dy(e, w, h, r, y.ProjectionNode, s);
    }
    return b(Zr.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, ry(e, c, uy(w, g.visualElement, d), w, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ys(a);
  return l[cy] = e, l;
}
function hy({ layoutId: e }) {
  const t = Ve(ia).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function py(e, t) {
  const n = Ve(Gf).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Rn(!1, i, "lazy-strict-mode") : ct(!1, i, "lazy-strict-mode");
  }
}
function my(e) {
  const t = qf(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function gy(e, t) {
  if (typeof Proxy > "u")
    return To;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => To(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Gr(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, To(o, void 0, e, t)), n.get(o))
  });
}
const xy = (e, t) => t.isSVG ?? Ba(e) ? new Gx(t) : new Ux(t, {
  allowProjection: e !== Xs
});
class yy extends tn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Qx(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Xr(t) && (this.unmountControls = t.subscribe(this.node));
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
let by = 0;
class wy extends tn {
  constructor() {
    super(...arguments), this.id = by++, this.isExitComplete = !1;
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
          const a = vn(this.node, s, o);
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
const vy = {
  animation: {
    Feature: yy
  },
  exit: {
    Feature: wy
  }
};
function _i(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const ky = (e) => (t) => Ia(t) && e(t, _i(t));
function wi(e, t, n, i) {
  return Ai(e, t, ky(n), i);
}
const Jf = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Cc = (e, t) => Math.abs(e - t);
function Ny(e, t) {
  const n = Cc(e.x, t.x), i = Cc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ac = /* @__PURE__ */ new Set(["auto", "scroll"]);
class eh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = tr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Co(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, w = Ny(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !w)
        return;
      const { point: y } = p, { timestamp: k } = Re;
      this.history.push({ ...y, timestamp: k });
      const { onStart: N, onMove: M } = this.handlers;
      g || (N && N(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = tr(g, this.transformPagePoint), ce.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: w, onSessionEnd: y, resumeAnimation: k } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && k && k(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const N = Co(p.type === "pointercancel" ? this.lastMoveEventInfo : tr(g, this.transformPagePoint), this.history);
      this.startEvent && w && w(p, N), y && y(p, N);
    }, !Ia(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = _i(t), c = tr(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Re;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Co(c, this.history));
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
      (Ac.has(i.overflowX) || Ac.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), _t(this.updatePoint);
  }
}
function tr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Pc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Co({ point: e }, t) {
  return {
    point: e,
    delta: Pc(e, th(t)),
    offset: Pc(e, My(t)),
    velocity: Sy(t, 0.1)
  };
}
function My(e) {
  return e[0];
}
function th(e) {
  return e[e.length - 1];
}
function Sy(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = th(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ tt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ tt(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ at(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function Ty(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? de(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? de(n, e, i.max) : Math.min(e, n)), e;
}
function Ec(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Cy(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Ec(e.x, n, r),
    y: Ec(e.y, t, i)
  };
}
function Dc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Ay(e, t) {
  return {
    x: Dc(e.x, t.x),
    y: Dc(e.y, t.y)
  };
}
function Py(e, t) {
  let n = 0.5;
  const i = Xe(e), r = Xe(t);
  return r > i ? n = /* @__PURE__ */ Jn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Jn(e.min, e.max - r, t.min)), Mt(0, 1, n);
}
function Ey(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Cs = 0.35;
function Dy(e = Cs) {
  return e === !1 ? e = 0 : e === !0 && (e = Cs), {
    x: Rc(e, "left", "right"),
    y: Rc(e, "top", "bottom")
  };
}
function Rc(e, t, n) {
  return {
    min: Lc(e, t),
    max: Lc(e, n)
  };
}
function Lc(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Ry = /* @__PURE__ */ new WeakMap();
class Ly {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = De(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (f) => {
      n && this.snapToCursor(_i(f).point), this.stopAnimation();
    }, o = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = bx(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Et((y) => {
        let k = this.getAxisMotionValue(y).get() || 0;
        if (Rt.test(k)) {
          const { projection: N } = this.visualElement;
          if (N && N.layout) {
            const M = N.layout.layoutBox[y];
            M && (k = Xe(M) * (parseFloat(k) / 100));
          }
        }
        this.originPoint[y] = k;
      }), g && ce.update(() => g(f, h), !1, !0), vs(this.visualElement, "transform");
      const { animationState: w } = this.visualElement;
      w && w.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: w } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: y } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = Iy(y), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, y), this.updateAxis("y", h.point, y), this.visualElement.render(), w && ce.update(() => w(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new eh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Jf(this.visualElement),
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
    if (!i || !nr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Ty(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && zn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Cy(i.layoutBox, t) : this.constraints = !1, this.elastic = Dy(n), r !== this.constraints && !zn(t) && i && this.constraints && !this.hasMutatedConstraints && Et((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Ey(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !zn(t))
      return !1;
    const i = t.current;
    ct(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = hx(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Ay(r.layout.layoutBox, s);
    if (n) {
      const a = n(ux(o));
      this.hasMutatedConstraints = !!a, a && (o = gf(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Et((d) => {
      if (!nr(d, n, this.currentDirection))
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
    return vs(this.visualElement, t), i.start(Kr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Et((t) => this.getAxisMotionValue(t).stop());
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
    Et((n) => {
      const { drag: i } = this.getProps();
      if (!nr(n, i, this.currentDirection))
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
    if (!zn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Et((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Py({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Et((o) => {
      if (!nr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(de(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Ry.set(this.visualElement, this);
    const t = this.visualElement.current, n = wi(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && Sx(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      zn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Vy(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ce.read(r);
    const a = Ai(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Et((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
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
function Vc(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Vy(e, t, n) {
  const i = ql(e, Vc(n)), r = ql(t, Vc(n));
  return () => {
    i(), r();
  };
}
function nr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Iy(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Fy extends tn {
  constructor(t) {
    super(t), this.removeGroupControls = Nt, this.removeListeners = Nt, this.controls = new Ly(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Nt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Ao = (e) => (t, n) => {
  e && ce.update(() => e(t, n), !1, !0);
};
class Oy extends tn {
  constructor() {
    super(...arguments), this.removePointerDownListener = Nt;
  }
  onPointerDown(t) {
    this.session = new eh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Jf(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Ao(t),
      onStart: Ao(n),
      onMove: Ao(i),
      onEnd: (s, o) => {
        delete this.session, r && ce.postRender(() => r(s, o));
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
let Po = !1;
class $y extends Kp {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Po && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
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
    }), Po = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ce.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Va.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Po = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function nh(e) {
  const [t, n] = Hf(), i = Ve(ia);
  return u($y, { ...e, layoutGroup: i, switchLayoutGroup: Ve(Qf), isPresent: t, safeToRemove: n });
}
const zy = {
  pan: {
    Feature: Oy
  },
  drag: {
    Feature: Fy,
    ProjectionNode: Uf,
    MeasureLayout: nh
  }
};
function Ic(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ce.postRender(() => s(t, _i(t)));
}
class By extends tn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = vx(t, (n, i) => (Ic(this.node, i, "Start"), (r) => Ic(this.node, r, "End"))));
  }
  unmount() {
  }
}
class jy extends tn {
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
    this.unmount = $i(Ai(this.node.current, "focus", () => this.onFocus()), Ai(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Fc(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ce.postRender(() => s(t, _i(t)));
}
class _y extends tn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Cx(t, (r, s) => (Fc(this.node, s, "Start"), (o, { success: a }) => Fc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const As = /* @__PURE__ */ new WeakMap(), Eo = /* @__PURE__ */ new WeakMap(), Wy = (e) => {
  const t = As.get(e.target);
  t && t(e);
}, Uy = (e) => {
  e.forEach(Wy);
};
function Hy({ root: e, ...t }) {
  const n = e || document;
  Eo.has(n) || Eo.set(n, {});
  const i = Eo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Uy, { root: e, ...t })), i[r];
}
function Gy(e, t, n) {
  const i = Hy(t);
  return As.set(e, n), i.observe(e), () => {
    As.delete(e), i.unobserve(e);
  };
}
const qy = {
  some: 0,
  all: 1
};
class Ky extends tn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : qy[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = Gy(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Xy(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Xy({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Yy = {
  inView: {
    Feature: Ky
  },
  tap: {
    Feature: _y
  },
  focus: {
    Feature: jy
  },
  hover: {
    Feature: By
  }
}, Qy = {
  layout: {
    ProjectionNode: Uf,
    MeasureLayout: nh
  }
}, Zy = {
  ...vy,
  ...Yy,
  ...zy,
  ...Qy
}, Jy = /* @__PURE__ */ gy(Zy, xy);
function ih(e) {
  const t = Fi(() => Wt(e)), { isStatic: n } = Ve(Qr);
  if (n) {
    const [, i] = I(e);
    _(() => t.on("change", i), []);
  }
  return t;
}
function rh(e, t) {
  const n = ih(t()), i = () => n.set(t());
  return i(), Ni(() => {
    const r = () => ce.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), _t(i);
    };
  }), n;
}
function eb(e) {
  xi.current = [], e();
  const t = rh(xi.current, e);
  return xi.current = void 0, t;
}
function tb(e, t, n, i) {
  if (typeof e == "function")
    return eb(e);
  const s = typeof t == "function" ? t : Ox(t, n, i), o = Array.isArray(e) ? Oc(e, s) : Oc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Oc(e, t) {
  const n = Fi(() => []);
  return rh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ye() {
  !Oa.current && Sf();
  const [e] = I(Dr.current);
  return process.env.NODE_ENV !== "production" && Gr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function ja(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function oh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && ja(t) ? Aa(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function nb(e, t, n) {
  return e * (t + 1) + n * t;
}
function $c(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function ib(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Tn(e, r), i--);
  }
}
function rb(e, t, n, i, r, s) {
  ib(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: de(r, s, i[o]),
      easing: /* @__PURE__ */ Md(n, o)
    });
}
function ob(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function sb(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const ab = "easeInOut", Do = 20;
function lb(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, $c(f, p.at, d, c));
      continue;
    }
    let [g, w, y = {}] = p;
    y.at !== void 0 && (f = $c(f, y.at, d, c));
    let k = 0;
    const N = (M, T, P, C = 0, S = 0) => {
      const E = cb(M), { delay: v = 0, times: z = _d(E), type: H = t.type || "keyframes", repeat: B, repeatType: oe, repeatDelay: j = 0, ...ie } = T;
      let { ease: Y = t.ease || "easeOut", duration: G } = T;
      const V = typeof v == "function" ? v(C, S) : v, Q = E.length, se = ka(H) ? H : r?.[H || "keyframes"];
      if (Q <= 2 && se) {
        let Oe = 100;
        if (Q === 2 && fb(E)) {
          const Te = E[1] - E[0];
          Oe = Math.abs(Te);
        }
        const Ue = {
          ...t,
          ...ie
        };
        G !== void 0 && (Ue.duration = /* @__PURE__ */ tt(G));
        const St = Od(Ue, Oe, se);
        Y = St.ease, G = St.duration;
      }
      G ?? (G = s);
      const me = f + V;
      z.length === 1 && z[0] === 0 && (z[1] = 1);
      const it = z.length - E.length;
      if (it > 0 && jd(z, it), E.length === 1 && E.unshift(null), B && Rn(B < Do, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${Do} or apply repeat at the sequence level instead.`), B && B < Do) {
        const Oe = G > 0 ? j / G : 0;
        G = nb(G, B, j);
        const Ue = [...E], St = [...z];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const Te = [...Y], qt = oe === "reverse" || oe === "mirror";
        let nn = Ue, It = Te;
        qt && (nn = [...Ue].reverse(), oe === "reverse" && (It = [...Te].reverse().map((rt) => typeof rt == "function" ? /* @__PURE__ */ la(rt) : rt)));
        for (let rt = 0; rt < B; rt++) {
          const Kt = qt && rt % 2 === 0, O = Kt ? nn : Ue, Z = Kt ? It : Te, le = (rt + 1) * (1 + Oe);
          Oe > 0 && (E.push(E[E.length - 1]), z.push(le), Y.push("linear")), E.push(...O);
          for (let ve = 0; ve < O.length; ve++)
            z.push(St[ve] + le), Y.push(ve === 0 ? "linear" : /* @__PURE__ */ Md(Z, ve - 1));
        }
        ob(z, B, Oe);
      }
      const Ye = me + G;
      rb(P, E, Y, z, me, Ye), k = Math.max(V + G, k), h = Math.max(Ye, h);
    };
    if (Ie(g)) {
      const M = zc(g, a);
      N(w, y, Bc("default", M));
    } else {
      const M = oh(g, w, i, l), T = M.length;
      for (let P = 0; P < T; P++) {
        w = w, y = y;
        const C = M[P], S = zc(C, a);
        for (const E in w)
          N(w[E], ub(y, E), Bc(E, S), P, T);
      }
    }
    d = f, f += k;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const w = m[g];
      w.sort(sb);
      const y = [], k = [], N = [];
      for (let C = 0; C < w.length; C++) {
        const { at: S, value: E, easing: v } = w[C];
        y.push(E), k.push(/* @__PURE__ */ Jn(0, h, S)), N.push(v || "easeOut");
      }
      k[0] !== 0 && (k.unshift(0), y.unshift(y[0]), N.unshift(ab)), k[k.length - 1] !== 1 && (k.push(1), y.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(p);
      M.keyframes[g] = y;
      const { type: T, ...P } = t;
      M.transition[g] = {
        ...P,
        duration: h,
        ease: N,
        times: k,
        ...n
      };
    }
  }), o;
}
function zc(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Bc(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function cb(e) {
  return Array.isArray(e) ? e : [e];
}
function ub(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const db = (e) => typeof e == "number", fb = (e) => e.every(db);
function hb(e, t) {
  return Ie(e) || typeof e == "number" || typeof e == "string" && !ja(t);
}
function sh(e, t, n, i) {
  const r = [];
  if (hb(e, t))
    r.push(Bf(e, ja(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = oh(e, t, i), o = s.length;
    ct(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...xx(l, t, c, Nf.get(l))) : r.push(...ff(H0(l) ?? yx, l, t, c));
    }
  }
  return r;
}
function pb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Wt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return lb(r, t, n, { spring: Ti }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...sh(l, o, a));
  }), i;
}
function mb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function gb(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), mb(s)) {
      const { onComplete: h, ...m } = o || {};
      typeof h == "function" && (c = h), l = pb(s, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = sh(s, o, { ...d, ...m }, t);
    }
    const f = new x0(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Tn(t.animations, f);
    })), f;
  }
  return r;
}
const Ro = Object.assign(gb(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: U0,
  removeEffect: uf
}), J = Jy;
function Pi(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function s4(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function ah(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ri(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : ah(t);
}
function lh(e, t = Date.now()) {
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
function xb(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function a4(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function re(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const yb = typeof window > "u" ? _ : Ge, bb = pe.out;
function _a(e) {
  const t = F(null), [n, i] = I(0), [r, s] = I(!1), [o, a] = I(e), l = F(e);
  l.current !== e && (l.current = e, o && a(!1)), yb(() => {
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
    transition: { duration: c ? 0 : te.settle, ease: bb },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const wb = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Ir(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function vb({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  _(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: ri(r) });
}
function ch({ open: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ u(
    J.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : te.tick, ease: pe.out },
      children: /* @__PURE__ */ u(q, { name: "chevron-down" })
    }
  );
}
function uh({ open: e, id: t, className: n, children: i }) {
  const r = _a(e);
  return /* @__PURE__ */ u(J.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function kb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Ir(e, Date.now()))} seconds`;
  const n = Ir(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function dh({ step: e, defaultOpen: t }) {
  const [n, i] = I(t ?? e.status === "failed");
  _(() => {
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(q, { name: wb[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ u(vb, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: ri(Ir(e, Date.now())) }),
          c ? /* @__PURE__ */ u(ch, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: kb(e) })
        ]
      }
    ),
    /* @__PURE__ */ b(uh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Nb(e) {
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
function Mb({ steps: e, defaultCollapsed: t }) {
  const [n, i] = I(!t), r = ut();
  _(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Ir(a, Date.now()), 0);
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
            ri(s)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(ch, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(uh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ u(dh, { step: o }, o.id)) })
  ] });
}
function Sb({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: Nb(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Mb, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(dh, { step: n.step }, n.step.id)
  ) });
}
function Tb({ findings: e, passed: t }) {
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
function Cb({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return _(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: ri(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function l4({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Pi(e.revision) : null,
    n ? /* @__PURE__ */ u(Cb, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? ah(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ u(Sb, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(Tb, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function jc(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Ei = eo(/[A-Za-z]/), Wa = eo(/[\dA-Za-z]/);
function Ab(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function qn(e) {
  return e !== null && e < -2;
}
function nt(e) {
  return e !== null && (e < 0 || e === 32);
}
function $t(e) {
  return e === -2 || e === -1 || e === 32;
}
const Jr = eo(new RegExp("\\p{P}|\\p{S}", "u")), Cn = eo(/\s/);
function eo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Pb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const to = (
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
      return Lb;
    if (typeof e == "function")
      return no(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Eb(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Db(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Rb(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Eb(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = to(e[n]);
  return no(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function Db(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return no(n);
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
function Rb(e) {
  return no(t);
  function t(n) {
    return n && n.type === e;
  }
}
function no(e) {
  return t;
  function t(n, i, r) {
    return !!(Vb(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Lb() {
  return !0;
}
function Vb(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const fh = [], Ib = !0, vi = !1, Ps = "skip";
function hh(e, t, n, i) {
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
  const c = to(s), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, m, p) {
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
      const y = !s || c(h, m, p[p.length - 1] || void 0);
      let k = fh;
      if (a && y && (k = _c(a(h, p, m)), k[0] === vi))
        return k;
      if ("children" in h && h.children) {
        const N = (
          /** @type {UnistParent} */
          h
        );
        if (N.children && k[0] !== Ps) {
          let M = (r ? -1 : N.children.length) + d;
          const T = [...p, N];
          for (; M > -1 && M < N.children.length; ) {
            const P = N.children[M], C = f(P, M, T)();
            if (C[0] === vi)
              return C;
            M = typeof C[1] == "number" ? C[1] : M + d;
          }
        }
      }
      if (l && y) {
        const N = _c(l(h, p, m));
        if (N[0] === Ps)
          throw new Error(
            "Unexpected value `" + N[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (N[0] === vi || typeof N[1] == "number")
          return N;
      }
      return k;
    }
  }
}
function _c(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Ib, e] : e == null ? fh : [e];
}
function Fb(e, t, n) {
  const r = to((n || {}).ignore || []), s = Ob(t);
  let o = -1;
  for (; ++o < s.length; )
    hh(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Ps;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, w = !1, y = [];
    m.lastIndex = 0;
    let k = m.exec(c.value);
    for (; k; ) {
      const M = k.index, T = {
        index: k.index,
        input: k.input,
        stack: [...d, c]
      };
      let P = p(...k, T);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        m.lastIndex = M + 1;
      else {
        if (g !== M && N({ type: "text", value: c.value.slice(g, M) }), Array.isArray(P))
          for (const C of P) N(C);
        else P && N(P);
        g = M + k[0].length, w = !0;
      }
      if (!m.global)
        break;
      k = m.exec(c.value);
    }
    return w ? (g < c.value.length && N({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...y)) : y = [c], f + y.length;
    function N(M) {
      const T = y[y.length - 1];
      T && T.type === "text" && M.type === "text" ? T.value += M.value : y.push(M);
    }
  }
}
function Ob(e) {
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
    t.push([$b(r[0]), zb(r[1])]);
  }
  return t;
}
function $b(e) {
  return typeof e == "string" ? new RegExp(Pb(e), "g") : e;
}
function zb(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Lo = "phrasing", Vo = ["autolink", "link", "image", "label"];
function Bb() {
  return {
    transforms: [qb],
    enter: {
      literalAutolink: _b,
      literalAutolinkEmail: Io,
      literalAutolinkHttp: Io,
      literalAutolinkWww: Io
    },
    exit: {
      literalAutolink: Gb,
      literalAutolinkEmail: Hb,
      literalAutolinkHttp: Wb,
      literalAutolinkWww: Ub
    }
  };
}
function jb() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Lo,
        notInConstruct: Vo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Lo,
        notInConstruct: Vo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Lo,
        notInConstruct: Vo
      }
    ]
  };
}
function _b(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Io(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Wb(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Ub(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Hb(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Gb(e) {
  this.exit(e);
}
function qb(e) {
  Fb(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Kb],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Xb]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Kb(e, t, n, i, r) {
  let s = "";
  if (!ph(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !Yb(n)))
    return !1;
  const o = Qb(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function Xb(e, t, n, i) {
  return (
    // Not an expected previous character.
    !ph(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Yb(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Qb(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = jc(e, "(");
  let s = jc(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function ph(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Cn(n) || Jr(n)) && (!t || n !== 47);
}
function Wi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
mh.peek = sw;
function Zb() {
  this.buffer();
}
function Jb(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function ew() {
  this.buffer();
}
function tw(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function nw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Wi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function iw(e) {
  this.exit(e);
}
function rw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Wi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function ow(e) {
  this.exit(e);
}
function sw() {
  return "[";
}
function mh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function aw() {
  return {
    enter: {
      gfmFootnoteCallString: Zb,
      gfmFootnoteCall: Jb,
      gfmFootnoteDefinitionLabelString: ew,
      gfmFootnoteDefinition: tw
    },
    exit: {
      gfmFootnoteCallString: nw,
      gfmFootnoteCall: iw,
      gfmFootnoteDefinitionLabelString: rw,
      gfmFootnoteDefinition: ow
    }
  };
}
function lw(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: mh },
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
        t ? gh : cw
      )
    )), c(), l;
  }
}
function cw(e, t, n) {
  return t === 0 ? e : gh(e, t, n);
}
function gh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const uw = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ua.attention = mw;
Ua.peek = gw;
function dw() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: hw },
    exit: { strikethrough: pw }
  };
}
function fw() {
  return {
    handlers: { delete: Ua },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: uw
      }
    ]
  };
}
function hw(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function pw(e) {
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
function mw() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function gw() {
  return "~";
}
function xw(e) {
  return e.length;
}
function yw(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || xw, s = [], o = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], w = [];
    let y = -1;
    for (e[d].length > c && (c = e[d].length); ++y < e[d].length; ) {
      const k = bw(e[d][y]);
      if (n.alignDelimiters !== !1) {
        const N = r(k);
        w[y] = N, (l[y] === void 0 || N > l[y]) && (l[y] = N);
      }
      g.push(k);
    }
    o[d] = g, a[d] = w;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      s[f] = Wc(i[f]);
  else {
    const g = Wc(i);
    for (; ++f < c; )
      s[f] = g;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const g = s[f];
    let w = "", y = "";
    g === 99 ? (w = ":", y = ":") : g === 108 ? w = ":" : g === 114 && (y = ":");
    let k = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - w.length - y.length
    );
    const N = w + "-".repeat(k) + y;
    n.alignDelimiters !== !1 && (k = w.length + k + y.length, k > l[f] && (l[f] = k), m[f] = k), h[f] = N;
  }
  o.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < o.length; ) {
    const g = o[d], w = a[d], y = n.fillRows === !1 ? Math.max(1, o[d === 1 ? 0 : d].length) : c;
    f = -1;
    const k = [];
    for (; ++f < y; ) {
      const N = g[f] || "";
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
      n.delimiterStart !== !1 && !f && k.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && N === "") && (n.delimiterStart !== !1 || f) && k.push(" "), n.alignDelimiters !== !1 && k.push(M), k.push(N), n.alignDelimiters !== !1 && k.push(T), n.padding !== !1 && k.push(" "), (n.delimiterEnd !== !1 || f !== y - 1) && k.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? k.join("").replace(/ +$/, "") : k.join("")
    );
  }
  return p.join(`
`);
}
function bw(e) {
  return e == null ? "" : String(e);
}
function Wc(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function ww(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    vw
  );
  return r(), o;
}
function vw(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function kw(e, t) {
  return Uc(e, t.inConstruct, !0) && !Uc(e, t.notInConstruct, !1);
}
function Uc(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Hc(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && kw(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Nw(e, t) {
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
    const f = n.enter("codeIndented"), h = n.indentLines(s, Cw);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Nw(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function Cw(e, t, n) {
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
function Aw(e, t, n, i) {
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
function Pw(e) {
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
function Fr(e) {
  if (e === null || nt(e) || Cn(e))
    return 1;
  if (Jr(e))
    return 2;
}
function Or(e, t, n) {
  const i = Fr(e), r = Fr(t);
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
xh.peek = Ew;
function xh(e, t, n, i) {
  const r = Pw(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Or(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Di(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Or(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Di(f));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Ew(e, t, n) {
  return n.options.emphasis || "*";
}
function yh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), hh(e, s, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return o(l, f, d);
  }
}
const Dw = {};
function Ga(e, t) {
  const n = Dw, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return bh(e, i, r);
}
function bh(e, t, n) {
  if (Rw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Gc(e.children, t, n);
  }
  return Array.isArray(e) ? Gc(e, t, n) : "";
}
function Gc(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = bh(e[r], t, n);
  return i.join("");
}
function Rw(e) {
  return !!(e && typeof e == "object");
}
function Lw(e, t) {
  let n = !1;
  return yh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, vi;
  }), !!((!e.depth || e.depth < 3) && Ga(e) && (t.options.setext || n));
}
function Vw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Lw(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Di(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
wh.peek = Iw;
function wh(e) {
  return e.value || "";
}
function Iw() {
  return "<";
}
vh.peek = Fw;
function vh(e, t, n, i) {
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
function Fw() {
  return "!";
}
kh.peek = Ow;
function kh(e, t, n, i) {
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
function Ow() {
  return "!";
}
Nh.peek = $w;
function Nh(e, t, n) {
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
function $w() {
  return "`";
}
function Mh(e, t) {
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
Sh.peek = zw;
function Sh(e, t, n, i) {
  const r = Ha(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Mh(e, n)) {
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
function zw(e, t, n) {
  return Mh(e, n) ? "<" : "[";
}
Th.peek = Bw;
function Th(e, t, n, i) {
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
function Bw() {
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
function jw(e) {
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
function _w(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Ch(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Ww(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? _w(n) : qa(n);
  const a = e.ordered ? o === "." ? ")" : "." : jw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Ch(n) === o && d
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
function Uw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Hw(e, t, n, i) {
  const r = Uw(n);
  let s = n.bulletCurrent || qa(n);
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
function Gw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const qw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  to([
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
function Kw(e, t, n, i) {
  return (e.children.some(function(o) {
    return qw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Xw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Ah.peek = Yw;
function Ah(e, t, n, i) {
  const r = Xw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Or(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Di(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Or(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Di(f));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Yw(e, t, n) {
  return n.options.strong || "*";
}
function Qw(e, t, n, i) {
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
function Jw(e, t, n) {
  const i = (Ch(n) + (n.options.ruleSpaces ? " " : "")).repeat(Zw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Es = {
  blockquote: ww,
  break: Hc,
  code: Tw,
  definition: Aw,
  emphasis: xh,
  hardBreak: Hc,
  heading: Vw,
  html: wh,
  image: vh,
  imageReference: kh,
  inlineCode: Nh,
  link: Sh,
  linkReference: Th,
  list: Ww,
  listItem: Hw,
  paragraph: Gw,
  root: Kw,
  strong: Ah,
  text: Qw,
  thematicBreak: Jw
};
function ev() {
  return {
    enter: {
      table: tv,
      tableData: qc,
      tableHeader: qc,
      tableRow: iv
    },
    exit: {
      codeText: rv,
      table: nv,
      tableData: Fo,
      tableHeader: Fo,
      tableRow: Fo
    }
  };
}
function tv(e) {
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
function nv(e) {
  this.exit(e), this.data.inTable = void 0;
}
function iv(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Fo(e) {
  this.exit(e);
}
function qc(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function rv(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, ov));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function ov(e, t) {
  return t === "|" ? t : e;
}
function sv(e) {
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
    join: [av],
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
  function o(m, p, g, w) {
    const y = d(m, g, w), k = y[0];
    if (k) {
      let N = m.align ? m.align.length : 0, M = -1;
      if (!N)
        for (; ++M < y.length; )
          y[M].length > N && (N = y[M].length);
      for (; k.length < N; ) k.push("");
    }
    return c(y, m.align);
  }
  function a(m, p, g, w) {
    const y = f(m, g, w), k = c([y]);
    return k.slice(0, k.indexOf(`
`));
  }
  function l(m, p, g, w) {
    const y = g.enter("tableCell"), k = g.enter("phrasing"), N = g.containerPhrasing(m, {
      ...w,
      before: s,
      after: s
    });
    return k(), y(), N;
  }
  function c(m, p) {
    return yw(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, g) {
    const { children: w } = m;
    let y = -1;
    const k = [], N = p.enter("table");
    for (; ++y < w.length; )
      k[y] = f(w[y], p, g);
    return N(), k;
  }
  function f(m, p, g) {
    const { children: w } = m;
    let y = -1;
    const k = [], N = p.enter("tableRow");
    for (; ++y < w.length; )
      k[y] = l(w[y], m, p, g);
    return N(), k;
  }
  function h(m, p, g) {
    const w = Es.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return w;
    const y = [];
    let k = 0, N = w.indexOf("|");
    for (; N !== -1; ) {
      let M = N;
      for (; M > k && w.charCodeAt(M - 1) === 92; )
        M--;
      y.push(w.slice(k, N)), (N - M) % 2 === 0 && y.push("\\"), k = N, N = w.indexOf("|", N + 1);
    }
    return y.push(w.slice(k)), y.join("");
  }
}
function av(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && lv(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function lv(e, t) {
  let n = !1;
  return yh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, vi;
  }), !!((!e.depth || e.depth < 3) && Ga(e) && (t.options.setext || n));
}
function cv() {
  return {
    exit: {
      taskListCheckValueChecked: Kc,
      taskListCheckValueUnchecked: Kc,
      paragraph: dv
    }
  };
}
function uv() {
  return {
    handlers: { paragraph: fv },
    join: [hv]
  };
}
function Kc(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function dv(e) {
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
function fv(e, t, n, i) {
  if (!t || t.type !== "listItem" || Ph(t) !== e)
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
function hv(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Ph(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Ph(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function pv() {
  return [
    Bb(),
    aw(),
    dw(),
    ev(),
    cv()
  ];
}
function mv(e) {
  return {
    extensions: [
      jb(),
      lw(e),
      fw(),
      sv(e),
      uv()
    ]
  };
}
function vr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Xc = {}.hasOwnProperty;
function gv(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    xv(t, e[n]);
  return t;
}
function xv(e, t) {
  let n;
  for (n in t) {
    const r = (Xc.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Xc.call(r, o) || (r[o] = []);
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
  vr(e, 0, 0, i);
}
const bv = {
  tokenize: Sv,
  partial: !0
}, Eh = {
  tokenize: Tv,
  partial: !0
}, Dh = {
  tokenize: Cv,
  partial: !0
}, Rh = {
  tokenize: Av,
  partial: !0
}, wv = {
  tokenize: Pv,
  partial: !0
}, Lh = {
  name: "wwwAutolink",
  tokenize: Nv,
  previous: Ih
}, Vh = {
  name: "protocolAutolink",
  tokenize: Mv,
  previous: Fh
}, Gt = {
  name: "emailAutolink",
  tokenize: kv,
  previous: Oh
}, Vt = {};
function vv() {
  return {
    text: Vt
  };
}
let cn = 48;
for (; cn < 123; )
  Vt[cn] = Gt, cn++, cn === 58 ? cn = 65 : cn === 91 && (cn = 97);
Vt[43] = Gt;
Vt[45] = Gt;
Vt[46] = Gt;
Vt[95] = Gt;
Vt[72] = [Gt, Vh];
Vt[104] = [Gt, Vh];
Vt[87] = [Gt, Lh];
Vt[119] = [Gt, Lh];
function kv(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(f) {
    return !Ds(f) || !Oh.call(i, i.previous) || Ka(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ds(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(wv, d, c)(f) : f === 45 || f === 95 || Wa(f) ? (s = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return s && r && Ei(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Nv(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Ih.call(i, i.previous) || Ka(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(bv, e.attempt(Eh, e.attempt(Dh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function Mv(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(f) {
    return (f === 72 || f === 104) && Fh.call(i, i.previous) && !Ka(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Ei(f) && r.length < 5)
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
    return f === null || Ab(f) || nt(f) || Cn(f) || Jr(f) ? n(f) : e.attempt(Eh, e.attempt(Dh, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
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
    return c === 46 || c === 95 ? e.check(Rh, l, a)(c) : c === null || nt(c) || Cn(c) || c !== 45 && Jr(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Cv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Rh, t, s)(o) : o === null || nt(o) || Cn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function Av(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || nt(a) || Cn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || nt(a) || Cn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Ei(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Ei(a) ? (e.consume(a), o) : n(a);
  }
}
function Pv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Wa(s) ? n(s) : t(s);
  }
}
function Ih(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || nt(e);
}
function Fh(e) {
  return !Ei(e);
}
function Oh(e) {
  return !(e === 47 || Ds(e));
}
function Ds(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Wa(e);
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
function Ev(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function zt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return $t(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return $t(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Dv = {
  partial: !0,
  tokenize: Rv
};
function Rv(e, t, n) {
  return i;
  function i(s) {
    return $t(s) ? zt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || qn(s) ? t(s) : n(s);
  }
}
const Lv = {
  tokenize: jv,
  partial: !0
};
function Vv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: $v,
        continuation: {
          tokenize: zv
        },
        exit: Bv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ov
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Iv,
        resolveTo: Fv
      }
    }
  };
}
function Iv(e, t, n) {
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
    const c = Wi(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Fv(e, t) {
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
function Ov(e, t, n) {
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
      f === null || f === 91 || nt(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Wi(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return nt(f) || (o = !0), s++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), s++, c) : c(f);
  }
}
function $v(e, t, n) {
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
      p === null || p === 91 || nt(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Wi(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return nt(p) || (a = !0), o++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), zt(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function zv(e, t, n) {
  return e.check(Dv, t, e.attempt(Lv, t, n));
}
function Bv(e) {
  e.exit("gfmFootnoteDefinition");
}
function jv(e, t, n) {
  const i = this;
  return zt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function _v(e) {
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
            m && vr(h, h.length, 0, Ev(m, o.slice(c + 1, l), a)), vr(h, h.length, 0, [["exit", f, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", d, a]]), vr(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = Fr(c);
      if (p === 126)
        return f > 1 ? l(p) : (o.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const w = o.exit("strikethroughSequenceTemporary"), y = Fr(p);
      return w._open = !y || y === 2 && !!g, w._close = !g || g === 2 && !!y, a(p);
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
    Uv(this, t, n, i);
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
function Uv(e, t, n, i) {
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
function Hv(e, t) {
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
function Gv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: qv,
        resolveAll: Kv
      }
    }
  };
}
function qv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(v) {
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
    return B === P && i.parser.lazy[i.now().line] ? n(v) : B(v);
  }
  function l(v) {
    return e.enter("tableHead"), e.enter("tableRow"), c(v);
  }
  function c(v) {
    return v === 124 || (o = !0, s += 1), d(v);
  }
  function d(v) {
    return v === null ? n(v) : qn(v) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(v), e.exit("lineEnding"), m) : n(v) : $t(v) ? zt(e, d, "whitespace")(v) : (s += 1, o && (o = !1, r += 1), v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), o = !0, d) : (e.enter("data"), f(v)));
  }
  function f(v) {
    return v === null || v === 124 || nt(v) ? (e.exit("data"), d(v)) : (e.consume(v), v === 92 ? h : f);
  }
  function h(v) {
    return v === 92 || v === 124 ? (e.consume(v), f) : f(v);
  }
  function m(v) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(v) : (e.enter("tableDelimiterRow"), o = !1, $t(v) ? zt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(v) : p(v));
  }
  function p(v) {
    return v === 45 || v === 58 ? w(v) : v === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), g) : T(v);
  }
  function g(v) {
    return $t(v) ? zt(e, w, "whitespace")(v) : w(v);
  }
  function w(v) {
    return v === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), y) : v === 45 ? (s += 1, y(v)) : v === null || qn(v) ? M(v) : T(v);
  }
  function y(v) {
    return v === 45 ? (e.enter("tableDelimiterFiller"), k(v)) : T(v);
  }
  function k(v) {
    return v === 45 ? (e.consume(v), k) : v === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), N) : (e.exit("tableDelimiterFiller"), N(v));
  }
  function N(v) {
    return $t(v) ? zt(e, M, "whitespace")(v) : M(v);
  }
  function M(v) {
    return v === 124 ? p(v) : v === null || qn(v) ? !o || r !== s ? T(v) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(v)) : T(v);
  }
  function T(v) {
    return n(v);
  }
  function P(v) {
    return e.enter("tableRow"), C(v);
  }
  function C(v) {
    return v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), C) : v === null || qn(v) ? (e.exit("tableRow"), t(v)) : $t(v) ? zt(e, C, "whitespace")(v) : (e.enter("data"), S(v));
  }
  function S(v) {
    return v === null || v === 124 || nt(v) ? (e.exit("data"), C(v)) : (e.consume(v), v === 92 ? E : S);
  }
  function E(v) {
    return v === 92 || v === 124 ? (e.consume(v), S) : S(v);
  }
}
function Kv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Wv();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (Yc(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], f = ir(h, t, s, r, void 0, f), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], f = ir(h, t, s, r, void 0, f)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], f = ir(h, t, s, r, n, f)) : o[1] !== 0 && (f = ir(h, t, o, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Yc(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = Hv(t.events, n));
  }
  return e;
}
function ir(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Bn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Bn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Bn(t.events, n[2]), d = Bn(t.events, n[3]), f = {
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
  return r !== void 0 && (s.end = Object.assign({}, Bn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Yc(e, t, n, i, r) {
  const s = [], o = Bn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Bn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Xv = {
  name: "tasklistCheck",
  tokenize: Qv
};
function Yv() {
  return {
    text: {
      91: Xv
    }
  };
}
function Qv(e, t, n) {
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
    return nt(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return qn(l) ? t(l) : $t(l) ? e.check({
      tokenize: Zv
    }, t, n)(l) : n(l);
  }
}
function Zv(e, t, n) {
  return zt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Jv(e) {
  return gv([
    vv(),
    Vv(),
    _v(e),
    Gv(),
    Yv()
  ]);
}
const e2 = {};
function t2(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || e2, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Jv(n)), s.push(pv()), o.push(mv(n));
}
const n2 = ["img"], i2 = {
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
}, r2 = [t2];
function c4({ content: e, streaming: t = !1 }) {
  const n = Ee(
    () => /* @__PURE__ */ u(
      Xp,
      {
        skipHtml: !0,
        remarkPlugins: r2,
        disallowedElements: n2,
        components: i2,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ u("div", { className: $(t && "md-streaming"), children: n });
}
const o2 = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function s2(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Qc({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function u4({ spec: e }) {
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
        const i = s2(t);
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
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: o2[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Qc, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Qc, { children: `${e.params.length} setting${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: re(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function a2(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function d4({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = a2(e), c = e.provisional && n;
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
function f4(e) {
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
function h4({ designs: e, onChoose: t }) {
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
const l2 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, c2 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, he = Ys(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ b(
    "button",
    {
      ref: c,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        l2[t],
        t !== "accent" && "disabled:opacity-50",
        c2[n],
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
function Ui({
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
const u2 = pe.out;
function Rs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = ut(), a = ye(), l = F([]), [c, d] = I(null), f = e.findIndex((w) => w.value === n), h = f < 0 && n ? 0 : f, m = c ?? Math.max(h, 0), p = (w) => {
    const y = (w + e.length) % e.length;
    l.current[y]?.focus();
  }, g = (w) => {
    w !== n && (Mn("toggle"), i(w));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (w) => {
        w.currentTarget.contains(w.relatedTarget) || d(null);
      },
      className: $(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        s
      ),
      children: e.map((w, y) => /* @__PURE__ */ b(
        "button",
        {
          ref: (k) => {
            l.current[y] = k;
          },
          type: "button",
          role: "radio",
          "aria-checked": y === h,
          tabIndex: y === m ? 0 : -1,
          onFocus: () => d(y),
          onClick: () => g(w.value),
          onKeyDown: (k) => {
            if (k.key === "ArrowRight" || k.key === "ArrowDown") p(y + 1);
            else if (k.key === "ArrowLeft" || k.key === "ArrowUp") p(y - 1);
            else if (k.key === "Home") p(0);
            else if (k.key === "End") p(e.length - 1);
            else if (k.key === "Enter" || k.key === " ") g(w.value);
            else return;
            k.preventDefault();
          },
          className: $(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            r ? "px-2" : "px-2.5",
            y === h ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            y === h ? /* @__PURE__ */ u(
              J.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : te.settle, ease: u2 },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: w.label })
          ]
        },
        w.value
      ))
    }
  );
}
const d2 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], f2 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function p4(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function m4({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = I(""), [o, a] = I(null), [l, c] = I(""), [d, f] = I(null), [h, m] = I(null), p = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [w, y] = I(g?.id);
  if (g && w !== g.id && (y(g.id), s(""), f(null)), !g) return null;
  const k = o ?? g.unit, N = h === g.id || !!i, M = async (P) => {
    if (!(!t || N)) {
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
    P.preventDefault(), r.trim() && M({ size: r.trim(), unit: k, how: l || void 0 });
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
              disabled: N,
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
                  "aria-label": `${re(g.name)} in ${k === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: k === "in" ? "5/16" : "0",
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
              /* @__PURE__ */ u(Rs, { label: "Unit", options: d2, value: k, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Rs, { label: "Measured with", options: f2, value: l, onValueChange: c }),
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(he, { type: "submit", variant: "accent", size: "md", disabled: N || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ b(he, { className: "grow whitespace-nowrap", disabled: N, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(he, { className: "grow whitespace-nowrap", disabled: N, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
function g4(e) {
  const t = e.filter((n) => n.payload?.type === "tools" && n.payload.state === "open").pop();
  return t ? { ...t.payload, id: t.id } : null;
}
function h2(e) {
  return e.length === 0 ? "" : `Besides your ${e.length > 2 ? "printers" : e.join(" and ")}. `;
}
function x4({
  ask: e,
  onAnswer: t,
  wait: n
}) {
  const [i, r] = I([]), [s, o] = I(""), [a, l] = I(null), [c, d] = I(!1);
  if (!e) return null;
  const f = c || !!n, h = async (p) => {
    if (!(!t || f)) {
      d(!0), l(null);
      try {
        await t(e, p);
      } catch (g) {
        l(g instanceof Error ? g.message : String(g));
      } finally {
        d(!1);
      }
    }
  };
  return /* @__PURE__ */ b("form", { "aria-label": "What can you use for this?", onSubmit: (p) => {
    p.preventDefault(), h({ tools: e.offered.filter((g) => i.includes(g)), other: s.trim() });
  }, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-2.5 px-3.5 py-3", children: [
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-0.5", children: [
        /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] font-semibold text-ink", children: "What can you use for this?" }),
        /* @__PURE__ */ b("p", { className: "text-xs leading-[17px] text-muted", children: [
          h2(e.printers),
          "nurb asks this once."
        ] })
      ] }),
      t ? /* @__PURE__ */ b(X, { children: [
        /* @__PURE__ */ u("div", { className: "grid grid-cols-2 gap-x-2", children: e.offered.map((p) => /* @__PURE__ */ b("label", { className: "flex min-h-[30px] items-center gap-2.5 text-[13px] leading-[18px] text-ink-soft has-checked:font-medium has-checked:text-ink", children: [
          /* @__PURE__ */ b("span", { className: "relative grid size-4 shrink-0 place-items-center text-ground", children: [
            /* @__PURE__ */ u(
              "input",
              {
                type: "checkbox",
                className: "absolute inset-0 appearance-none rounded-[3px] border-[1.5px] border-panel-edge bg-ground checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                checked: i.includes(p),
                onChange: (g) => r(g.target.checked ? [...i, p] : i.filter((w) => w !== p))
              }
            ),
            i.includes(p) ? /* @__PURE__ */ u(q, { name: "check", className: "pointer-events-none relative size-3" }) : null
          ] }),
          p
        ] }, p)) }),
        /* @__PURE__ */ u(
          "input",
          {
            "aria-label": "Other tools you have",
            "aria-invalid": a ? !0 : void 0,
            autoComplete: "off",
            placeholder: "Something else, like a router",
            maxLength: 200,
            value: s,
            onChange: (p) => {
              o(p.target.value), l(null);
            },
            className: "h-8 w-full rounded-[4px] border border-line bg-ground px-2.5 text-[13px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
          }
        ),
        a ? /* @__PURE__ */ u("p", { role: "alert", className: "text-xs leading-[17px] text-fail", children: a }) : null
      ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent which tools you have, and it goes on from there." })
    ] }),
    t ? /* @__PURE__ */ b("div", { className: "flex flex-wrap items-center gap-2 border-t border-line-soft px-3.5 py-2.5", children: [
      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 text-xs leading-[17px] text-muted", children: n ?? "Saved in Settings" }),
      /* @__PURE__ */ u(he, { disabled: f, onClick: () => {
        h({ tools: [], skip: !0 });
      }, children: "Skip" }),
      /* @__PURE__ */ u(he, { type: "submit", variant: "ink", disabled: f, children: i.length || s.trim() ? "Use these" : "Just my printer" })
    ] }) : null
  ] });
}
const Oo = 1e4, Zc = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Jc = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function p2(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Kn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], d = Zc(n.count);
  for (let T = 0; T < n.count; T++) {
    const P = a[T] = Math.round(n.getX(T) * Oo), C = l[T] = Math.round(n.getY(T) * Oo), S = c[T] = Math.round(n.getZ(T) * Oo);
    let E = Jc(P, C, S) & d.length - 1;
    for (; d[E] >= 0; E = E + 1 & d.length - 1) {
      const v = d[E];
      if (a[v] === P && l[v] === C && c[v] === S) break;
    }
    d[E] < 0 && (d[E] = T), o[T] = d[E];
  }
  const f = Zc(r), h = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let w = 0;
  const y = (T, P) => {
    let C = Jc(o[T], o[P], 0) & f.length - 1;
    for (; f[C] >= 0; C = C + 1 & f.length - 1) {
      const S = f[C];
      if (o[h[S]] === o[T] && o[m[S]] === o[P]) break;
    }
    return C;
  }, k = [], N = (T, P) => k.push(n.getX(T), n.getY(T), n.getZ(T), n.getX(P), n.getY(P), n.getZ(P)), M = [0, 0, 0];
  for (let T = 0; T + 2 < r; T += 3) {
    for (let V = 0; V < 3; V++) M[V] = i ? i.getX(T + V) : T + V;
    const [P, C, S] = M;
    if (o[P] === o[C] || o[C] === o[S] || o[S] === o[P]) continue;
    const [E, v, z] = [n.getX(S) - n.getX(C), n.getY(S) - n.getY(C), n.getZ(S) - n.getZ(C)], [H, B, oe] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)];
    let [j, ie, Y] = [v * oe - z * B, z * H - E * oe, E * B - v * H];
    const G = Math.sqrt(j * j + ie * ie + Y * Y);
    G > 0 && ([j, ie, Y] = [j / G, ie / G, Y / G]);
    for (let V = 0; V < 3; V++) {
      const [Q, se] = [M[V], M[(V + 1) % 3]], me = f[y(se, Q)];
      if (me >= 0 && g[me]) {
        j * p[me * 3] + ie * p[me * 3 + 1] + Y * p[me * 3 + 2] <= s && N(Q, se), g[me] = 0;
        continue;
      }
      const it = y(Q, se);
      f[it] >= 0 || (f[it] = w, h[w] = Q, m[w] = se, p.set([j, ie, Y], w * 3), g[w++] = 1);
    }
  }
  for (let T = 0; T < w; T++) g[T] && N(h[T], m[T]);
  return new Float32Array(k);
}
const Ri = 256, m2 = Ri * 8, eu = /* @__PURE__ */ new WeakMap();
function g2(e) {
  const t = eu.get(e);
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
  return eu.set(e, r), r;
}
function tu(e, t, { origin: n, direction: i }) {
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
function x2(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < m2 * 3) return Se.prototype.raycast.call(this, e, t);
  const r = g2(n), s = new Yp().copy(e.ray).applyMatrix4(new Zn().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!tu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && tu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Ri * 3, count: (l / 6 + 1 - c) * Ri * 3 }, Se.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Fe = {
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
}, Ls = [Fe.part, 15131096, 5212803, 9202334, 5991296, 12159594], $r = () => Sn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Fe.stage, gridMinor: Fe.gridMinor, gridMajor: Fe.gridMajor, gridBorder: Fe.gridBorder }, y2 = { fail: 0.4, warn: 0.38 }, b2 = 0.62, w2 = 25, $h = (e, t) => e === "fail" ? t.fail : t.warn, rr = (e, t) => {
  const n = new En();
  return n.setAttribute("position", new Dn(new Float32Array(e), 3)), new ki(n, t);
};
function v2([e, t], n = 10) {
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
  ], f = $r(), h = new Pe();
  return h.add(
    rr(a, new Zt({ color: f.gridMinor, toneMapped: !1 })),
    rr(l, new Zt({ color: f.gridMajor, toneMapped: !1 })),
    rr(d, new Zt({ color: f.gridBorder, toneMapped: !1 })),
    rr(c, new Zt({ color: Fe.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function k2(e) {
  const t = new Pe(), n = new We({ color: $r().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new Se(new Hr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const or = 1.2;
function N2(e) {
  const t = new Se(
    new rd(1, or, or),
    new We({ color: Fe.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + or * 2, or / 2), t;
}
const zh = (e) => {
  const t = e.getSize(new L());
  return Math.max(t.x, t.y, t.z) || 10;
}, nu = [0.8, 0.64];
function io(e, t, n) {
  const i = n.getCenter(new L()), r = zh(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new L(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const s = Math.tan(e.fov * Math.PI / 180 / 2), o = new L().setFromMatrixColumn(e.matrixWorld, 0), a = new L().setFromMatrixColumn(e.matrixWorld, 1), l = new L().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new L();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(o)) / (s * e.aspect * nu[0]),
      h + Math.abs(d.dot(a)) / (s * nu[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function M2(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Bh(e, t, n) {
  const i = zh(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function jh(e, t) {
  return e.updateMatrixWorld(), new tm().setFromProjectionMatrix(
    new Zn().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const S2 = /^color-([0-9a-f]{6})-/, T2 = /^piece-\d+-1$/, C2 = /^hardware-(brass|steel|rubber|bulb)$/, Xa = (e) => C2.test(e), qe = (e) => e === "context" || Xa(e);
function _h(e) {
  const t = S2.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const A2 = /^body-\d+-(\d+)$/, Vs = (e) => e.userData.color;
function P2(e) {
  const t = e.filter(({ paint: o }) => !qe(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => _h(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || qe(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Ls.length : a.index % 2;
    const l = A2.exec(o);
    return l ? Number(l[1]) % Ls.length : null;
  });
}
const E2 = 1.15, D2 = (e) => new Nn().setPositions(p2(e, w2)), Wh = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, nm).l < 0.2, R2 = 0.42;
function Is(e, t = R2) {
  const n = new kn(e);
  return Wh(n) ? n.lerp(new kn(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function L2(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), s = P2(r), o = new Pe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const m = new id({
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
    const p = new Se(h, m);
    p.raycast = x2;
    for (const w of [].concat(c.material)) w.dispose();
    p.name = d, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), f && (p.userData.piece = f), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (w) => {
      a.has(h) || a.set(h, D2(h)), p.add(new kt(a.get(h), new Jt({ color: w, linewidth: E2, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Xa(d)) {
      const w = d === "hardware-bulb", y = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : w ? n.bulb : n.steel;
      m.color.setHex(y), m.roughness = d === "hardware-rubber" ? 0.8 : 0.45, w ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Is(y));
      const k = new Se(
        h,
        new We({ color: y, transparent: !0, opacity: 0.35, depthFunc: Qp, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      k.renderOrder = 2, p.add(k);
    } else if (d === "context")
      m.color.setHex(n.context), m.transparent = !0, m.opacity = V2, m.side = Pn;
    else {
      const w = s[l], y = _h(d) ?? (d === "text" ? n.text : T2.test(d) ? n.pieceAlt : w !== null ? Ls[w] : n.part);
      p.userData.color = y, m.color.setHex(y), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Is(y));
    }
  }
  return o;
}
const V2 = 0.9, I2 = 0.16;
function iu(e, t) {
  for (const n of Gi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? I2 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Hi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !qe(t.name));
function F2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Hi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function O2(e, t) {
  for (const n of Hi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Uh = (e, t) => Hi(e).filter((n) => n.visible && n.userData.piece.index === t), $2 = 0.06, z2 = 0.25, sr = 1e-3;
function B2(e, t) {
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
const j2 = (e, t) => e.lo[0] < t.hi[0] - sr && t.lo[0] < e.hi[0] - sr && e.lo[1] < t.hi[1] - sr && t.lo[1] < e.hi[1] - sr, ru = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Hh(e, t, n = [0, 0, 1]) {
  const i = Hi(e), r = new L(...n).normalize(), s = new L().crossVectors(r, Math.abs(r.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), o = [s, new L().crossVectors(r, s), r], a = B2(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((w) => w.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((w) => w.hi[g]))), f = $2 * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, w], [y, k]) => w.lo[2] - k.lo[2] || ru(k) - ru(w) || g - y
  ), m = /* @__PURE__ */ new Map();
  for (const [g, w] of h) {
    let y = 0;
    for (const [k, N] of m) {
      const M = a.get(k);
      j2(w, M) && (y = Math.max(y, M.hi[2] + N + f - w.lo[2]));
    }
    m.set(g, y);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const w = g.userData.piece.index, y = a.get(w), k = [0, 1].map((N) => ((y.lo[N] + y.hi[N]) / 2 - p[N]) * z2);
    g.position.copy(o[0]).multiplyScalar(k[0]).addScaledVector(o[1], k[1]).addScaledVector(r, m.get(w)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function ou(e, t, n, i) {
  const s = t.intersectObjects(Gi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const _2 = 5592405, W2 = 0.75;
function U2(e, t) {
  for (const n of Hi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? _2 : 0);
    for (const r of n.children) r instanceof kt && r.material.color.copy(Is(Vs(n), i ? W2 : void 0));
  }
}
const Gi = (e) => e.children.filter((t) => t.isMesh && !qe(t.name) && t.name !== "target");
function H2(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Bt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Bt();
  for (const a of Gi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new L()), s = new L(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Nr()) : new Nr();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function zr(e, t = !1) {
  const n = new Bt(), i = new L();
  for (const r of Gi(e)) {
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
const su = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Jp
};
function G2(e, t) {
  const n = new We({
    ...su,
    clippingPlanes: [t],
    side: Zp,
    stencilFail: co,
    stencilZFail: co,
    stencilZPass: co
  }), i = new We({
    ...su,
    clippingPlanes: [t],
    side: em,
    stencilFail: uo,
    stencilZFail: uo,
    stencilZPass: uo
  });
  return [n, i].map((r) => new Se(e.geometry, r));
}
function q2(e, t, n, i) {
  const r = new En();
  r.setAttribute("position", new Dn(new Float32Array(e), 3));
  const s = new We({
    color: $h(t, i),
    transparent: !0,
    opacity: y2[t],
    side: Pn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Se(r, s);
}
function K2(e, t, n) {
  const i = new En();
  i.setAttribute("position", new Dn(new Float32Array(e), 3));
  const r = new ki(
    new Qs(i, 1),
    new Zt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function X2(e, t, n, i, r) {
  const s = [];
  for (let f = 0; f + 5 < e.length; f += 3) s.push(...e.slice(f, f + 6));
  const o = new En();
  o.setAttribute("position", new Dn(new Float32Array(s), 3));
  const a = new Pe(), l = new ki(o, new Zt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new ki(
    o,
    new Zt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Se(new Ii(1, 12, 8), new We({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
const $o = { color: Fe.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function Y2(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new Se(new Ii(1, 12, 8), new We({ ...$o, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let d = 0; d < e.length; d += 9) l.push(...e.subarray(d, d + 6));
    const c = new kt(new Nn().setPositions(l), new Jt({ ...$o, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new En();
  o.setAttribute("position", new Dn(e.slice(), 3));
  const a = new Se(o, new We({ ...$o, opacity: s, side: Pn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function Q2(e, t, n) {
  const i = new Pe(), r = (a, l, c, d) => {
    if (!a.length) return;
    const f = new kt(new Nn().setPositions(a), new Jt({ color: l, linewidth: c, opacity: d, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    f.renderOrder = 996, i.add(f);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Sn() ? 10135221 : 4871523, 1.75, 1), r(o, Fe.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Ya(e[a].toArray(), "fail", n, Fe));
  return i;
}
function Z2(e, t, n, i) {
  const r = new Pe();
  if (e.length === 0) return r;
  const s = new Ii(1, 12, 8), o = new We({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Se(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new En();
    c.setAttribute("position", new Dn(new Float32Array([...a, ...l]), 3));
    const d = new ki(
      c,
      new Zt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Ya(e, t, n, i) {
  const r = new We({ color: $h(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new Se(new Ii(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const J2 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ne(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), J2(n.material));
  });
}
function Fs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function Gh(e, t, n, i = new Zn()) {
  if ("axis" in e) {
    const r = new L(...e.origin);
    return i.makeRotationAxis(new L(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function ek(e, t) {
  const n = new Zn();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Fs(t.track, i) : -1;
    t && r >= 0 ? Gh(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function ro(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function tk(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(ro) ? "mm" : "°";
}
function nk(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && ro(a)) {
    const l = a[0], c = a[a.length - 1], d = new L(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), m = new vt((f.x - h.x) * s / 2, (h.y - f.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new vt(Math.min(260, s * 0.45), 0);
}
function ik(e, t) {
  const n = au(e, t.children.filter((i) => !qe(i.name)));
  return n.path.length ? n : au(e, t.children);
}
function au(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? Fs(e, m) >= 0 : Fs(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (w, y) => new L().fromBufferAttribute(p, y * g));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new L()).divideScalar(l.length), d = new L();
    if ("axis" in e) {
      const m = new L(...e.axis).normalize(), p = new L(...e.origin), g = (N) => N.clone().sub(p).addScaledVector(m, -N.clone().sub(p).dot(m)), w = Math.max(...l.map((N) => g(N).length()));
      let y = g(c);
      y.length() < w * 0.05 && (y = g(l.reduce((N, M) => g(M).length() > g(N).length() ? M : N)));
      const k = l.map((N) => N.clone().sub(p).dot(m));
      d.copy(p).addScaledVector(m, (Math.min(...k) + Math.max(...k)) / 2).addScaledVector(y.normalize(), w * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], g = new L(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      ro(m) && g.length() ? (g.normalize(), d.copy(c).addScaledVector(g, Math.max(...l.map((w) => w.clone().sub(c).dot(g))) * 1.1)) : d.copy(l.reduce((w, y) => y.distanceTo(c) > w.distanceTo(c) ? y : w)).sub(c).multiplyScalar(1.05).add(c);
    }
    const f = e.positions.map((m, p) => d.clone().applyMatrix4(Gh(e, p, o))), h = f.reduce((m, p, g) => g ? m + p.distanceTo(f[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: f, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function rk(e, t, n, i) {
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
const ok = (e) => "matrices" in e && e.matrices.every(ro);
function sk({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = F({ handle: null, tag: null }), o = F(null), a = F(!1), [l, c] = I(!1), d = () => {
    o.current = null, c(!1);
  }, f = (w) => (y) => {
    s.current[w] = y, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = ok(t), m = tk(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
          const y = i()[n], k = w.currentTarget.offsetParent?.getBoundingClientRect();
          !y || !k || (w.currentTarget.setPointerCapture(w.pointerId), o.current = { id: w.pointerId, dx: y.x - (w.clientX - k.left), dy: y.y - (w.clientY - k.top), frame: n }, c(!0));
        },
        onPointerMove: (w) => {
          w.stopPropagation();
          const y = o.current, k = w.currentTarget.offsetParent?.getBoundingClientRect();
          if (!y || y.id !== w.pointerId || !k) return;
          const N = rk(i(), y.frame, w.clientX - k.left + y.dx, w.clientY - k.top + y.dy);
          N !== y.frame && (y.frame = N, a.current = !0, r(N));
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
const Qa = 5e3, zo = 1e4, Bo = /* @__PURE__ */ new WeakMap();
function oi(e) {
  if (Bo.has(e)) return Bo.get(e);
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
  return Bo.set(e, n), n;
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
const Ke = (e, t) => new L(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function qh(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [w, y] = [p - n, g - i], k = w * w + y * y;
    r += w * w, s += w * y, o += y * y, a += w * k, l += y * k;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [d, f] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(d * d + f * f + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - d, g - i - f) - h)));
  return { x: d + n, y: f + i, r: h, off: m };
}
function ak(e) {
  const t = e.length / 9;
  if (t > Qa) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let M = 0; M < t; M++) {
    const [T, P, C] = [Ke(e, M * 3), Ke(e, M * 3 + 1), Ke(e, M * 3 + 2)], S = P.sub(T).cross(C.sub(T));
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
    const T = Ke(e, M);
    d.push([T.dot(l), T.dot(c)]), f = Math.min(f, T.dot(o)), h = Math.max(h, T.dot(o));
  }
  const m = qh(d);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(d.map(([M, T]) => Math.round(Math.atan2(T - m.y, M - m.x) * 18e3 / Math.PI) / 100))].sort((M, T) => M - T);
  if (p.length < 4) return null;
  const g = p.map((M, T) => (p[(T + 1) % p.length] - M + 360) % 360 || 360).sort((M, T) => T - M), w = g[0] < 60 && g[0] < g[1] * 1.8, y = Ke(e, 0).add(Ke(e, 1)).add(Ke(e, 2)).divideScalar(3), k = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), N = y.sub(k);
  return N.addScaledVector(o, -N.dot(o)), { axis: o, foot: k, radius: m.r, hollow: n[0].dot(N) < 0, lo: f, hi: h, turn: w ? 360 : 360 - g[0], step: w ? g[0] : g[1] };
}
function ti(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Qa ? null : ak(ei(e, t.faces[n]))), t.round.get(n);
}
const Kh = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, et = (e) => [e.x, e.y, e.z], wt = (e) => `${Math.round(e.x * zo)},${Math.round(e.y * zo)},${Math.round(e.z * zo)}`;
function Xh(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [Ke(e, n * 3), Ke(e, n * 3 + 1), Ke(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(wt);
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
function lk(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const m of h) n.set(wt(m), [...n.get(wt(m)) ?? [], h]);
  const i = (h, m) => {
    const p = (n.get(wt(h)) ?? []).filter((y) => y !== m);
    if (p.length !== 1) return null;
    const [g, w] = p[0];
    return wt(g) === wt(h) ? [g, w] : [w, g];
  }, r = ([h, m]) => m.clone().sub(h).normalize(), s = (h, m) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(m))))) * 180 / Math.PI, o = ([h, m]) => h.distanceTo(m), a = ([h, m]) => [m, h], l = [t, a(t)].some((h) => {
    const m = i(h[1], t);
    return !!m && s(h, m) > 0.3 && s(h, m) < 25 && o(m) < o(h) * 3 && o(h) < o(m) * 3;
  }), c = (h) => {
    const m = [];
    let p = t, g = h;
    for (let w = 0; w < e.length; w++) {
      const y = (n.get(wt(g[1])) ?? []).filter((M) => M !== p), k = i(g[1], p);
      if (!k || y[0] === t) break;
      const N = s(g, k);
      if (l ? N > 25 || o(k) > o(g) * 3 : N > 0.5) break;
      m.push(k[1]), p = y[0], g = k;
    }
    return m;
  }, d = c(t);
  return { points: l && d.length > 0 && wt(d[d.length - 1]) === wt(t[0]) ? [t[0], t[1], ...d] : [...c(a(t)).reverse(), t[0], t[1], ...d], curved: l };
}
const jn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...et(e[n]), ...et(t), ...et(t)]) : [0, 1, 2].flatMap(() => et(e[0]))), lu = (e) => e[0].distanceTo(e[e.length - 1]);
function Li(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: et(n.clone().applyMatrix4(e.matrix)), normal: et(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, d = (y) => et(y.clone().applyMatrix4(e.matrix)), f = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: jn([n]) }), h = oi(o);
  if (!h) return f();
  const m = h.of[t];
  if (m === void 0 || h.faces[m].length > Qa) return f();
  const p = ei(o, h.faces[m]);
  if (r > 0) {
    let y = null;
    h.border.has(m) || h.border.set(m, Xh(p));
    const k = h.border.get(m);
    for (const N of k) {
      const M = Os(N, n).distanceTo(n);
      M <= r && (!y || M < y.far) && (y = { line: N, far: M });
    }
    if (y) {
      const { points: N, curved: M } = lk(k, y.line), T = [N[0], N[N.length - 1]].find((Y) => Y.distanceTo(n) <= r), P = wt(N[0]) === wt(N[N.length - 1]);
      if (T && !P && lu(N) > r * 3)
        return { feature: { ...c, kind: "corner", at: d(T) }, mesh: e, shape: jn([T]) };
      if (!M) return { feature: { ...c, kind: "edge", length: lu(N) }, mesh: e, shape: jn(N) };
      const [C, S, E] = [N[0], N[Math.floor(N.length / 3)], N[Math.floor(N.length * 2 / 3)]], v = S.clone().sub(C).cross(E.clone().sub(C)).normalize(), z = S.clone().sub(C).normalize(), H = new L().crossVectors(v, z), B = v.lengthSq() ? qh(N.map((Y) => [Y.dot(z), Y.dot(H)])) : null, oe = N.every((Y) => Math.abs(Y.clone().sub(C).dot(v)) < 0.01), j = Math.max(...N.slice(1).map((Y, G) => Y.distanceTo(N[G]))), ie = N.slice(1).reduce((Y, G, V) => Y + G.distanceTo(N[V]), 0);
      if (B && oe && B.off < 5e-3 + B.r * 5e-4) {
        const Y = z.clone().multiplyScalar(B.x).addScaledVector(H, B.y).addScaledVector(v, C.dot(v)), G = B.r - Math.sqrt(Math.max(0, B.r ** 2 - (j / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: B.r * 2, axis: et(v.transformDirection(e.matrix)), center: d(Y), slack: G },
          mesh: e,
          shape: jn(N)
        };
      }
      return { feature: { ...c, kind: "arc", length: ie, slack: j / 8 }, mesh: e, shape: jn(N) };
    }
  }
  const g = ti(o, h, m);
  if (g) {
    const y = h.faces.flatMap((P, C) => {
      const S = ti(o, h, C);
      return S && Kh(g, S) && S.lo < g.hi - 0.01 && S.hi > g.lo + 0.01 ? [{ i: C, other: S }] : [];
    }), N = Math.min(360, y.reduce((P, C) => P + C.other.turn, 0)) > 350, [M, T] = [Math.min(...y.map((P) => P.other.lo)), Math.max(...y.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? N ? "hole" : "groove" : N ? "post" : "round",
        across: g.radius * 2,
        length: T - M,
        axis: et(g.axis.clone().transformDirection(e.matrix)),
        center: d(g.foot.clone().addScaledVector(g.axis, (M + T) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: y.length > 1 ? ei(o, y.flatMap((P) => h.faces[P.i])) : p
    };
  }
  let w = !0;
  for (let y = 0; w && y < p.length / 3; y++) w = Math.abs(Ke(p, y).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: w ? "face" : "curved", slack: w ? 0 : 0.1 }, mesh: e, shape: p };
}
function ck({ feature: e, mesh: t }) {
  const n = new L(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: jn([n]) };
}
function uk(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = oi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, d) => {
      const f = ti(o.geometry, l, d);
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
  const r = e.at(i.far, new L()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Li(i.mesh, i.triangle, r, new L(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: et(e.direction.clone().negate()) } }, far: i.far } : null;
}
function dk(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = oi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, d) => {
      const f = l.has(d) ? null : ti(o.geometry, a, d);
      if (!f || Math.abs(f.radius * 2 - i) > 0.01) return;
      const h = ei(o.geometry, c.slice(0, 1)), m = Ke(h, 0).add(Ke(h, 1)).add(Ke(h, 2)).divideScalar(3), p = Li(o, c[0], m, new L(0, 0, 1), 0);
      a.faces.forEach((w, y) => {
        const k = ti(o.geometry, a, y);
        k && Kh(f, k) && k.lo < f.hi - 0.01 && k.hi > f.lo + 0.01 && l.add(y);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const fk = new L(), hk = new L();
function pk(e, t, n, i) {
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
function cu(e, t, n) {
  const i = n.getNormal(new L());
  if (!i.lengthSq()) return null;
  const [r, s] = [fk.copy(e).sub(n.a).dot(i), hk.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function mk(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const d = l.distanceTo(c);
    d < (s?.far ?? n) && (s = { far: d, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let f = 0; f < 3; f++) o(...pk(i[l], i[(l + 1) % 3], r[f], r[(f + 1) % 3]));
    const [c, d] = [cu(i[l], i[(l + 1) % 3], t), cu(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), d && o(d, d);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new L()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new L()), l);
  return s;
}
function uu(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => Ke(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new od(r, s, o), lo: et(a), hi: et(l) };
  });
}
const du = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function gk(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [uu(e.shape, e.mesh.matrix), uu(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: du(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      du(a, c) >= o.far ** 2 || (o = mk(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: et(o.from), to: et(o.to) };
}
function xk(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new L(...i.at).distanceTo(new L(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, d) => c === t.shape[d]), a = o ? { mm: s, from: i.at, to: r.at } : gk(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new L(...i.axis);
    if (Math.abs(c.dot(new L(...r.axis))) > 0.9999) {
      const d = new L(...r.center).sub(new L(...i.center));
      l.centers = d.addScaledVector(c, -d.dot(c)).length();
    }
  }
  return l;
}
const yk = 20, bk = 40, fu = 1.8, wk = 60, jo = (e) => [e.x, e.y, e.z];
function hu(e, t, n, i) {
  const r = oi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = ti(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = ei(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new L().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function vk(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new L(), new L(), new L()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, d = l.geometry.getAttribute("position");
    if (!c) continue;
    const f = l === t ? oi(t.geometry)?.of : void 0;
    for (let h = 0; h < c.count / 3; h++) {
      if (f && f[h] === f[n]) continue;
      a.forEach((k, N) => k.fromBufferAttribute(d, c.getX(h * 3 + N)));
      const m = a.filter((k) => !o(k, r) && !o(k, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = hu(t, n, i, p), w = hu(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(w.normal)))) * 180 / Math.PI >= (g.sure && w.sure ? yk : bk) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function kk(e, t, n, i, r, s) {
  const o = oi(t.geometry);
  if (!o) return null;
  const a = (p, g, w, y = !1) => ({
    found: w,
    spot: { id: `${t.uuid}:${w.shape.slice(0, 9).join()}`, kind: p, at: jo(g), normal: jo(r), shown: jo(g.clone().applyMatrix4(t.matrix)), tight: y }
  }), l = Li(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [w, y] = [0, 3].map((M) => new L().fromArray(l.shape, g + M)), k = Os([w, y], i), N = k.distanceTo(i);
      (!p || N < p.far) && (p = { at: k, a: w, b: y, far: N });
    }
    if (p && vk(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Li(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const d = o.faces[o.of[n]], f = Xh(ei(t.geometry, d)), h = (p) => f.reduce((g, w) => Math.min(g, Os(w, p).distanceTo(p)), 1 / 0);
  if (h(i) >= fu) return a("hole", i.clone(), c);
  const m = Math.ceil(d.length / wk);
  for (let p = 0; p < d.length; p += m) {
    const [g, w, y] = [0, 3, 6].map((k) => new L().fromArray(c.shape, p * 9 + k));
    if (h(g.add(w).add(y).divideScalar(3)) >= fu) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function y4(e, t, n) {
  const i = new Qo().setFromQuaternion(new Nr().setFromUnitVectors(new L(0, 0, 1), new L(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const Nk = 2;
function Mk(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new L(), new L(), new L()];
  for (const h of e) {
    h.updateMatrix();
    const m = h.geometry.getAttribute("position"), p = h.geometry.index, g = p ? p.count : m.count;
    for (let w = 0; w < g; w += 3) {
      let y = 0;
      for (let k = 0; k < 3; k++) {
        const N = l[k].fromBufferAttribute(m, p ? p.getX(w + k) : w + k).applyMatrix4(h.matrix).dot(r) - o;
        if (N > 0.02) return null;
        N > -0.02 && y++;
      }
      if (y === 3) for (const k of l) a.push(k.x, k.y, k.z);
    }
  }
  if (Sk(a, r)) return null;
  const c = n.matrix.clone().invert(), d = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new L(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(d, h);
  const { piece: f } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: f?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: d
  };
}
function Sk(e, t) {
  if (!e.length) return !0;
  const n = new L().crossVectors(t, Math.abs(t.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), i = new L().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const d = new L(e[c], e[c + 1], e[c + 2]), f = d.dot(n) * s + d.dot(i) * o;
      a = Math.min(a, f), l = Math.max(l, f);
    }
    if (l - a < Nk) return !0;
  }
  return !1;
}
function pu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Tk(e, t, n) {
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
    const [g, w] = p.map(([k, N]) => ({ clientX: k * innerWidth, clientY: N * innerHeight }));
    if (m) {
      if (![g, w].every((k) => document.elementFromPoint(k.clientX, k.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const y = pu(g, w);
    a && !m && l(a, y), a = y;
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
    const p = pu(m[0], m[1]);
    s && h.type === "touchmove" && l(s, p), s = p;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = h, w = { x: m, y: p, span: g };
    h.type === "gesturechange" && o && !s && l(o, w), o = h.type === "gestureend" ? null : w;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class Ck extends bm {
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
  hasTouchPair() {
    return this._pointers.length >= 2;
  }
  stopMotion() {
    this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0), this._scale = 1;
  }
}
const Yt = 8;
function Ak(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(Yt, Math.min(m, n.width - Yt - t.width)), a = e.top - s - Yt, l = n.height - e.bottom - s - Yt, [c, d] = r ? [a, l] : [l, a], f = t.height > c && d > c ? !r : r, h = f ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...f ? { bottom: Math.max(Yt, n.height - e.top + s) } : { top: Math.max(Yt, e.bottom + s) },
    maxWidth: n.width - 2 * Yt,
    maxHeight: Math.max(0, Math.min(h, n.height - 2 * Yt))
  };
}
function Yh(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Ge(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, d = t.current?.getBoundingClientRect();
      if (!c || !d) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const f = getComputedStyle(c), [h, m] = [f.maxWidth, f.maxHeight].map((w) => parseFloat(w) || 1 / 0), p = Ak(
        d,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
      ), g = (w) => w === void 0 ? "auto" : `${w}px`;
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
const Pk = pe.out;
function oo({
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
  const [p, g] = I(!1), [w, y] = I(""), k = F(null), N = F(null), M = F(null), T = ut(), P = F(h);
  P.current = h, _(() => {
    P.current?.(p), p || y("");
  }, [p]);
  const C = w.trim().toLowerCase(), S = C ? t.filter((E) => typeof E.label == "string" && E.label.toLowerCase().includes(C)) : t;
  return Yh(N, M, p, { align: n, above: i, gap: r }), Ge(() => {
    const E = N.current, v = p && m ? E?.querySelector("[aria-checked=true]") : null;
    E && v && v.offsetTop + 3 * v.offsetHeight > E.clientHeight && (E.scrollTop = v.offsetTop - (E.clientHeight - v.offsetHeight) / 2);
  }, [p]), _(() => {
    if (!p) return;
    const E = (z) => {
      const H = z.target;
      !k.current?.contains(H) && !N.current?.contains(H) && g(!1);
    }, v = (z) => {
      z.key === "Escape" && (g(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", E), document.addEventListener("keydown", v), () => {
      document.removeEventListener("pointerdown", E), document.removeEventListener("keydown", v);
    };
  }, [p]), /* @__PURE__ */ b("div", { ref: k, className: $("relative", s), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": T,
        disabled: d,
        onClick: (E) => {
          E.preventDefault(), E.stopPropagation(), g((v) => !v);
        },
        onKeyDown: (E) => {
          if ((E.key !== "Escape" || p) && E.stopPropagation(), E.key === "Escape" && g(!1), E.key === "Tab" && !E.shiftKey && p) {
            const v = mu(N.current)[0];
            if (!v) return;
            E.preventDefault(), v.focus({ preventScroll: !0 });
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
    Jh(
      /* @__PURE__ */ u(ze, { children: p ? /* @__PURE__ */ b(
        Zh,
        {
          id: T,
          ref: N,
          onKeyDown: (E) => {
            const v = mu(N.current);
            if (E.key === "ArrowDown" || E.key === "ArrowUp") {
              E.preventDefault();
              const z = v.indexOf(document.activeElement);
              return v[(z + (E.key === "ArrowDown" ? 1 : -1) + v.length) % v.length]?.focus();
            }
            E.key === "Tab" && document.activeElement === (E.shiftKey ? v[0] : v[v.length - 1]) && (M.current?.focus({ preventScroll: !0 }), E.shiftKey ? E.preventDefault() : g(!1));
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
                  ref: Ek,
                  value: w,
                  onChange: (E) => y(E.target.value),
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
              $s,
              {
                items: S,
                onPick: (E) => {
                  E.onSelect(), E.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ u(
              $s,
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
function Qh() {
  const [e, t] = I(null), [n, i] = I(), r = F(null), s = ut();
  Ge(() => {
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
  }, a = Jh(
    /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(
      Zh,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          $s,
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
function $s({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ b(Xs, { children: [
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
function Zh({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = U1();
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
      transition: { duration: te.tick, ease: Pk },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function Ek(e) {
  e?.focus({ preventScroll: !0 });
}
const mu = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function Jh(e) {
  return typeof document < "u" ? ld(e, document.body) : e;
}
const je = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, ep = Object.keys(je);
function On(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = je[e].map((f, h) => f + a * n[h] + l * i[h]), d = ep.filter((f) => je[f].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: d, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Dk = [
  On("Front", "rotateY(0deg)", je.Right, je.Top),
  On("Right", "rotateY(90deg)", je.Back, je.Top),
  On("Back", "rotateY(180deg)", je.Left, je.Top),
  On("Left", "rotateY(-90deg)", je.Front, je.Top),
  On("Top", "rotateX(90deg)", je.Right, je.Back),
  On("Bottom", "rotateX(-90deg)", je.Right, je.Front)
];
function Rk(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Lk({ onSave: e, onClose: t }) {
  const [n, i] = I(""), [r, s] = I(!1), [o, a] = I(null);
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
            ref: Vk,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ b("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(he, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(he, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const Vk = (e) => e?.focus({ preventScroll: !0 });
function Ik({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = I(""), [c, d] = I(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ b(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Dk.map(({ name: h, rotation: m, cells: p }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: w, center: y }) => /* @__PURE__ */ u(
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
            oo,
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
                ...ep.map((h, m) => ({ label: h, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(je[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ u(Lk, { onSave: s, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const tp = (e, t) => Math.min(e / 5, t / 110);
function Fk(e, t, n) {
  const i = e.diameter / 2, r = tp(i, n);
  return [-1, 1].map((s) => {
    const o = new L().setComponent(e.axis, s), a = new Se(
      new im(i - r / 2, i + r / 2, 96),
      new We({
        toneMapped: !1,
        color: 1517367,
        side: Pn,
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
function Ok(e, t, n, i) {
  const r = e.filter(({ axis: s, center: o, depth: a, diameter: l }) => {
    const c = t.clone().sub(new L(...o)), d = Math.abs(c.getComponent(s)), f = c.setComponent(s, 0), h = l / 2, m = tp(h, i);
    return Math.abs(f.length() - h) > m ? !1 : Math.abs(n.getComponent(s)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= m && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const $k = 5088255, zs = () => Sn() ? 7189503 : 2847945, Bs = 9226495, gu = 1.5, un = Math.PI / 180, zk = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function Bk({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Ii(t / 2, 24, 16);
  if (e === "cylinder") return new rm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, d]) => new vt(c, d));
    return new om(l, 40).rotateX(Math.PI / 2);
  }
  return new rd(t, n, i);
}
function np(e) {
  let t = [new L()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new L(...i), o)));
  return t;
}
function js(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Pe(), r = new Pe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new We({ color: $k, opacity: n, ...s }), a = new Jt({ color: t ? Bs : zs(), linewidth: gu, ...s }), l = new Jt({ color: t ? Bs : zs(), linewidth: gu, ...s, opacity: 0.4 }), { motion: c } = e, d = new Pe();
  if (c?.kind === "hinge") {
    const f = new Nr().setFromAxisAngle(new L(...zk[c.axis]), c.angle * un), h = new L(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], m = new Zn().makeRotationFromEuler(new Qo(f.rotate[0] * un, f.rotate[1] * un, f.rotate[2] * un, "XYZ")).multiply(new Zn().makeRotationFromEuler(new Qo(h[0] * un, h[1] * un, h[2] * un))).setPosition(...f.at), p = Bk(f).applyMatrix4(m), g = new Nn().fromEdgesGeometry(new Qs(p, 25));
    for (const w of np(f)) {
      const y = new Se(p, o), k = new kt(g, a);
      if (y.position.copy(w), k.position.copy(w), y.renderOrder = 3, k.renderOrder = 4, r.add(y, k), c?.moves.includes(f.label)) {
        const N = new kt(g, l);
        N.position.copy(w), N.renderOrder = 4, d.add(N);
      }
    }
  }
  return i.add(r, d), i;
}
function _s(e) {
  return e.updateWorldMatrix(!0, !0), new Bt().setFromObject(e.children[0]);
}
function jk(e) {
  e.traverse((t) => {
    t instanceof kt && t.material.color.getHex() !== Bs && t.material.color.setHex(zs());
  });
}
function _k(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => np(o).map((a) => a.add(new L(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new L()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const Wk = ["x", "y", "z"], Uk = 0.25;
function ip(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new L());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function Hk(e, t) {
  const n = [], i = new od(), r = new L();
  for (const s of e.children) {
    if (!s.isMesh || qe(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new En().setAttribute("position", new Dn(new Float32Array(n), 3)) : null;
}
function Gk(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = ip(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new L()).toArray(),
      at: l.getCenter(new L()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: Wk[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new Pe().add(
    js({ shapes: i, motion: null }, !1, Uk),
    js({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = Hk(t, l);
    if (!d) continue;
    const f = new Se(d, new We({ color: 5088255, opacity: 0.45, side: Pn, ...a })), h = new kt(
      new Nn().fromEdgesGeometry(new Qs(d)),
      new Jt({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const m of [f, h]) m.position.setComponent(l.axis, c * l.travel);
    o.add(f, h);
  }
  return o;
}
const xu = 2.25;
class qk {
  constructor() {
    this.mask = new sm(1, 1, { samples: 4 }), this.flat = new We({ color: 16777215 }), this.pieces = new Zo(), this.screen = new Zo(), this.eye = new am(-1, 1, 1, -1, 0, 1), this.ink = new sd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new vt() }, color: { value: new kn() } },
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
    }), this.screen.add(new Se(new Hr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new vt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(xu * t.getPixelRatio() / s.x, xu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const Kk = 0.42, Xk = 1.75, Yk = new L(0.4, -0.9, 2.9).normalize();
class Qk {
  constructor(t) {
    this.scene = t, this.lamp = new lm(16777215, Xk), this.ground = new Se(
      new Hr(1, 1),
      new cm({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Kk, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = um, t.shadowMap.enabled = !0, t.shadowMap.type = dm, t.shadowMap.autoUpdate = !1;
    const n = new fm(t), i = new wm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new L()), r = n.getSize(new L()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(Yk, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Sn() ? 0 : 2046556), this.ground.material.opacity = Sn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Br = null;
function Zk() {
  const e = Br;
  if (Br = null, e && !e.getContext().isContextLost()) return e;
  e && rp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new hm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Jk(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Br ? rp(e) : Br = e;
}
function rp(e) {
  e.forceContextLoss(), e.dispose();
}
const yu = { x: new L(1, 0, 0), y: new L(0, 1, 0), z: new L(0, 0, 1) }, e5 = 0.07, t5 = 0.32, bu = 2e-3;
function n5(e, t, n) {
  const i = new kn(e), r = Wh(i), s = new Se(
    new Hr(1, 1),
    new sd({
      side: Pn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new kn(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: pm,
      stencilFail: fo,
      stencilZFail: fo,
      stencilZPass: fo
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class i5 {
  constructor(t) {
    this.plane = t, this.group = new Pe(), this.on = !1, this.away = new ad(), this.caps = [], this.drawn = [], this.frame = new kt(new Nn(), new Jt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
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
        for (const f of G2(c, this.plane)) this.follow(f, c, r);
        this.follow(new Se(c.geometry, new We({ color: o, opacity: e5, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof kt);
        d && this.follow(new kt(d.geometry, new Jt({ color: d.material.color, linewidth: 1, opacity: t5, ...i })), c, 3);
      }
      const l = n5(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - bu, Math.max(bu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(yu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new L()).length(), c = n.getCenter(new L());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new Nn().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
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
    const l = s(a.p.clone().addScaledVector(yu[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function r5({ ref: e, section: t, onSection: n, spot: i }) {
  const r = F(null), s = () => {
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
const op = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function o5(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * op(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function sp(e, t, n) {
  const i = new L(...e.at), r = new L(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / op(n))), target: t.localToWorld(i) };
}
const ap = 1e6, wu = 10, s5 = 42, a5 = 4e3, l5 = Math.PI / 12, vu = 1.8, c5 = 2, ku = 0.9, u5 = 320, qi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function so(e, t) {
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
const Nu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Mu = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function d5(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? Nu(t) : [], a = e ? Nu(e) : [];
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
    f = !1, Mu(o), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && s(d), Mu(o));
  };
}
const f5 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), h5 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Za(e, t, n) {
  if (!e.controls) return !1;
  const i = new L().fromArray(t.position), r = new L().fromArray(t.target);
  if (!Bh(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new L()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), jh(e.camera, n);
}
function lp(e, t) {
  return !e.controls || !Bh(e.camera.position, e.controls.target, t) ? !1 : jh(e.camera, t);
}
function dn(e, t) {
  e.plate && (e.scene.remove(e.plate), Ne(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? p5(e) : null;
  e.plateSize = n, n && (e.plate = v2(n, e.pitch), e.keptClear && e.plate.add(k2(e.keptClear)), e.scene.add(e.plate));
}
function p5(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Bt().setFromObject(e.part) : _s(e.sketch)).getSize(new L()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function _o(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Hh(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, si(e), fp(e);
}
function Wo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? zr(e.part, e.previewing) : null;
  ek(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  si(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = zr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    mn(e, l), n.onSection?.(l);
  }
  e.render();
}
function kr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (Ne(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = Ja(e, i);
  o.length && e.trail.add(Q2(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], d = (i.marks ?? []).filter((f) => f.kind === l).sort((f, h) => Math.abs(f.at - c) - Math.abs(h.at - c))[0];
    d && e.trail.add(Ya(d.where, a === "catch" ? "warn" : "fail", s * 1.2, Fe));
  }
  e.render(!0);
}
function Ja(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, ik(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function cp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), Ja(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Ws = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Su(e, t) {
  !e.controls || !e.part || (e.leaving = Ws(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Ws(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Tu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Ws(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? sp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new L(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), tl(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const el = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new Pe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(Y2(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function up(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Ne(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(el(e, i));
      const n = t?.gap;
      n && e.ruler.add(Z2([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Fe));
    }
    e.render(!0);
  }
}
function dp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Ne(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(el(e, n));
    }
    e.render(!0);
  }
}
function pn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Ne(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(el(e, t, !0))), e.render(!0));
}
function Cu(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, up(e, null), dp(e, null), pn(e, null), kr(e, void 0, !1);
}
const m5 = 1.1;
function jr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new L(), added: 0 };
}
function fp(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, jr(e), e.explode) {
    const t = zr(e.part), n = t.getCenter(new L()).sub(e.box.getCenter(new L())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new ym()).radius / Math.sin(r) * m5, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function hp(e) {
  e.controls && (e.keptClear && e.plateSize ? M2(e.camera, e.controls, e.plateSize) : io(e.camera, e.controls, e.box));
}
function Au(e, t) {
  if (!e.part) return;
  jr(e), e.explode && Hh(e.part, 0), e.box = H2(e.part, !!e.keptClear), e.size = e.box.getSize(new L()).length(), e.quiet = !0, (e.framed ? lp(e, e.box) : t && Za(e, t, e.box)) || hp(e), e.quiet = !1, e.framed = !0;
}
function Pu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, io(e.camera, e.controls, new Bt(new L(-50, -50, 0), new L(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function g5(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), si(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = _s(e.sketch), i = n.getCenter(new L());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = _s(e.sketch), e.size = e.box.getSize(new L()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? lp(e, e.box) : t ? Za(e, t, e.box) : !1;
  o || io(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && tl(e, r);
}
function Uo(e, t, n) {
  e.sketch = t ? js(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), g5(e, n);
}
function fi(e, t) {
  e.change && (e.root.remove(e.change), Ne(e.change)), e.change = t && e.part ? Gk(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? ip(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), si(e));
}
function x5(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function y5(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, x5(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, hp(e), e.quiet = !1), e.render();
  };
  if (i || qi()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (te.settle * 1e3));
    s(so(l, pe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Eu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function tl(e, t, n) {
  const i = e.controls;
  if (!i || qi()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Eu(t.position, t.target), o = Eu(r.position, r.target), a = Kn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (te.arrive * 1e3)), f = so(d, pe.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * f, m = Kn.lerp(s.tilt, o.tilt, f), p = new L(Math.cos(h) * Math.cos(m), Math.sin(h) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, Kn.lerp(s.away, o.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Ho(e, t, n, i) {
  if (i || qi()) {
    if (!t) return;
    e.root.remove(t), Ne(t);
    return;
  }
  const r = t ?? new Pe();
  e.fading = {
    group: r,
    cancel: d5(t, n, {
      seconds: te.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Ne(r), e.render();
      }
    })
  };
}
function ar(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ne(t.group));
}
function b5(e) {
  const t = e.controls;
  if (!t || qi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new L(0, 0, 1), s = performance.now(), o = te.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, l5 * so(l, pe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Us(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ne(e.purge), e.purge = null);
}
function w5(e) {
  if (!e.plate || !e.plateSize || qi()) return !1;
  const [t, n] = e.plateSize, i = N2(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * so(a / vu, pe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - vu - c5;
    if (r.opacity = c <= 0 ? ku : ku * (1 - Math.min(1, c / te.settle)), e.render(), c < te.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Us(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Du(e, t, n) {
  !t || n.current || (n.current = w5(e));
}
function v5(e, t, n, i) {
  return (e.localToWorld(new L().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function mn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Gi(e.part)));
    const n = zr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: v5(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(ap);
  e.render();
}
function Go(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Ne(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...Fk(r, e.plane, e.size));
    }
    e.render();
  }
}
function hi(e, t, n, i) {
  for (const o of e.marks.children) Ne(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = q2(o.face, o.severity, e.plane, Fe);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = b2, c.add(K2(o.face, e.plane, Fe))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Ya(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Fe
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = X2(o.line, o.at, s, e.plane, Fe);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Ru(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Lu(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function si(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Xa(n.name) && (n.visible = t);
}
function Vu(e, t, n) {
  O2(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, si(e);
}
function k5(e) {
  const t = new Bt();
  for (const n of e.children) {
    if (!n.isMesh || qe(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const N5 = 10;
function ao(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function M5(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((M) => M !== o), l = t.min.toArray(), c = t.max.toArray(), d = (M) => {
    const T = e.localToWorld(new L(M[0], M[1], M[2])).project(i);
    return { x: (T.x + 1) / 2 * r, y: (1 - T.y) / 2 * s, z: T.z, world: e.localToWorld(new L(M[0], M[1], M[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const M of [l, c])
    for (const T of [l, c]) {
      const P = (z) => {
        const H = [0, 0, 0];
        return H[o] = z[o], H[a[0]] = M[a[0]], H[a[1]] = T[a[1]], H;
      }, C = d(P(l)), S = d(P(c)), E = d(P(l.map((z, H) => (z + c[H]) / 2)));
      if (E.z > 1) continue;
      const v = n === "z" ? E.x : T === l ? -E.world.distanceTo(i.position) : -1 / 0;
      (!h || v > h.score) && (h = { a: C, b: S, mid: E, score: v });
    }
  if (!h) return null;
  const m = c[o] - l[o];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const w = Math.hypot(p, g);
  if (!m || w < 1) return null;
  p /= w, g /= w, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  let y = h.mid.x - f.x, k = h.mid.y - f.y;
  const N = Math.hypot(y, k) || 1;
  return y /= N, k /= N, {
    edge: [h.mid.x, h.mid.y],
    out: [y, k],
    dir: [p, g],
    pxPerMm: w / m
  };
}
const lr = 14, pp = 800;
function Iu(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new L();
  for (const p of Uh(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let w = 0; w < g.count; w += Math.ceil(g.count / pp))
      p.localToWorld(a.fromBufferAttribute(g, w)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, w) => Math.max(g, Math.min(p, w)), d = l.left + l.width - n.offsetWidth, f = r + lr <= d ? r + lr : i - lr - n.offsetWidth >= l.left ? i - lr - n.offsetWidth : d, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = ao(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function S5(e) {
  const t = new Bt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function T5(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = ao(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const C5 = 4;
function A5(e, t, n, i) {
  const r = [], s = new L(), o = Math.ceil(t.reduce((f, h) => f + h.geometry.getAttribute("position").count, 0) / pp);
  for (const f of t) {
    const h = f.geometry.getAttribute("position");
    for (let m = 0; m < h.count; m += o)
      f.localToWorld(s.fromBufferAttribute(h, m)).project(e.camera), r.push(new vt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new xm().setFromPoints(r).getCenter(new vt()), l = new vt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const d = Math.max(...r.map((f) => f.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, d + i / 2 + C5));
}
function P5(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], d = c && !e.explode && !e.hiding && e.loaded === e.generation ? cp(e, c) : [], f = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = d[f];
    for (const v of [l.handle, l.tag]) v && (v.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: m, top: p, width: g, height: w } = e.free, y = (v, z, H, B) => ao(e.covers, Math.max(m, Math.min(v, m + g - H)), Math.max(p, Math.min(z, p + w - B)), H, B), k = l.handle.offsetWidth, N = l.handle.firstElementChild?.offsetWidth ?? k, M = A5(e, Ja(e, c).meshes, h, N);
    let [T, P] = y(M.x - k / 2, M.y - k / 2, k, k);
    r && Math.hypot(T + k / 2 - r[0], P + k / 2 - r[1]) < k / 2 + 12 && (T = r[0] - k - 14);
    for (let v = 0; v < 6 && s.some(([z, H]) => Math.hypot(z - T, H - P) < k); v++) T += 12;
    s.push([T, P]);
    const C = d[Math.max(0, f - 1)], S = d[Math.min(d.length - 1, f + 1)], E = Math.atan2(S.y - C.y, S.x - C.x);
    if (l.handle.style.transform = `translate(${T}px, ${P}px) rotate(${Math.abs(E) > Math.PI / 2 ? E + Math.PI : E}rad)`, l.tag) {
      const v = P - l.tag.offsetHeight - 8, z = y(T + k / 2 - l.tag.offsetWidth / 2, v < p ? P + k + 8 : v, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(z[0])}px, ${Math.round(z[1])}px)`;
    }
  }
}
const Fu = ({ scenery: e = !0, explode: t }) => e && !t;
function b4(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: d, settleKey: f, purge: h, explode: m, className: p } = e, g = Fu(e), [w, y] = I(!1), k = w || !!e.gridfinity, N = F(null), M = F(null), T = F(null), P = F(!1), C = F(null), S = F(null), E = F(null), v = F(e);
  v.current = e;
  const z = F(!1), H = F([]), B = F([]), oe = F(null), j = F(null), ie = F(null), Y = F([]), [G, V] = I(null), Q = F([]), se = Ee(() => _k(e.sketch), [e.sketch?.id]), me = F(se);
  me.current = se;
  const it = e.anchors ?? [], Ye = e.sizes ?? [], Oe = [...it.map((x) => `${x.key}@${x.point.join(",")}`), ...Ye.map((x) => `${x.key}@${x.axis}`)].join("|");
  Ge(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), _(() => {
    T.current?.render();
  }, [Oe]), _(() => {
    const x = M.current;
    if (!x) return;
    const D = new Zo();
    D.background = new kn($r().stage);
    const R = new mm(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const K = new Pe(), ee = new Pe(), [U, ne, ae, fe] = [new Pe(), new Pe(), new Pe(), new Pe()];
    K.add(ee, U, ne, ae, fe), D.add(K);
    const xe = new ad(new L(0, 0, -1), ap), He = new i5(xe);
    D.add(He.group);
    const Qe = new Qk(D), A = {
      renderer: null,
      scene: D,
      camera: R,
      controls: null,
      plane: xe,
      studio: Qe,
      cut: He,
      shade: !0,
      root: K,
      rims: new Pe(),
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
      keptClear: e.keptClear,
      plateSize: null,
      pitch: wu,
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
      box: new Bt(),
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
      A.renderer = Zk();
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const mt = A.renderer?.domElement ?? null;
    let Be;
    const li = () => {
      Qe.furnish(A.renderer), A.render();
    };
    if (A.renderer && mt) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, mt.className = "block h-full w-full";
      const { renderer: be } = A;
      Qe.furnish(be), mt.addEventListener("webglcontextrestored", li), x.appendChild(mt), A.controls = new Ck(R, mt), Be = Tk(mt, A.controls, () => {
        C.current = S.current = null;
      });
    }
    const rn = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const be = A.controls.update();
      be || A.controls.stopMotion(), A.shade && (A.shade = !1, Qe.cast(A.renderer, S5(A))), A.renderer.render(D, R);
      const Ce = v.current.piece;
      Ce && A.part && A.loaded === A.generation && (A.outline ??= new qk(), A.outline.draw(A.renderer, R, Uh(A.part, Ce.index), Sn() ? 15593974 : 1185825)), N.current && Rk(N.current, R), A.place(), be && A.render(!0);
    };
    A.place = () => {
      const be = x.getBoundingClientRect();
      A.covers = (v.current.covers ?? []).flatMap(({ current: At }) => {
        const Ze = At?.getBoundingClientRect();
        return Ze?.width ? [[Ze.left - be.left, Ze.top - be.top, Ze.bottom - be.top]] : [];
      });
      const Ce = A.part?.children.find((At) => At.isMesh && !qe(At.name));
      let Ct = null;
      for (const [At, Ze] of (v.current.anchors ?? []).entries()) {
        const ue = H.current[At];
        if (!ue) continue;
        const Ae = Ze.asShown ? A.part : Ce, ht = Ae ? Ae.localToWorld(new L(...Ze.point)).project(R) : null;
        if (!ht || ht.z > 1 || !Ze.asShown && (A.explode || A.previewing) || A.loaded !== A.generation) {
          ue.style.visibility = "hidden";
          continue;
        }
        const pt = (ht.x + 1) / 2 * A.lastW, st = A.free.left + A.free.width, Je = pt > st - u5;
        ue.toggleAttribute("data-flip", Je), ue.style.visibility = "visible";
        const xt = (1 - ht.y) / 2 * A.lastH;
        if (Ze.asShown && (Ct = [pt, xt]), Ze.keepVisible) {
          const on = pt - (Je ? ue.offsetWidth : 0), sn = Math.max(A.free.left + 10, Math.min(on, st - ue.offsetWidth - 10)), an = A.free.top + A.free.height, Fn = xt + ue.offsetHeight + 24 < an, lo = on === sn ? 0 : Fn ? 20 : -ue.offsetHeight - 10, Yi = Math.max(A.free.top + 12, Math.min(xt + lo, an - ue.offsetHeight - 10));
          ue.style.setProperty("--pin-x", `${on - sn}px`), ue.style.setProperty("--pin-y", `${xt - Yi}px`), ue.style.transform = `translate(${sn}px, ${Yi}px)`;
        } else
          ue.style.transform = `translate(${pt}px, ${xt}px)${Je ? " translateX(-100%)" : ""}`;
      }
      for (const [At, Ze] of (v.current.sizes ?? []).entries()) {
        const ue = B.current[At];
        if (!ue) continue;
        const Ae = !Ce || !A.localBox || A.explode ? null : M5(Ce, A.changeBox ?? A.localBox, Ze.axis, R, A.lastW, A.lastH);
        if (!Ae || Ae.edge[0] < 0 || Ae.edge[0] > A.lastW || Ae.edge[1] < 0 || Ae.edge[1] > A.lastH) {
          ue.style.visibility = "hidden";
          continue;
        }
        ue.style.visibility = "visible", ue.dataset.dx = String(Ae.dir[0]), ue.dataset.dy = String(Ae.dir[1]), ue.dataset.pxMm = String(Ae.pxPerMm);
        const [ht, pt] = Ae.out, st = ue.offsetWidth / 2, Je = ue.offsetHeight / 2, xt = N5 + Math.min(ht ? st / Math.abs(ht) : 1 / 0, pt ? Je / Math.abs(pt) : 1 / 0), on = Ae.edge[0] + ht * xt - st, sn = Ae.edge[1] + pt * xt - Je, { left: an, top: Fn, width: lo, height: Yi } = A.free, ul = ao(A.covers, Math.max(an + 4, Math.min(on, an + lo - 2 * st - 4)), Math.max(Fn + 4, Math.min(sn, Fn + Yi - 2 * Je - 4)), 2 * st, 2 * Je);
        ue.style.transform = `translate(${ul[0]}px, ${ul[1]}px)`;
      }
      Iu(A, v.current.piece?.index, j.current), T5(A, ie.current), P5(A, v.current.playback, Y.current, ie.current, Ct);
      const ft = [];
      for (const [At, Ze] of me.current.entries()) {
        const ue = Q.current[At];
        if (!ue) continue;
        const Ae = A.sketch?.visible ? A.sketch.localToWorld(Ze.point.clone()).project(R) : null, [ht, pt] = [ue.offsetWidth, ue.offsetHeight], st = Ae ? (Ae.x + 1) / 2 * A.lastW - ht / 2 : 0, Je = Ae ? (1 - Ae.y) / 2 * A.lastH - pt / 2 : 0, xt = !!Ae && Ae.z <= 1 && ft.every(([on, sn, an, Fn]) => st > an || st + ht < on || Je > Fn || Je + pt < sn);
        ue.style.visibility = xt ? "visible" : "hidden", xt && (ue.style.transform = `translate(${st}px, ${Je}px)`, ft.push([st - 4, Je - 4, st + ht + 4, Je + pt + 4]));
      }
    }, A.render = (be) => {
      be || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(rn));
    };
    const Ln = (be, Ce) => {
      const Ct = Math.floor(be), ft = Math.floor(Ce);
      !Ct || !ft || Ct === A.lastW && ft === A.lastH || (A.lastW = Ct, A.lastH = ft, A.renderer?.setSize(Ct, ft, !1), Vn(!0));
    }, Vn = (be) => {
      const Ce = v.current.free?.current?.getBoundingClientRect(), Ct = x.getBoundingClientRect(), ft = Ce?.width && Ce.height ? { left: Ce.left - Ct.left, top: Ce.top - Ct.top, width: Ce.width, height: Ce.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      Ce && (x.style.setProperty("--free-left", `${ft.left}px`), x.style.setProperty("--free-bottom", `${A.lastH - ft.top - ft.height}px`)), y5(A, ft, !!v.current.camera || A.touched || !!A.nudgeRaf || !!A.before, be || !A.free.width);
    }, ci = new ResizeObserver((be) => {
      const Ce = be[be.length - 1].contentRect;
      Ln(Ce.width, Ce.height);
    });
    ci.observe(x), Ln(x.clientWidth, x.clientHeight);
    const ke = v.current.free?.current, gt = ke ? new ResizeObserver(() => {
      x.clientWidth === A.lastW && x.clientHeight === A.lastH && Vn(!1);
    }) : null;
    ke && gt?.observe(ke);
    const ot = A.report = () => {
      A.camTimer = null, A.controls && v.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, Tt = () => {
      A.before && (A.before = null, v.current.onTurned?.());
    }, $e = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, V(null), Tt(), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(ot, 250));
    };
    A.controls?.addEventListener("change", $e);
    const Ft = () => {
      A.hand = !0, A.nudgeRaf && (cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1, Tt());
    }, ui = () => {
      A.hand = !1;
    };
    A.controls?.addEventListener("start", Ft), A.controls?.addEventListener("end", ui);
    const In = new MutationObserver(() => {
      D.background = new kn($r().stage), A.plateSize && dn(A, A.plateSize), A.sketch && jk(A.sketch), kr(A, A.previewing || v.current.trail ? v.current.playback : void 0, v.current.trail), Qe.tint(), A.render();
    });
    return In.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      In.disconnect(), ci.disconnect(), gt?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), ot()), A.generation++, A.targetGeneration++;
      for (const be of [A.rims, A.ruler, A.picks, A.hover, A.trail]) Ne(be);
      A.controls?.removeEventListener("change", $e), A.controls?.removeEventListener("start", Ft), A.controls?.removeEventListener("end", ui), Be?.(), A.controls?.dispose(), He.dispose(), Qe.dispose(), Us(A);
      for (const be of ee.children) Ne(be);
      ar(A), A.part && Ne(A.part), A.sketch && Ne(A.sketch), A.change && Ne(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && Ne(A.plate), mt?.removeEventListener("webglcontextrestored", li), A.renderer && Jk(A.renderer), delete x.__nurbViewer, T.current = null;
    };
  }, []), _(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const D = ++x.generation;
    ar(x);
    const R = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), Ne(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      Cu(x), R(), fi(x, null), Xt(x, null), x.pieces = 0, v.current.onPieces?.([]), dn(x, v.current.bed), Pu(x), x.cut.detach(), hi(x, [], null, null), mn(x, v.current.section);
      return;
    }
    const K = new dl();
    (e.comparison ? K.parseAsync(Uint8Array.from(atob(e.comparison.glb), (U) => U.charCodeAt(0)).buffer, "") : K.loadAsync(t)).then((U) => {
      if (D !== x.generation) {
        Ne(U.scene);
        return;
      }
      const ne = L2(U.scene, x.plane, Fe);
      if (x.loaded = D, x.loadedUrl = t ?? void 0, !ne.children.length) {
        R(), Ne(ne), x.cut.detach(), hi(x, [], null, null), mn(x, v.current.section);
        return;
      }
      Cu(x);
      const ae = x.part;
      ae && x.ghost && ae.remove(x.ghost), x.ghost && ne.add(x.ghost), Lu(ne, Fu(v.current)), v.current.comparison && Ru(ne, v.current.comparison.layer), x.hardware = v.current.hardware ?? !0, v.current.seeThrough && iu(ne, !0), x.root.add(ne, x.rims), x.part = ne, x.localBox = k5(ne), fi(x, null), Xt(x, null);
      const fe = F2(ne);
      x.pieces = fe.length, Vu(x, ne, v.current.hiddenPieces ?? []), Au(x, v.current.camera), _o(x, v.current.explode ?? 0, v.current.up), x.posed = "", Wo(x, v.current.playback, { ...v.current, section: null }), kr(x, v.current.playback, v.current.trail), v.current.onPieces?.(fe), dn(x, v.current.bed), Du(x, v.current.purge, z), E.current = v.current.camera ?? null, fi(x, v.current.change), x.cut.detach(), mn(x, v.current.section), Go(x, v.current), hi(x, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges);
      const xe = x.sketch;
      Uo(x, v.current.sketch, null);
      const He = ae && xe ? new Pe().add(ae, xe) : ae ?? xe;
      He && (x.root.add(He), Ho(x, He, ne, !!v.current.instantSwap)), v.current.follow && (Su(x, !0), Tu(x, v.current.follow, v.current.onTurned)), x.render();
    }).catch((U) => {
      if (D !== x.generation) return;
      fi(x, v.current.change), v.current.comparison?.failed();
      const ne = x.sketch;
      Uo(x, v.current.sketch, null), Ho(x, ne, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, U);
    });
  }, [t, e.comparison?.glb]), _(() => {
    const x = T.current;
    !x || !e.comparison || (Ru(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), _(() => {
    const x = T.current;
    if (!x) return;
    const { sketch: D } = v.current;
    if (t && x.loaded !== x.generation || !D && !x.sketch) return;
    ar(x);
    const R = x.sketch;
    Uo(x, D, v.current.camera), x.part || dn(x, v.current.bed), Ho(x, R, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const Ue = JSON.stringify(e.change ?? null);
  _(() => {
    const x = T.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (fi(x, e.change), x.render());
  }, [Ue]);
  const St = (i ?? [0, 0, 0]).join(",");
  _(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const D = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new dl().loadAsync(n).then((R) => {
      if (D !== x.targetGeneration) {
        Ne(R.scene);
        return;
      }
      const K = h5(R.scene);
      if (!K) return;
      K.attributes.normal || K.computeVertexNormals();
      const ee = new Se(
        K,
        new id({
          color: Fe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Pn,
          clippingPlanes: [x.plane]
        })
      );
      ee.name = "target";
      const U = St.split(",").map(Number);
      ee.position.set(U[0], U[1], U[2]), x.ghost = ee, x.part?.add(ee), x.render();
    }).catch(() => {
    });
  }, [n, St]), Ge(() => {
    const x = T.current;
    x && Go(x, v.current);
  }, [t, e.holes, e.activeSize]), Ge(() => {
    C.current = S.current = null, M.current && (M.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Te = e.follow?.id;
  Ge(() => {
    const x = T.current;
    x && Su(x, !!Te);
  }, [Te]);
  const qt = F(e.posedBy);
  Ge(() => {
    const x = T.current;
    if (!x) return;
    const D = x.loadedUrl === t ? e.playback : void 0, R = qt.current !== e.posedBy;
    R && !qt.current && (x.recut = x.cut.keep()), R && !e.posedBy && (x.recut?.(), x.recut = null), qt.current = e.posedBy, Wo(x, D, R ? { ...v.current, section: null } : v.current), kr(x, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Ge(() => {
    const x = T.current;
    x && up(x, e.measurement);
  }, [e.measurement]), Ge(() => {
    const x = T.current;
    x && dp(x, e.selected);
  }, [e.selected]), _(() => {
    const x = T.current;
    x && !e.measuring && pn(x, null);
  }, [e.measuring]), _(() => {
    const x = T.current;
    !x || x.loaded !== x.generation || hi(x, r ?? [], s, o);
  }, [r, s, o]), _(() => {
    const x = T.current;
    x && (Lu(x.part, g), x.render());
  }, [g]), _(() => T.current?.render(!0), [e.motionHandles]), _(() => {
    const x = T.current;
    x && (x.hardware = e.hardware ?? !0, si(x), x.render());
  }, [e.hardware]), _(() => {
    const x = T.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.keptClear = e.keptClear, x.floorGrid || Us(x), dn(x, a), Pu(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, JSON.stringify(e.keptClear)]);
  const nn = !!e.seeThrough;
  _(() => {
    const x = T.current;
    x?.part && (ar(x), iu(x.part, nn), x.render());
  }, [nn]);
  const It = F(f);
  _(() => {
    const x = T.current, D = It.current;
    It.current = f, !(!x || f === void 0 || f === D || x.before) && b5(x);
  }, [f]), _(() => {
    const x = T.current;
    x && Du(x, h, z);
  }, [h, a?.[0], a?.[1]]), _(() => {
    let x = null;
    const D = () => {
      y(!0), x && clearTimeout(x), x = setTimeout(() => y(!1), a5);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), x && clearTimeout(x);
    };
  }, []), _(() => {
    const x = T.current;
    x && (x.pitch = k ? s5 : wu, dn(x, v.current.bed), x.render());
  }, [k]);
  const rt = (l ?? [0, 0, 1]).join(",");
  _(() => {
    const x = T.current;
    if (!x) return;
    const D = new L(...rt.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(D, new L(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (Au(x, v.current.camera), _o(x, x.explode, v.current.up), dn(x, v.current.bed), mn(x, v.current.section), Go(x, v.current), hi(x, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges)), x.render();
  }, [rt]), _(() => {
    const x = T.current;
    if (x) {
      x.measured.length && x.explode !== (m ?? 0) && v.current.onMeasure?.(null), _o(x, m ?? 0, v.current.up), !m && x.loadedUrl === t && Wo(x, v.current.playback, { ...v.current, section: null });
      for (const D of x.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), _(() => {
    const x = T.current;
    x && mn(x, c);
  }, [c]);
  const Kt = (e.hiddenPieces ?? []).join(",");
  _(() => {
    const x = T.current;
    x?.part && (Vu(x, x.part, v.current.hiddenPieces ?? []), mn(x, v.current.section));
  }, [Kt]), _(() => {
    const x = T.current;
    x && Tu(x, v.current.follow, v.current.onTurned);
  }, [Te]), Ge(() => {
    const x = T.current;
    x && (Iu(x, e.piece?.index, j.current), x.render());
  }, [e.piece]);
  const O = !!e.onPick || !!e.measuring;
  _(() => {
    const x = T.current;
    x && O && Xt(x, null);
  }, [O]), _(() => {
    const x = T.current;
    if (!x || !(x.part || x.sketch) || !d || f5(d, E.current) || (E.current = d, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const D = Za(x, d, x.box);
    x.quiet = !1, D && x.render();
  }, [d]);
  function Z(x) {
    const D = T.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), jr(D), x === "home")
        io(D.camera, D.controls, D.box);
      else {
        const R = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(R).add(D.controls.target), D.controls.update();
      }
      fp(D);
    }
  }
  function le(x) {
    const D = T.current;
    if (!D?.controls || !D.part) return;
    const R = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), jr(D);
    const { position: K, target: ee } = sp(x, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(K), D.controls.target.copy(ee), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, v.current.onTurned?.()), tl(D, R, () => {
      V(x.name), D.report();
    }), D.render(!0);
  }
  function ve() {
    const x = T.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, v.current.onTurned?.());
  }
  const ge = (x, D) => {
    const R = M.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const K = new gm();
    return K.setFromCamera(
      new vt((x.clientX - R.left) / R.width * 2 - 1, -((x.clientY - R.top) / R.height) * 2 + 1),
      D.camera
    ), K;
  };
  function dt(x, D, R, K = !1, ee = R) {
    const U = (x.part?.children ?? []).filter((A) => A.isMesh && A.visible), ne = (A) => !x.cut.on || x.plane.distanceToPoint(A.point) >= 0, ae = D.intersectObjects(U.filter((A) => !qe(A.name)), !1).find(ne), fe = ee ? D.intersectObjects(U.filter((A) => A.name === "context"), !1).find(ne) : void 0, xe = fe && (!ae || fe.distance < ae.distance) ? fe : ae, He = (A) => 2 * Math.tan(Kn.degToRad(x.camera.fov / 2)) * A / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const A = uk(D.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), U.filter((Be) => !qe(Be.name)));
      if (A && (!xe || xe.distance > A.far && A.found.feature.across < He(A.far) * 40)) return A.found;
    }
    if (!xe?.face || xe.faceIndex == null) return null;
    const Qe = He(x.camera.position.distanceTo(xe.point));
    return Li(xe.object, xe.faceIndex, xe.object.worldToLocal(xe.point.clone()), xe.face.normal, R ? Qe * (K ? 14 : 7) : 0, xe === ae ? "part" : "object");
  }
  function al(x, D, R) {
    const K = R ?? dt(x, D, !1, !1, !0);
    if (!K) return null;
    const ee = K.feature.on === "object" || ["spot", "curved"].includes(K.feature.kind), U = ee ? ck(K) : K, ne = ee ? [U] : dk(U, x.part.children.filter((fe) => fe.isMesh && !qe(fe.name))), ae = `${U.mesh.uuid}:${U.shape.slice(0, 9).join()}`;
    return x.chosen = { id: ae, found: ne }, { ...U.feature, id: ae, count: ne.length };
  }
  function Wp(x, D, R) {
    if (dt(x, D, !1)?.feature.kind === "hole") return null;
    const K = (x.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && !qe(ae.name)), ee = (x.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && ae.name === "context"), U = D.intersectObjects([...K, ...ee], !1).find((ae) => !x.cut.on || x.plane.distanceToPoint(ae.point) >= 0);
    if (!U?.face || U.faceIndex == null || U.object.name === "context") return null;
    const ne = 2 * Math.tan(Kn.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(U.point) / (x.free.height || x.lastH || 1);
    return kk(K, U.object, U.faceIndex, U.object.worldToLocal(U.point.clone()), U.face.normal, ne * (R ? 14 : 7));
  }
  function ll(x, D) {
    const R = (x.part?.children ?? []).filter((U) => U.isMesh && U.visible && !qe(U.name)), K = D.intersectObjects(R, !1)[0];
    if (!K?.face) return;
    const ee = K.object.userData.piece?.index;
    return Mk(R.filter((U) => U.userData.piece?.index === ee), {
      mesh: K.object,
      point: K.object.worldToLocal(K.point.clone()),
      normal: K.face.normal
    });
  }
  function cl(x, D) {
    const R = v.current.playback;
    if (!R || !D || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const K = D.intersectObjects(x.part.children.filter((ne) => ne.visible && ne.isMesh), !1).find((ne) => !x.cut.on || x.plane.distanceToPoint(ne.point) >= 0), ee = K?.object.userData.piece;
    if (!K || !ee) return;
    const U = R.tracks.findIndex((ne) => ne.pieces.includes(ee.index));
    if (U >= 0) return { index: U, piece: ee, point: K.point };
  }
  const Xt = (x, D, R, K = "") => {
    const ee = oe.current, U = M.current?.getBoundingClientRect();
    if (ee && U && D && R) {
      ee.textContent = re(D) + K;
      const ne = Math.min(R.clientX - U.left + 14, U.width - ee.offsetWidth - 8), ae = Math.min(R.clientY - U.top + 14, U.height - ee.offsetHeight - 8);
      ee.style.transform = `translate(${ne}px, ${ae}px)`, ee.style.visibility = "visible";
    } else ee && (ee.style.visibility = "hidden");
    M.current && (M.current.style.cursor = D ? "pointer" : ""), !(D === x.lit || !x.part) && (x.lit = D, U2(x.part, D), x.render(!0));
  };
  return /* @__PURE__ */ b(
    "div",
    {
      ref: M,
      className: $("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onMouseDown: (x) => {
        P.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        P.current = !1;
        const D = T.current, R = v.current.playback;
        if (C.current = null, S.current = x.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !S.current || !R || !D?.part || x.target !== D.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const K = cl(D, ge(x, D));
        if (!K) return;
        D.controls?.stopMotion();
        const ee = R.tracks[K.index], { width: U, height: ne } = x.currentTarget.getBoundingClientRect();
        C.current = {
          id: x.pointerId,
          origin: new vt(x.clientX, x.clientY),
          index: K.index,
          active: !1,
          start: ee === R.track ? R.frame : ee.positions.indexOf(ee.at),
          path: nk(ee, K.piece.index, K.point, D.part, D.camera, U, ne)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = S.current = null;
      },
      onPointerMove: (x) => {
        const D = T.current, R = C.current, { onPiece: K, onPick: ee, playback: U } = v.current;
        if (R && U && R.id === x.pointerId) {
          const fe = new vt(x.clientX, x.clientY).sub(R.origin);
          if (!R.active) {
            if (fe.length() <= 5) return x.stopPropagation();
            if (S.current = null, D && Xt(D, null), Math.abs(fe.cross(R.path)) > Math.abs(fe.dot(R.path))) {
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
        if (v.current.onSide) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const fe = ge(x, D);
          return pn(D, fe && ll(D, fe) || null);
        }
        if (v.current.measuring) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const fe = ge(x, D);
          return pn(D, fe && dt(D, fe, !0));
        }
        if (!D?.part || !D.pieces || !K && !U || ee || x.buttons) return;
        const ne = ge(x, D), ae = cl(D, ne);
        ae ? (Xt(D, ae.piece.part || null, x, " · Drag to move"), x.currentTarget.style.cursor = "grab") : Xt(D, ne && K && ou(D.part, ne, D.plane, D.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = T.current;
        x && (Xt(x, null), pn(x, null));
      },
      onPointerUp: (x) => {
        C.current && (x.currentTarget.style.cursor = ""), C.current = null;
        const D = S.current;
        S.current = null;
        const R = T.current, { onHighlight: K, onPick: ee, onPiece: U, holes: ne, faces: ae, onFeature: fe, measuring: xe, onMeasure: He, onSelect: Qe, onSide: A, onHand: mt } = v.current;
        if (!D || !R || !K && !ee && !U && !fe && !xe && !Qe && !A || Math.hypot(x.clientX - D[0], x.clientY - D[1]) > 5) return;
        const Be = ge(x, R);
        if (!Be) return;
        if (A) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const ke = ll(R, Be);
          return ke === void 0 ? void 0 : (pn(R, null), A(ke && { normal: ke.feature.normal, piece: ke.feature.piece }));
        }
        if (xe) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const ke = dt(R, Be, !0, x.pointerType === "touch");
          if (!ke) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], ke] : [ke], pn(R, null), He?.(xk(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (ee) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const ke = (R.part?.children ?? []).filter(($e) => $e.isMesh && $e.visible), gt = ($e) => !R.cut.on || R.plane.distanceToPoint($e.point) >= 0, ot = Be.intersectObjects(ke.filter(($e) => !qe($e.name)), !1).find(gt), Tt = ot ?? Be.intersectObjects(ke.filter(($e) => $e.name === "context"), !1).find(gt);
          if (Tt?.face) {
            const $e = Tt.object.worldToLocal(Tt.point.clone()), Ft = Tt.face.normal;
            ee({ point: [$e.x, $e.y, $e.z], normal: [Ft.x, Ft.y, Ft.z], on: ot ? "part" : "object" });
          }
          return;
        }
        const li = R.marks.visible ? Be.intersectObjects(R.glows, !1).find((ke) => !R.cut.on || R.plane.distanceToPoint(ke.point) >= 0) : void 0, rn = x.shiftKey;
        if (li && !rn) {
          K?.(li.object.userData.finding);
          return;
        }
        const Ln = U && R.part ? ou(R.part, Be, R.plane, R.cut.on) : null, Vn = mt && x.button === 0 && R.loaded === R.generation ? Wp(R, Be, x.pointerType === "touch") : null;
        mt?.(!rn && Vn?.spot || null, Ln);
        const ci = Vn?.spot.kind === "round" ? Vn.found : void 0;
        if (Ln && U && !rn) {
          Xt(R, null), U(Ln, R.loaded === R.generation ? al(R, Be, ci) : null);
          return;
        }
        if (U?.(null), Qe && x.button === 0 && R.loaded === R.generation) {
          const ke = al(R, Be, ci);
          (ke || !rn) && Qe(ke, rn);
        }
        if (fe && (ne?.length || ae?.length) && R.part && R.loadedUrl === t && R.loaded === R.generation && !R.explode && x.button === 0) {
          const ke = R.part.children.filter((ot) => ot.isMesh && ot.visible), gt = Be.intersectObjects(ke, !1).find((ot) => !R.cut.on || R.plane.distanceToPoint(ot.point) >= 0);
          if (gt?.face && !qe(gt.object.name)) {
            const ot = gt.object.worldToLocal(gt.point.clone()), Tt = gt.face.normal, $e = Ok(ne ?? [], ot, Tt, R.size), Ft = ae?.filter(({ axis: In, center: be, sign: Ce }) => Ce * Tt.getComponent(In) > 0.999 && Math.abs(ot.getComponent(In) - be[In]) < 1e-3), ui = $e ?? (Ft?.length === 1 ? Ft[0] : null);
            if (ui) {
              P.current = x.pointerType === "touch", fe(ui);
              return;
            }
          }
        }
        fe?.(null), K?.(null);
      },
      children: [
        it.map((x, D) => /* @__PURE__ */ u(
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
        Ye.map((x, D) => /* @__PURE__ */ u(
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
            onWheel: (R) => M.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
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
              Q.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((x, D) => /* @__PURE__ */ u(
          sk,
          {
            ref: (R) => {
              Y.current[D] = R;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => T.current ? cp(T.current, x) : [],
            onSeek: (R) => {
              ve(), v.current.playback?.seek(x, R, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ u(
          r5,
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
              k && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ b("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                Ik,
                {
                  cube: N,
                  snap: Z,
                  views: e.views,
                  at: G,
                  onView: le,
                  onSave: e.onSaveView && t ? async (x) => {
                    const D = T.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(o5(x, D.part, D.camera, D.controls.target)), V(x));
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
const E5 = pe.out, D5 = { duration: te.settle, ease: E5 }, R5 = { duration: 0 };
function L5({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = F("idle"), s = F(0), o = F(null), a = F(!0), l = F(e);
  l.current = e;
  const c = Me(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), d = Me(() => {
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
function V5({ still: e }) {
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
function Ou({ d: e, extra: t }) {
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
function I5({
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
  const c = ye(), { status: d, run: f, pending: h } = L5({ action: r, resetAfter: s }), m = c ? R5 : D5, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(V5, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Ou, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Ou, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((w) => w.key === d) ?? p[0];
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      he,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (Mn("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((w) => /* @__PURE__ */ b(
          J.span,
          {
            initial: !1,
            animate: w.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: m,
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
const F5 = 9, qo = /* @__PURE__ */ new Set();
function mp(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function gp(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: mp(e) };
}
function O5({ name: e, font: t, className: n, children: i }) {
  const r = F(null), [s, o] = I(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return _(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ u("span", { ref: r, className: n, style: s ? gp(e, t) : void 0, children: i });
}
function $5(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || qo.has(t.name) || (qo.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(mp(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => qo.delete(t.name)));
}
function z5({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s
}) {
  const [o, a] = I(!1), [l, c] = I(null), [d, f] = I(""), h = F(null), m = F(null), p = Ee(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), g = Ee(() => [...new Set(p.map((S) => S.kind))], [p]), w = p.length >= F5 && g.length > 1, y = d.trim().toLowerCase(), k = p.filter((S) => (!w || !l || S.kind === l) && (!y || S.name.toLowerCase().includes(y))), N = n.find((S) => S.name === i), M = n.length > 0 && !N;
  _(() => $5(p), [p]), _(() => {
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
    const E = [...m.current?.querySelectorAll('[role="option"]') ?? []], v = E.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const z = S.key === "ArrowDown" ? Math.min(v + 1, E.length - 1) : Math.max(v - 1, 0);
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
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: gp(M ? "Standard" : i, N), children: T(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: M ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(q, { name: o ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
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
      /* @__PURE__ */ b("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        k.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        k.map((S, E) => {
          const v = S.name === i, z = S.kind === "installed" && k[E - 1]?.kind !== "installed" && E > 0;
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
                onKeyDown: (H) => {
                  (H.key === "Enter" || H.key === " ") && (H.preventDefault(), P(S));
                },
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  v ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(O5, { name: S.name, font: S, className: $("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: T(S.name) }),
                    /* @__PURE__ */ u("span", { className: $("text-xs leading-4", v ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: v ? /* @__PURE__ */ u(q, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const xp = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", nl = 12;
function B5(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !xp.includes(i)) ? null : Ki(n).every((i) => _5(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const j5 = (e) => e.map((t) => t.join("")).join("/");
function Ki(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function _5(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function yp(e, t) {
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
function W5(e, t) {
  return Ki(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function U5(e, t) {
  const n = yp(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function il(e, t) {
  const n = new Set(e.flat()), i = [...xp].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function H5(e, t) {
  const n = Ki(e).find((s) => s.name === t);
  if (!n) return e;
  const i = il(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function G5(e, t) {
  const n = e[0].length;
  if (t < 1 || t > nl) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = il(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function q5(e, t) {
  const n = e.length;
  if (t < 1 || t > nl) return null;
  if (t <= n) return e.slice(0, t);
  const i = il(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const K5 = 256, X5 = 220, Pt = 4;
function Y5({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: s,
  onValue: o
}) {
  const a = Ee(() => B5(t), [t]), [l, c] = I(null), d = F(null), f = F(null);
  if (_(() => c(null), [t]), !a)
    return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: re(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], w = Math.min(K5 / p, X5 / g), y = Math.round(p * w), k = Math.round(g * w), N = (y - Pt) / h, M = (k - Pt) / m, T = Ki(a), P = l ? yp(a, l) : null, C = P ? W5(a, P) : [], S = C.length > 1, E = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, v = (V) => C.some((Q) => Q.name === V), z = (V) => {
    const Q = s?.[V];
    return Q ? `${Math.round(Q[0])} × ${Math.round(Q[1])}` : null;
  }, H = C.length === 1 ? z(C[0].name) : null, B = (V) => {
    if (!V) return;
    c(null);
    const Q = j5(V);
    Q !== t && o(Q);
  }, oe = (V) => {
    const Q = f.current.getBoundingClientRect(), se = Math.min(h - 1, Math.max(0, Math.floor((V.clientX - Q.left - Pt / 2) / N))), me = Math.min(m - 1, Math.max(0, Math.floor((V.clientY - Q.top - Pt / 2) / M)));
    return { col: se, row: me };
  }, j = (V) => {
    if (V.button !== 0) return;
    const Q = oe(V), se = V.shiftKey && l ? { col: l.c0, row: l.r0 } : Q;
    d.current = se, c({ c0: se.col, r0: se.row, c1: Q.col, r1: Q.row }), V.currentTarget.setPointerCapture?.(V.pointerId);
  }, ie = (V) => {
    if (!d.current || !V.buttons) return;
    const Q = oe(V);
    c({ c0: d.current.col, r0: d.current.row, c1: Q.col, r1: Q.row });
  }, Y = () => {
    d.current = null;
  }, G = (V, Q, se) => /* @__PURE__ */ b("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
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
        disabled: Q >= nl,
        onClick: () => B(se(Q + 1)),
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
          style: { width: y + 3, height: k + 3 },
          children: T.map((V) => {
            const Q = V.cols * N - Pt, se = V.rows * M - Pt, me = z(V.name), it = me && Q >= me.length * 6 + 8 && se >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": v(V.name),
                "aria-label": me ? `Compartment ${me} mm` : `Compartment ${V.cols} by ${V.rows} ${V.cols * V.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Ye) => {
                  if (Ye.key !== "Enter" && Ye.key !== " ") return;
                  Ye.preventDefault();
                  const Oe = { c0: V.col, r0: V.row, c1: V.col + V.cols - 1, r1: V.row + V.rows - 1 };
                  c(Ye.shiftKey && l ? { c0: Math.min(l.c0, Oe.c0), r0: Math.min(l.r0, Oe.r0), c1: Math.max(l.c1, Oe.c1), r1: Math.max(l.r1, Oe.r1) } : Oe);
                },
                className: $(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  v(V.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Pt / 2 + V.col * N + Pt / 2,
                  top: Pt / 2 + V.row * M + Pt / 2,
                  width: Q,
                  height: se
                },
                children: it ? me : null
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
          onClick: () => P && B(U5(a, P)),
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
          onClick: () => E && B(H5(a, E.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            E ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ b("div", { className: "flex gap-1.5", children: [
      G("across", h, (V) => G5(a, V)),
      G("deep", m, (V) => q5(a, V))
    ] }),
    H ? /* @__PURE__ */ b("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      H,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const bp = pe.out, wp = 2.5, cr = 20, Q5 = 10;
function Z5({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [s, o] = I("idle"), a = F("idle"), l = F(!1), c = F(0), d = F(0), f = F(0), h = F(null), m = F(e);
  m.current = e;
  const p = Me((N) => {
    a.current = N, o(N);
  }, []), g = Me(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), w = Me(
    (N) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = N ?? null, l.current = !0, p("holding"), Mn("press"), f.current)) return;
      d.current = performance.now();
      const M = (T) => {
        const P = Math.max(0, Math.min(64, T - d.current));
        if (d.current = T, c.current += l.current ? P : -P * wp, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(cr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const C = Math.min(cr, Math.floor(c.current / t * cr));
        r((S) => S === C ? S : C), f.current = requestAnimationFrame(M);
      };
      f.current = requestAnimationFrame(M);
    },
    [n, t, p]
  ), y = Me(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return _(() => {
    const N = () => y(), M = () => {
      document.hidden && y();
    };
    return window.addEventListener("blur", N), document.addEventListener("visibilitychange", M), () => {
      window.removeEventListener("blur", N), document.removeEventListener("visibilitychange", M), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [y]), { bind: {
    onPointerDown: (N) => {
      N.pointerType === "mouse" && N.button !== 0 || (N.currentTarget.setPointerCapture?.(N.pointerId), w({ x: N.clientX, y: N.clientY }));
    },
    onPointerMove: (N) => {
      const M = h.current;
      a.current !== "holding" || !M || Math.hypot(N.clientX - M.x, N.clientY - M.y) > Q5 && y();
    },
    onPointerUp: y,
    onPointerCancel: y,
    onPointerLeave: y,
    onKeyDown: (N) => {
      if (N.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (N.preventDefault(), g());
        return;
      }
      N.repeat || (N.key === " " || N.key === "Enter") && (N.preventDefault(), w());
    },
    onKeyUp: (N) => {
      (N.key === " " || N.key === "Enter") && y();
    },
    onBlur: y,
    onClick: (N) => N.preventDefault(),
    onContextMenu: (N) => N.preventDefault()
  }, phase: s, progress: i / cr, reset: g };
}
function J5({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = Z5({ onConfirm: i, holdMs: n, disabled: s }), d = ye(), f = ut(), h = l === "committed", m = Math.round(n / 100) / 10, p = ih(0), g = tb(p, (w) => `inset(0 ${(1 - w) * 100}% 0 0)`);
  return _(() => {
    if (!h) return;
    const w = setTimeout(c, 1600);
    return () => clearTimeout(w);
  }, [h, c]), _(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const k = Ro(p, 1, { duration: te.tick, ease: "linear" });
      return () => k.stop();
    }
    const w = p.get();
    if (l === "holding") {
      const k = Ro(p, 1, { duration: n * (1 - w) / 1e3, ease: "linear" });
      return () => k.stop();
    }
    const y = Ro(p, 0, { duration: n * w / wp / 1e3, ease: bp });
    return () => y.stop();
  }, [l, n, d, p]), /* @__PURE__ */ b(
    he,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u($u, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          J.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u($u, { committed: h, label: e, confirmLabel: t })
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
function $u({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: te.settle, ease: bp };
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
const e3 = pe.out;
function t3({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = F(null), a = F(null);
  return _(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ b(
    J.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: te.settle, ease: e3 },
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
          /* @__PURE__ */ u(he, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(J5, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(he, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function w4({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [s, o] = I(null);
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
      t3,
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
      oo,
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
function n3({ variants: e, onSave: t, onDone: n }) {
  const i = F(null), [r, s] = I(""), [o, a] = I(!1), [l, c] = I(null), d = r.trim(), f = e.some((m) => m.name === d);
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
function i3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -vp(e));
  return { lo: _r(Math.floor(n / r) * r, r), hi: _r(Math.ceil(i / r) * r, r), step: r };
}
function r3(e, t) {
  const n = i3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function o3(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
function vp(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function _r(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const s3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Vi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : s3.has(e.kind);
}
const Hs = 200;
function a3(e, t) {
  const n = {};
  for (const i of e) {
    if (!Vi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function v4(e, t, n, i) {
  const r = e.filter(Vi), s = n.filter((o) => r.every((a) => (t[a.name] ?? a.default) === (o.values[a.name] ?? a.default)));
  return s.find((o) => o.name === i) ?? s[0] ?? null;
}
const zu = "More";
function l3(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(zu, [...t.get(zu) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const c3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Xi = (e) => e.kind === "int" && !c3.test(e.name);
function u3(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? Xi(i) : i.kind !== "float"), n = e.filter(Vi);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function d3(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !Xi(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function kp(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function f3(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const h3 = /* @__PURE__ */ new Set(["str", "bool", "int", "float"]);
function Ko(e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of e) {
    if (Array.isArray(s) || !h3.has(s.kind)) continue;
    const [, o, a] = /^(\D*[^\d_])_?(\d+)$/.exec(Mp(s)) ?? [];
    if (!o) continue;
    const l = [o, s.kind, Xi(s), Np(s)].join(), c = t.get(l) ?? { label: re(o), items: [] };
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
const p3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, m3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, g3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Np(e) {
  return g3.test(e.name) || e.name.endsWith("_mm") ? "mm" : p3.test(e.name) ? "°" : m3.test(e.name) ? "" : "mm";
}
const Mp = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, Sp = (e) => re(Mp(e)), x3 = pe.out, Bu = 4, y3 = 60;
function b3(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function ur(e, t, n) {
  return String(t ? Math.round(e) : _r(e, n));
}
function w3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function v3({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function k3({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const s = ye(), o = ut();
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
        transition: { duration: s ? 0 : te.settle, ease: x3 },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function ai({ param: e, onReset: t }) {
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
function Tp({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const [o, a] = I(() => ur(e, t, n)), l = F(!1);
  if (!l.current) {
    const y = ur(e, t, n);
    y !== o && a(y);
  }
  const c = (y) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, y)), d = () => {
    l.current = !1;
    const y = o3(o), k = c(t ? Math.round(y) : y);
    if (!Number.isFinite(y) || k === e) {
      a(ur(e, t, n));
      return;
    }
    s(k);
  }, f = (y, k, N) => {
    const M = c(Math.max(Math.min(r, e), t ? Math.round(y + k * N) : _r(y + k * N, N)));
    return M !== e && s(M), M;
  }, h = F(null), m = F(0), p = (y) => {
    y.button === 0 && (h.current = { x: y.clientX, from: e, step: n, scrubbing: !1 });
  }, g = (y) => {
    const k = h.current;
    if (!k) return;
    const N = y.clientX - k.x;
    if (!k.scrubbing) {
      if (Math.abs(N) < Bu) return;
      k.scrubbing = !0, y.currentTarget.setPointerCapture?.(y.pointerId);
    }
    const M = e;
    if (f(k.from, Math.round(N / Bu), k.step) === M) return;
    const P = Date.now();
    P - m.current >= y3 && (m.current = P, Mn("tick"));
  }, w = (y) => {
    const k = h.current;
    h.current = null, k?.scrubbing && y.currentTarget.hasPointerCapture?.(y.pointerId) && y.currentTarget.releasePointerCapture(y.pointerId);
  };
  return {
    value: o,
    onChange: (y) => {
      l.current = !0, a(y.target.value);
    },
    onBlur: d,
    onPointerDown: p,
    onPointerMove: g,
    onPointerUp: w,
    onPointerCancel: w,
    onKeyDown: (y) => {
      if (y.key === "Enter" && d(), y.key === "Escape") {
        const k = h.current;
        h.current = null, l.current = !1, k?.scrubbing ? s(k.from) : a(ur(e, t, n));
      }
      (y.key === "ArrowUp" || y.key === "ArrowDown") && (y.preventDefault(), f(e, (y.key === "ArrowUp" ? 1 : -1) * (y.shiftKey ? 10 : 1), n));
    }
  };
}
function Cp({ param: e, onValue: t }) {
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
const Gs = "mono-value shrink-0 font-normal text-muted", Ap = (e) => $("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft"), Pp = (e, t) => ({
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
function Ep({ id: e, param: t, value: n, dirty: i, unit: r = Np(t), invalid: s, holeCount: o, number: a, className: l, onValue: c }) {
  const d = t.kind === "int", f = d ? 1 : Math.min(r3(t, d).step, 10 ** -vp(n)), h = Tp({ value: n, int: d, step: f, param: t, floor: t.default > 0 ? 0 : void 0, onValue: c }), m = o ? `${e}-holes` : void 0;
  return /* @__PURE__ */ b("span", { className: $("flex items-center gap-1 rounded-[4px] border px-[7px] focus-within:border-accent", s ? "border-fail" : a && i ? "border-accent/60" : "border-line", l), children: [
    m ? /* @__PURE__ */ b("span", { className: "sr-only", id: m, children: [
      "Sizes ",
      o === 1 ? "one through hole" : `${o} through holes`,
      "."
    ] }) : null,
    a ? /* @__PURE__ */ u("label", { htmlFor: e, className: Gs, children: a }) : null,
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
function N3(e) {
  const { id: t, param: n, dirty: i, invalid: r, onSizeHighlight: s, onValue: o } = e;
  return /* @__PURE__ */ b("div", { className: "flex h-[30px] items-center gap-2 px-3.5", ...Pp(n.name, s), children: [
    /* @__PURE__ */ u("label", { htmlFor: t, title: n.description, className: $(Ap(i), r && "text-fail!"), children: Sp(n) }),
    i ? /* @__PURE__ */ u(Cp, { param: n, onValue: o }) : null,
    /* @__PURE__ */ u(Ep, { ...e, className: "h-6 w-[76px] shrink-0" })
  ] });
}
function Wr({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const s = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), o = t.max ?? 1 / 0, a = Tp({ value: n, int: !0, step: 1, param: t, floor: s, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${re(kp(t.name)).toLowerCase()}`,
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
function M3({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ b("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: Ap(i), children: re(kp(t.name)) }),
    i ? /* @__PURE__ */ u(Cp, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(Wr, { id: e, param: t, value: n, onValue: r })
  ] });
}
function S3({ label: e, open: t, onOpen: n }) {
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
function T3({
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
    i ? /* @__PURE__ */ u(ai, { param: t, onReset: () => r(t.default) }) : null,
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
function C3({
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
        i ? /* @__PURE__ */ u(ai, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Hs * 0.8 ? /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Hs
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      Dp,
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
function Dp({ id: e, value: t, label: n, className: i, onValue: r }) {
  const s = F(t);
  return /* @__PURE__ */ u(
    "input",
    {
      id: e,
      type: "text",
      value: t,
      "aria-label": n,
      maxLength: Hs,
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
function A3({ run: e, prefix: t, values: n, dirty: i, holes: r, onSizeHighlight: s, onValue: o, onReset: a }) {
  const { label: l, items: c } = e, d = c.filter(({ param: p }) => p.name in i).map(({ param: p }) => p), [{ param: f }] = c, h = f.kind === "bool", m = f.kind === "str" && c.some(({ param: p }) => String(p.default).length > 8);
  return /* @__PURE__ */ b("div", { role: "group", "aria-label": l, className: $("flex px-3.5 py-1", h ? "flex-wrap items-center justify-between gap-x-3 gap-y-1.5" : "flex-col gap-1.5"), children: [
    /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", d.length ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: l }),
      d.length ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: `Back to default: ${d.map((p) => Sp(p).toLowerCase()).join(", ")}`,
          "aria-label": `Reset ${l.toLowerCase()} to default`,
          onClick: () => a(d),
          className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ) : null
    ] }),
    /* @__PURE__ */ u("div", { className: h ? "flex flex-wrap gap-1" : $("grid gap-1.5", m ? "grid-cols-1" : "grid-cols-2"), children: c.map(({ number: p, param: g }) => {
      const w = t + g.name, y = n[g.name] ?? g.default, k = g.name in i;
      if (h)
        return /* @__PURE__ */ u(
          "button",
          {
            id: w,
            type: "button",
            role: "switch",
            "aria-checked": y,
            "aria-label": re(g.name),
            title: `${re(g.name)}: ${y ? "on" : "off"}${g.description ? `
${g.description}` : ""}`,
            onClick: () => o(g.name, !y),
            className: $(
              "mono-value h-6 min-w-[26px] rounded-[4px] border px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              y ? "border-ink bg-ink text-ground" : "border-line font-normal text-muted hover:text-ink"
            ),
            children: p
          },
          w
        );
      if (g.kind === "str")
        return /* @__PURE__ */ b("span", { title: g.description, className: $("flex h-7 min-w-0 items-center gap-1.5 rounded-[4px] border px-[7px] focus-within:border-accent", k ? "border-accent/60" : "border-line"), children: [
          /* @__PURE__ */ u("label", { htmlFor: w, className: Gs, children: p }),
          /* @__PURE__ */ u(Dp, { id: w, label: re(g.name), value: String(y), onValue: (M) => o(g.name, M), className: "min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" })
        ] }, w);
      if (Xi(g))
        return /* @__PURE__ */ b("span", { title: g.description, className: "flex min-w-0 items-center justify-between gap-1", children: [
          /* @__PURE__ */ u("label", { htmlFor: w, className: Gs, children: p }),
          /* @__PURE__ */ u(Wr, { narrow: !0, id: w, param: g, value: y, onValue: (M) => o(g.name, M) })
        ] }, w);
      const N = r?.filter((M) => M.param === g.name).length;
      return /* @__PURE__ */ u("span", { title: g.description, className: "flex min-w-0", ...Pp(g.name, N ? s : void 0), children: /* @__PURE__ */ u(Ep, { id: w, param: g, number: p, value: y, dirty: k, holeCount: N, onValue: (M) => o(g.name, M), className: "h-7 min-w-0 flex-1" }) }, w);
    }) })
  ] });
}
function P3({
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
      i ? /* @__PURE__ */ u(ai, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(z5, { id: e, options: a, fonts: s ?? [], value: n, sample: o, onValue: r }) : c ? /* @__PURE__ */ u(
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
const ju = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function E3({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = n.toLowerCase(), o = ju.some((a) => a.hex === s);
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
        i ? /* @__PURE__ */ u(ai, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: s })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      ju.map((a) => /* @__PURE__ */ u(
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
function D3({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: s
}) {
  const [o, a] = I(!1), [l, c] = I(null), d = r?.kept ?? [], f = F(s);
  f.current = s;
  const h = F(!0);
  _(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const m = async (g) => {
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
        i ? /* @__PURE__ */ u(ai, { param: t, onReset: () => s(t.default) }) : null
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
const R3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function k4({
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
  note: w,
  artwork: y,
  variants: k = [],
  onSaveVariant: N,
  fonts: M
}) {
  const T = F(h);
  T.current = h;
  const P = Ee(() => i.filter(Vi), [i]), C = Ee(() => i.filter((O) => !Vi(O)), [i]), { choices: S, rest: E } = Ee(() => u3(P), [P]), v = Ee(() => {
    const O = (Z) => Z.kind === "layout" || Z.kind === "artwork" || Z.kind === "str";
    return Ko(f3([...S.filter(O), ...S.filter((Z) => !O(Z))]));
  }, [S]), { lead: z, folds: H } = Ee(() => l3(E), [E]), [B, oe] = I({}), j = (O) => B[O] ?? S.length === 0, ie = P.find((O) => O.kind === "str" && O.name === "text") ?? P.find((O) => O.kind === "str"), Y = ie ? String(d[ie.name] ?? ie.default) : "", G = Ee(() => a3(i, d), [i, d]), V = Object.keys(G).length, Q = !S.some((O) => O.name in G) && E.every((O) => !(O.name in G) || O.kind === "int" || O.kind === "float"), [se, me] = I(!1), it = se ? null : w, Ye = F(null), Oe = Me((O) => {
    if (O)
      return () => {
        O.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && Ye.current?.textContent && Ye.current.focus();
        });
      };
  }, []);
  se && V === 0 && me(!1);
  const Ue = ut(), St = F(void 0);
  Ge(() => {
    if (!t || St.current === t) return;
    const O = H.find((le) => le.params.some((ve) => ve.name === t.param));
    if (O && !j(O.name)) {
      oe((le) => ({ ...le, [O.name]: !0 }));
      return;
    }
    St.current = t;
    const Z = document.getElementById(Ue + t.param);
    Z?.focus({ preventScroll: !0 }), Z?.scrollIntoView?.({ block: "nearest" });
  }, [t, H, B, Ue]);
  const Te = (O, Z) => {
    f({ ...d, [O]: Z });
  }, qt = p?.size_mm ? [p.size_mm[0], p.size_mm[1]] : null, nn = (O, Z) => {
    const le = String(d[O.name] ?? O.default);
    return /* @__PURE__ */ u(
      Y5,
      {
        param: O,
        value: le,
        dirty: Z,
        footprint: qt,
        sizes: p?.compartments?.find((ve) => ve.layout === le)?.cells ?? null,
        reset: Z ? /* @__PURE__ */ u(ai, { param: O, onReset: () => Te(O.name, O.default) }) : null,
        onValue: (ve) => Te(O.name, ve)
      },
      O.name
    );
  }, It = (O) => d[O.name] ?? O.default, rt = (O) => {
    const Z = { id: `${Ue}${O.name}`, param: O, dirty: O.name in G }, le = d[O.name] ?? O.default;
    if (O.kind === "bool") return /* @__PURE__ */ u(T3, { ...Z, value: le, onValue: (ge) => Te(O.name, ge) }, O.name);
    if (Xi(O)) return /* @__PURE__ */ u(M3, { ...Z, value: It(O), onValue: (ge) => Te(O.name, ge) }, O.name);
    if (O.kind === "int" || O.kind === "float") {
      const ge = e?.filter((dt) => dt.param === O.name).length;
      return /* @__PURE__ */ u(
        N3,
        {
          ...Z,
          holeCount: ge,
          onSizeHighlight: ge ? n : void 0,
          value: le,
          onValue: (dt) => Te(O.name, dt)
        },
        O.name
      );
    }
    if (O.kind === "choice")
      return /* @__PURE__ */ u(P3, { ...Z, value: String(le), onValue: (ge) => Te(O.name, ge), fonts: M, sample: Y }, O.name);
    if (O.kind === "artwork")
      return /* @__PURE__ */ u(D3, { ...Z, value: String(le), source: y, onValue: (ge) => Te(O.name, ge) }, O.name);
    if (O.kind === "layout") return nn(O, Z.dirty);
    const ve = O.kind === "str" ? C3 : E3;
    return /* @__PURE__ */ u(ve, { ...Z, value: String(le), onValue: (ge) => Te(O.name, ge) }, O.name);
  }, Kt = (O) => {
    if ("items" in O)
      return /* @__PURE__ */ u(
        A3,
        {
          run: O,
          prefix: Ue,
          values: d,
          dirty: G,
          holes: e,
          onSizeHighlight: n,
          onValue: Te,
          onReset: (Z) => f({ ...d, ...Object.fromEntries(Z.map((le) => [le.name, le.default])) })
        },
        O.items[0].param.name
      );
    if (Array.isArray(O)) {
      const [Z, le] = O, ve = Z.name in G || le.name in G, ge = re(Z.name.slice(0, -2));
      return /* @__PURE__ */ b("div", { role: "group", "aria-label": ge, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [Z.description, le.description].filter(Boolean).join(`
`), className: $("text-label min-w-0 truncate", ve ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: ge }),
        ve ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${Z.default} × ${le.default}`,
            "aria-label": `Reset ${ge.toLowerCase()} to default`,
            onClick: () => f({ ...d, [Z.name]: Z.default, [le.name]: le.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(Wr, { narrow: !0, id: Ue + Z.name, param: Z, value: It(Z), onValue: (dt) => Te(Z.name, dt) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(Wr, { narrow: !0, id: Ue + le.name, param: le, value: It(le), onValue: (dt) => Te(le.name, dt) })
      ] }, Z.name);
    }
    return rt(O);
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
          const le = ["pointerup", "pointercancel", "blur"], ve = () => {
            for (const ge of le) window.removeEventListener(ge, ve);
            T.current?.(!1);
          };
          for (const ge of le) window.addEventListener(ge, ve);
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
          v.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: v.map(Kt) }) : null,
          /* @__PURE__ */ b("div", { className: "flex flex-col not-first:border-t not-first:border-line-soft has-[>[data-rest]:empty]:hidden", children: [
            a ? /* @__PURE__ */ u(S3, { label: E.length > 0 ? d3(E) : "More", open: o, onOpen: a }) : null,
            /* @__PURE__ */ b("div", { "data-rest": !0, hidden: !o, className: o ? "flex flex-col empty:hidden" : void 0, children: [
              C.length > 0 ? /* @__PURE__ */ b(X, { children: [
                /* @__PURE__ */ u(v3, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: C.map((O) => /* @__PURE__ */ b("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: O.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(q, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: re(O.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(d[O.name] ?? O.default) })
                ] }, O.name)) })
              ] }) : null,
              z.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: Ko(z).map(Kt) }) : null,
              H.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: H.map((O) => /* @__PURE__ */ u(
                k3,
                {
                  fold: O,
                  open: j(O.name),
                  changed: O.params.some((Z) => Z.name in G),
                  onToggle: () => oe((Z) => ({ ...Z, [O.name]: !j(O.name) })),
                  children: Ko(O.params).map(Kt)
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
        ref: Ye,
        tabIndex: -1,
        role: "status",
        className: it ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: it
      }
    ),
    V > 0 && se && N ? /* @__PURE__ */ u("div", { ref: Oe, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      n3,
      {
        variants: k,
        onSave: N,
        onDone: () => me(!1)
      }
    ) }) : V > 0 && !(r && s) ? /* @__PURE__ */ b("div", { ref: Oe, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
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
          I5,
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
        N && !s ? /* @__PURE__ */ u(
          he,
          {
            title: "Keep these values under a name, and switch between them at the top of Part settings.",
            onClick: () => me(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null
  ] });
}
function N4({ stats: e, building: t, now: n, room: i, onChooseJoint: r }) {
  if (!e?.size_mm) return null;
  const s = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ b("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(_u, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(_u, { label: e.finished_bbox ? "With fins" : void 0, size: n ?? e.size_mm, fading: t }),
    i ? /* @__PURE__ */ u("span", { className: "text-xs leading-4", title: i.title, children: i.text }) : null,
    s ? /* @__PURE__ */ b("span", { className: "text-caption", children: [
      "Prints in ",
      s,
      " pieces",
      e.joint ? `, ${R3[e.joint]}` : null
    ] }) : null,
    s && e.joint && r ? /* @__PURE__ */ u(he, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: r, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ b("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        w3(e.meshes)
      ] })
    ) : null
  ] });
}
function _u({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ b("span", { className: $("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: b3(t) })
  ] });
}
const Rp = Ys(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = F(null);
  return nd(l, () => c.current), Yh(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : ld(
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
}), Lp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Vp = "nurb.exportFormat";
function L3() {
  try {
    const e = localStorage.getItem(Vp);
    if (Lp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function M4({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = I(L3), [c, d] = I(!1), [f, h] = I(null), [m, p] = I(null), g = F(null), w = F(null), y = F(null), k = F(null), N = F(0);
  nd(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => y.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = F({ partId: t, revision: r, runId: s });
  _(() => {
    const S = M.current;
    S.partId === t && Object.is(S.revision, r) && Object.is(S.runId, s) || (M.current = { partId: t, revision: r, runId: s }, N.current += 1, h(null), p(null));
  }, [t, r, s]), _(() => {
    if (!c) return;
    const S = (v) => {
      const z = v.target;
      g.current?.contains(z) || k.current?.contains(z) || d(!1);
    }, E = (v) => {
      if (v.key === "Escape") {
        d(!1), w.current?.focus();
        return;
      }
      if (v.key !== "ArrowDown" && v.key !== "ArrowUp") return;
      const z = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (z.length === 0) return;
      v.preventDefault();
      const H = v.key === "ArrowDown" ? 1 : -1, B = z.indexOf(document.activeElement), oe = B === -1 ? H === 1 ? 0 : z.length - 1 : (B + H + z.length) % z.length;
      z[oe].focus();
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", E), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", E);
    };
  }, [c]);
  const T = async (S, E) => {
    const v = ++N.current;
    h(S), p(null);
    try {
      await E(), v === N.current && d(!1);
    } catch (z) {
      if (v !== N.current) return;
      p(z instanceof Error ? z.message : "The download did not finish."), d(!0);
    } finally {
      v === N.current && h(null);
    }
  }, P = (S) => T(S, () => n(S)), C = (S) => {
    l(S);
    try {
      localStorage.setItem(Vp, S);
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
          ref: w,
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
      Rp,
      {
        ref: k,
        anchor: w,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: Pi(r) }) : null
          ] }),
          m ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ b(
            "div",
            {
              ref: y,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Lp.map((S) => {
                  const E = f === S.format, v = !o && a === S.format;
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
                          v ? /* @__PURE__ */ u(q, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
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
function S4({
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
function rl({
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
const qs = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", $n = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", dr = "text-caption text-muted";
function T4({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = I("catalog"), [c, d] = I(""), [f, h] = I(null), [m, p] = I(""), [g, w] = I("256"), [y, k] = I("256"), [N, M] = I("256"), [T, P] = I(""), [C, S] = I(""), [E, v] = I(null);
  _(() => {
    const j = (ie) => {
      ie.key === "Escape" && o();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [o]);
  const z = Ee(() => {
    const j = c.trim().toLowerCase(), ie = j ? e.filter(
      (V) => V.label.toLowerCase().includes(j) || V.brand.toLowerCase().includes(j) || qs(V.bed).toLowerCase().includes(j)
    ) : e, Y = [], G = /* @__PURE__ */ new Map();
    for (const V of ie)
      G.has(V.brand) || (G.set(V.brand, []), Y.push(V.brand)), G.get(V.brand).push(V);
    return Y.map((V) => ({ brand: V, rows: G.get(V) }));
  }, [e, c]), H = (j) => {
    j && !m.trim() && p(j.trim()), v(null), l("custom");
  }, B = () => {
    if (!s) return;
    const j = m.trim();
    if (!j) {
      v("Give this printer a name.");
      return;
    }
    const ie = [Number(g), Number(y), Number(N)];
    if (ie.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      v("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    v(null), s({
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
              rl,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Ui, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ u(
                  Rs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (j) => {
                      v(null), l(j);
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
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: qs(ie.bed) })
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
                /* @__PURE__ */ u(he, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ u(
                  he,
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
                      /* @__PURE__ */ u("span", { className: dr, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: $n,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (j) => p(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: dr, children: "Build volume (mm)" }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${$n} font-mono tabular-nums`,
                              value: g,
                              onChange: (j) => w(j.target.value)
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
                              className: `${$n} font-mono tabular-nums`,
                              value: y,
                              onChange: (j) => k(j.target.value)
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
                              className: `${$n} font-mono tabular-nums`,
                              value: N,
                              onChange: (j) => M(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: dr, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "slicer-app",
                          className: $n,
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
                      /* @__PURE__ */ u("span", { className: dr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: $n,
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
                    /* @__PURE__ */ u(he, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ u(he, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const fn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", pi = "text-caption text-muted";
function C4({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: s,
  onReset: o,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = I(l), [f, h] = I(e.nozzle), [m, p] = I(String(e.bed[0] ?? 256)), [g, w] = I(String(e.bed[1] ?? 256)), [y, k] = I(String(e.bed[2] ?? 256)), [N, M] = I(e.slicer ?? ""), [T, P] = I(e.slicer_app ?? ""), [C, S] = I(null), [E, v] = I(l);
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
    const oe = [Number(m), Number(g), Number(y)];
    if (oe.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), v(c), s({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [oe[0], oe[1], oe[2]],
      slicer: N.trim(),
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
              rl,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Ui, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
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
                        /* @__PURE__ */ u("span", { className: pi, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: fn,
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
                        /* @__PURE__ */ u("span", { className: pi, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: fn, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ b("option", { value: B, children: [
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
                        /* @__PURE__ */ u("span", { className: pi, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ b("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          qs(e.default_bed),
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
                              className: `${fn} font-mono tabular-nums`,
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
                              className: `${fn} font-mono tabular-nums`,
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
                              className: `${fn} font-mono tabular-nums`,
                              value: y,
                              onChange: (B) => k(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: pi, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: fn,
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
                      /* @__PURE__ */ u("span", { className: pi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: fn,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: N,
                          onChange: (B) => M(B.target.value)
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
                    /* @__PURE__ */ u(he, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(he, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const V3 = "" + new URL("nurb-lockup.svg", import.meta.url).href, I3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, F3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, O3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, $3 = "" + new URL("favicon.svg", import.meta.url).href, z3 = "" + new URL("auth-plane.svg", import.meta.url).href, B3 = "" + new URL("ghost-bracket.svg", import.meta.url).href, j3 = "" + new URL("404-squiggle.svg", import.meta.url).href, ol = { lockup: V3, mark: I3, markOutline: F3, markSmall: O3, favicon: $3, authPlane: z3, ghostBracket: B3, squiggle: j3 }, sl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), mi = 240, fr = 148;
function Qt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Ip({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((v) => v > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((v) => v / s), c = [
    Qt(0, 0, 0),
    Qt(o, 0, 0),
    Qt(o, a, 0),
    Qt(0, a, 0),
    Qt(0, 0, l),
    Qt(o, 0, l),
    Qt(o, a, l),
    Qt(0, a, l)
  ], d = c.map((v) => v[0]), f = c.map((v) => v[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), g = Math.max(...f), w = Math.min((mi - 60) / (m - h), (fr - 40) / (g - p)), y = mi / 2 - (h + m) / 2 * w, k = fr / 2 - (p + g) / 2 * w, N = (v) => `${(c[v][0] * w + y).toFixed(1)},${(c[v][1] * w + k).toFixed(1)}`, M = `${N(4)} ${N(5)} ${N(6)} ${N(7)}`, T = `${N(3)} ${N(2)} ${N(6)} ${N(7)}`, P = `${N(1)} ${N(2)} ${N(6)} ${N(5)}`, C = mi / 2, S = Math.max(...c.map((v) => v[1])) * w + k + 6, E = (m - h) * w / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${mi} ${fr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ b("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ b("svg", { viewBox: `0 0 ${mi} ${fr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ b("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const _3 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', W3 = _3.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function A4({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: W3 }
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
const U3 = pe.out, H3 = { duration: 0 }, G3 = typeof window > "u" ? _ : Ge;
function q3({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = F(null), [r, s] = I({ status: "loading", instant: !1 }), o = F(t);
  o.current = t;
  const a = F(n);
  return a.current = n, G3(() => {
    const l = i.current, c = (p, g) => s((w) => w.status === p && w.instant === g ? w : { status: p, instant: g });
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
  className: d
}) {
  const f = ye() === !0, { ref: h, status: m, instant: p } = q3({ src: e, onReady: l, onError: c }), g = m === "ready", w = f || p, y = w ? H3 : { duration: te.arrive, ease: U3 };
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
              w ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: y
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(q, { name: "image" }) }) : null
      ]
    }
  );
}
const Wu = 3e4;
function X3(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return _(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Wu - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Wu : !1;
}
function P4({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = xb(e.bbox), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = lh(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = X3(c, e.buildingSince), h = Qh(), m = fd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
            ) : /* @__PURE__ */ u(Ip, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          oo,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Y3, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ b("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (d ? "" : Pi(e.revision)) })
        ] })
      ]
    }
  );
}
function Y3({ name: e, onDone: t }) {
  const [n, i] = I(e), r = F(!1), s = (o) => {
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
function E4({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Qh(), r = fd(), s = lh(e.builtAt), o = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ u(Ip, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        oo,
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
function D4({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ b("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: sl(ol.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(he, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(he, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function R4({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ b("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: sl(ol.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function L4({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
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
function Q3({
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
function V4({ children: e, className: t }) {
  return /* @__PURE__ */ u(Q3, { className: $("items-center justify-center", t), children: e });
}
const Uu = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Z3 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function J3(e, t) {
  return Z3.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const eN = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function I4({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !J3(s, t);
      return /* @__PURE__ */ b("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? eN(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${Uu.oring}` } : { backgroundColor: Uu[s.kind] ?? "#5A5E66" }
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
function F4(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function O4({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function $4() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function tN({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function z4({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(tN, { className: n, children: /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function B4({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
const nN = An(null);
function j4({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ve(nN);
  return /* @__PURE__ */ b("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      rl,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ u(Ui, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function iN({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function rN({ rows: e }) {
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(iN, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(q, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: re(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
const oN = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function _4({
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
  onFold: w
}) {
  const y = !!a && !l, k = g && !t, N = i ? /* @__PURE__ */ b("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, M = /* @__PURE__ */ b(X, { children: [
    r?.length ? /* @__PURE__ */ u(rN, { rows: r }) : null,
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
            hidden: e || y,
            className: e || y ? void 0 : $("panel flex min-h-0 flex-col overflow-hidden", k ? "max-w-full shrink-0" : "w-full"),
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
                    /* @__PURE__ */ u(q, { name: g ? "chevron-down" : "chevron-up", className: "ml-auto text-ink-soft" })
                  ]
                }
              ),
              /* @__PURE__ */ u("div", { className: k ? void 0 : "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto border-t border-line-soft", style: k ? void 0 : oN, children: o({ top: N, details: M }) })
            ]
          }
        ),
        /* @__PURE__ */ b("section", { ref: h, "aria-label": "Print", className: "panel mt-auto flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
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
          /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: f })
        ] })
      ]
    }
  );
}
const sN = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, aN = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function W4({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: s }) {
  const o = sN[n];
  return /* @__PURE__ */ b("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          o ? /* @__PURE__ */ u("span", { className: $("shrink-0", aN[n]), children: /* @__PURE__ */ u(q, { name: o }) }) : null,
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
function U4({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
const Fp = pe.out, Xo = 3;
function Hu(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function lN({ from: e, to: t }) {
  const [n, i] = [Hu(e), Hu(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function H4({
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
      transition: { duration: a ? 0 : te.settle, ease: Fp },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${Pi(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ b("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Pi(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ b("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, Xo).map((l) => /* @__PURE__ */ b("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: re(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: lN(l) })
            ] }, l.name)),
            r.length > Xo ? /* @__PURE__ */ b("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - Xo,
              " more"
            ] }) : null
          ] }) : null,
          r.length && s || o ? /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && s ? /* @__PURE__ */ u(he, { variant: "ink", onClick: s, children: "Undo" }) : null,
            o ? /* @__PURE__ */ u(he, { title: "Writes the request in the chat for you to send", onClick: o, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function G4({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = ye(), s = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(ze, { children: e.length > 0 ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : te.settle, ease: Fp },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }),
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
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(he, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function q4({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const Gu = pe.out;
function K4({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(cN, { expected: t ?? null, label: n }, "building") : null });
}
function X4({ children: e, hint: t }) {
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
function cN({ expected: e, label: t }) {
  const n = ye(), [i] = I(() => performance.now()), [r, s] = I(0), [o, a] = I(!1);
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
      animate: { opacity: 1, y: 0, transition: { duration: te.settle, ease: Gu, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: te.settle, ease: Gu },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: ri(r) }),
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
const uN = 12;
function Y4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s] = I(() => performance.now()), [o, a] = I(0);
  _(() => {
    const c = setInterval(() => a((performance.now() - s) / 1e3), 100);
    return () => clearInterval(c);
  }, [s]);
  const l = !!n && !!i && n <= i;
  return /* @__PURE__ */ b("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: sl(ol.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ b("div", { className: "flex h-5 w-full items-center gap-3", children: [
        l ? /* @__PURE__ */ u("span", { role: "progressbar", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": i, "aria-valuenow": n, className: "h-1 flex-1 overflow-hidden rounded-[2px] bg-panel-edge", children: /* @__PURE__ */ u("span", { className: "block h-full origin-left bg-accent transition-transform duration-200 motion-reduce:transition-none", style: { transform: `scaleX(${n / i})` } }) }) : /* @__PURE__ */ u("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
        /* @__PURE__ */ u("span", { className: `text-label font-normal text-muted tabular-nums ${l ? "min-w-11 text-right" : "flex-1 text-left"}`, children: l ? `${n} of ${i}` : ri(o) })
      ] }),
      /* @__PURE__ */ u("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: o >= uN ? r : null })
    ] })
  ] });
}
const Op = pe.out, dN = 3e3;
function Q4({ on: e }) {
  const t = ye();
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : te.settle, ease: Op },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function Z4({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = ye(), a = F(e), [l, c] = I(!1), [d, f] = I(!1), h = d || r;
  _(() => {
    const g = a.current;
    if (a.current = e, f(!1), e || !g || !i) return c(!1);
    c(!0);
    const w = setTimeout(() => c(!1), dN);
    return () => clearTimeout(w);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : te.settle, ease: Op }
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
const fN = pe.out;
function J4({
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
      transition: { duration: s ? 0 : te.settle, ease: fN },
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
          t || !n ? null : /* @__PURE__ */ u(he, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(he, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const qu = pe.out;
function hN(e, t = 900) {
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = F(e), s = F(null);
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
function eM({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = hN(e, i), l = ye(), c = t ? t(e) : String(e), [d, f] = I(c);
  _(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : te.settle, ease: qu }, m = { duration: l ? 0 : te.tick * 2, ease: qu };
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
const pN = pe.out, Ku = [100, 93, 97, 88, 95, 91];
function mN(e, t) {
  return t > 1 && e === t - 1 ? 62 : Ku[(e * 7 + 3) % Ku.length];
}
function gN({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = I(!1), s = F(0);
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
function tM({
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
  const { showSkeleton: c } = gN({ loading: e, delay: s, minVisible: o }), d = ye(), f = F(null), h = F(null), [m, p] = I(!1), g = r ?? n * i, w = { duration: d ? 0 : te.settle, ease: pN };
  return _(() => {
    const y = f.current;
    if (!y || typeof ResizeObserver > "u") return;
    const k = () => p(y.scrollHeight - y.clientHeight > 1);
    k();
    const N = new ResizeObserver(k);
    return N.observe(y), h.current && N.observe(h.current), () => N.disconnect();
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
            transition: w,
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
            transition: w,
            children: Array.from({ length: n }, (y, k) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${mN(k, n)}%` } }) }, k))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Xu = pe.out, Yu = 0.35, xN = 2200;
function nM({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = ye(), l = ut(), [c, d] = I(0), f = e === null;
  _(() => {
    if (!f || a) return;
    const N = performance.now();
    let M = requestAnimationFrame(function T() {
      const P = Yu * (1 - Math.exp(-(performance.now() - N) / xN));
      d((C) => Math.max(C, P)), Yu - P > 2e-3 && (M = requestAnimationFrame(T));
    });
    return () => cancelAnimationFrame(M);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), w = !f && p >= 1, y = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, k = { duration: a ? 0 : te.settle, ease: Xu };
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
            transition: k,
            children: r
          }
        ),
        /* @__PURE__ */ b(
          J.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: k,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (N, M) => /* @__PURE__ */ u(
          J.span,
          {
            "data-lit": M < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: M < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : te.tick, ease: Xu }
          },
          M
        )) }) : /* @__PURE__ */ u(
          J.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: k
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: w ? s : f ? r : "" })
  ] });
}
const Yo = pe.out, Qu = { duration: 0 }, Zu = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function yN({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = I(t), o = e ?? r, a = F(n);
  a.current = n;
  const l = F(i);
  l.current = i;
  const c = Me((p) => {
    s(p), a.current?.(p);
  }, []), d = Me(() => c("folded"), [c]), f = Me(() => c("open"), [c]), h = Me(() => c(o === "open" ? "folded" : "open"), [c, o]), m = Me(() => {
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
function iM({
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
  const h = ye() === !0, m = ut(), p = `${m}-body`, g = `${m}-title`, { state: w, open: y, dismissed: k, toggle: N, fold: M, dismiss: T } = yN({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : te.settle, ease: Yo };
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      J.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: k ? 0 : "auto", opacity: k ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ b(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: $("rounded-[12px] border", Zu[r].surface, f),
            children: [
              /* @__PURE__ */ b("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0", Zu[r].mark), children: /* @__PURE__ */ u(q, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: N,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !y || (S.stopPropagation(), M());
                    },
                    "aria-expanded": y,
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
                          animate: { rotate: y ? 180 : 0 },
                          transition: h ? Qu : { duration: te.tick, ease: Yo },
                          children: /* @__PURE__ */ u(q, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ u(Ui, { icon: "xmark", label: d, onClick: T }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                J.div,
                {
                  id: p,
                  inert: !y,
                  initial: !1,
                  animate: { height: y ? "auto" : 0, opacity: y ? 1 : 0 },
                  transition: h ? Qu : { height: C, opacity: { duration: te.tick, ease: Yo, delay: y ? 0.05 : 0 } },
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
const bN = pe.out, $p = { duration: 0 }, wN = { duration: te.coast, ease: "linear", repeat: 1 / 0 };
function rM({ linger: e = 2e3 } = {}) {
  const [t, n] = I(null), i = F(0), r = F(null), s = Me(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = Me(
    (f) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [s]
  ), a = Me((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = Me(() => {
    s(), n(null);
  }, [s]), c = Me(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), d = Me(
    (f) => {
      s(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [s]
  );
  return _(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: d, dismiss: l };
}
function oM({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ye() === !0, s = vN(e, r ? 0 : te.settle * 1e3), o = !e && s !== null, [a, l] = I(""), c = F(/* @__PURE__ */ new Set()), d = s?.tone ?? "working";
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
        transition: r ? $p : { duration: te.settle, ease: bN },
        style: { transformOrigin: "50% 0%" },
        className: $(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(kN, { tone: d, reduced: r }),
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
          t && d !== "working" ? /* @__PURE__ */ u(Ui, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function vN(e, t) {
  const [n, i] = I(e);
  return e && e !== n && i(e), _(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function kN({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(q, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : /* @__PURE__ */ u(
    J.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? $p : wN,
      children: /* @__PURE__ */ u(q, { name: "loader" })
    }
  );
}
const NN = pe.out, Ju = { duration: 0 }, MN = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function sM({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = MN,
  className: r
}) {
  const s = ye() === !0, [o, a] = I(0);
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
            exit: s ? { opacity: 0, transition: Ju } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Ju : { duration: te.settle, ease: NN },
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
const zp = pe.out, _n = { duration: 0 };
function SN({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function TN({ reduced: e }) {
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
      transition: { duration: e ? 0 : te.settle, ease: zp }
    }
  ) });
}
function CN() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function AN({ reduced: e }) {
  return /* @__PURE__ */ b(
    J.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? _n : { duration: te.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const PN = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function aM({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = SN({ steps: e, current: t, failed: n }), l = ye() === !0, [c, d] = I("");
  _(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : te.settle, ease: zp };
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
              exit: { opacity: 0, transition: _n },
              transition: f,
              children: /* @__PURE__ */ u(TN, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: _n },
              transition: f,
              children: /* @__PURE__ */ u(CN, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: _n },
              transition: f,
              children: /* @__PURE__ */ u(AN, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: _n },
              transition: _n
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: $("text-caption min-w-0 flex-1 truncate transition-colors", PN[h.status]), children: h.label }),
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
const EN = pe.out, Bp = /-?\d*\.?\d+/g, DN = "12", RN = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function LN(e) {
  const t = e.match(Bp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function VN(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Bp, DN);
    return { key: s, d: l, visible: !LN(l) };
  });
}
function lM({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = RN[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ee(() => VN(o, a), [o, a]), d = ye() ? { duration: 0 } : { duration: te.settle, ease: EN };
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
const jp = pe.out;
function IN({ value: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ze, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    J.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : te.tick, ease: jp },
      children: e
    },
    e
  ) }) });
}
function cM({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), s = F(!1), o = e.length;
  _(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Mn("scan"));
  }, [o]);
  const a = _a(!0), l = e[0];
  if (!l) return null;
  const c = i + o, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ b("div", { className: $("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ b("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(IN, { value: d }),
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
        transition: { duration: te.settle, ease: jp },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(he, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const FN = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function ON(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function ed(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(FN);
  if (!n) return t;
  for (const i of ON(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function $N(e, t) {
  const n = ed(e), i = ed(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function zN(e, t) {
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
function BN(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const td = 12;
function uM({ input: e, className: t }) {
  const [n, i] = I(null), [r, s] = I(!1), o = _a(n !== null), a = BN(e), l = a?.before !== void 0 ? $N(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = zN(a.before ?? "", a.after), f = r ? d : d.slice(0, td);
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
      !r && d.length > td ? /* @__PURE__ */ u(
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
const _p = pe.out;
function dM({ active: e, label: t = "Drop the photo here" }) {
  const n = ye() === !0;
  return /* @__PURE__ */ u(ze, { initial: !1, children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : te.tick, ease: _p },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function fM({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = I(0), o = ye() === !0;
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
      transition: { duration: o ? 0 : te.settle, ease: _p },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function hM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  n2 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  T4 as AddPrinterDialog,
  cM as ApprovalCard,
  c4 as AssistantMarkdown,
  K3 as BlurUpImage,
  l4 as BuildCard,
  H4 as BuildFailedBanner,
  he as Button,
  j4 as ChatPanel,
  iM as CollapsibleBanner,
  t3 as ConfirmDialog,
  fM as CyclingPlaceholder,
  h4 as DesignsCard,
  dM as DropHint,
  uM as EditChips,
  C4 as EditPrinterDialog,
  R4 as EmptyProject,
  D4 as EmptyShelf,
  M4 as ExportMenu,
  Rp as Floating,
  O4 as FloatingHeader,
  nN as FoldChatContext,
  I4 as HardwareList,
  tN as HeaderCell,
  $4 as HeaderDivider,
  B4 as HeaderIcons,
  z4 as HeaderStack,
  J5 as HoldToConfirm,
  q as Icon,
  Ui as IconButton,
  lM as IconMorph,
  Ip as IsoBox,
  oM as LiveActivity,
  I5 as LoadingButton,
  A4 as Lockup,
  d4 as MeasurementCard,
  oo as Menu,
  sM as NewItemsPill,
  rl as PanelStrip,
  _4 as ParamRail,
  k4 as ParamsPanel,
  P4 as PartCard,
  N4 as PartSize,
  S4 as PrinterMenu,
  G4 as ProblemsBanner,
  nM as ProgressBar,
  E4 as ProjectCard,
  W4 as RailDisclosure,
  Rs as SegmentedControl,
  U4 as SharpEdges,
  m4 as SizeCard,
  N3 as SizeRow,
  tM as SkeletonSwap,
  u4 as SpecCard,
  L4 as Stage,
  K4 as StageBuilding,
  Q3 as StageColumn,
  V4 as StageEmpty,
  q4 as StageNotice,
  X4 as StageSize,
  Y4 as StageWaiting,
  Z4 as StageWorking,
  aM as TaskSteps,
  dh as ToolStepCard,
  Sb as ToolStepGroup,
  x4 as ToolsCard,
  J4 as UpdateCard,
  eM as ValueFlash,
  w4 as VariantPicker,
  b4 as ViewerIsland,
  Q4 as WorkingFrame,
  Vi as adjustable,
  p4 as askedSizes,
  g4 as askedTools,
  qs as bedLine,
  ol as brand,
  zN as changedLines,
  a2 as changedSize,
  ah as clock,
  kp as countName,
  Mn as cue,
  v4 as currentVariant,
  vp as decimals,
  $N as diffDefaults,
  s2 as dimensionSource,
  a3 as dirtyValues,
  te as duration,
  pe as ease,
  ri as elapsedLabel,
  xb as formatBbox,
  a4 as initials,
  Sn as isDark,
  ed as keywordDefaults,
  tk as motionUnit,
  Sp as paramWords,
  hM as photoDescription,
  eN as plainRow,
  y4 as plug,
  r3 as rangeFor,
  JN as readSoundPrefs,
  Fm as readThemeChoice,
  lh as relativeTime,
  Pi as rev,
  e4 as setSoundEnabled,
  t4 as setSoundVolume,
  n4 as setThemeChoice,
  f4 as settledDesigns,
  i3 as sliderRange,
  BN as sourceEdit,
  u3 as splitParams,
  s4 as stackLabel,
  i4 as startTheme,
  _r as tidy,
  F4 as totalHardware,
  o3 as typedNumber,
  L5 as useAsyncAction,
  _a as useAutoHeight,
  Yh as useBeside,
  q3 as useBlurUpImage,
  yN as useCollapsibleBanner,
  Qh as useContextMenu,
  r4 as useCopyToClipboard,
  Z5 as useHoldToConfirm,
  fd as useIsDark,
  rM as useLiveActivity,
  gN as useSkeletonSwap,
  SN as useTaskSteps,
  hN as useValueFlash,
  re as words
};
