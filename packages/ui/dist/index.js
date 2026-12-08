import * as ai from "react";
import { useSyncExternalStore as Td, useState as I, useRef as L, useEffect as j, useCallback as Z, createContext as Bt, useLayoutEffect as $t, useId as Me, useContext as ue, useInsertionEffect as Vr, useMemo as de, Children as Sd, isValidElement as Ad, Fragment as Fr, createElement as Nd, forwardRef as Ir, Component as Cd } from "react";
import { jsx as u, jsxs as y, Fragment as q } from "react/jsx-runtime";
import V from "clsx";
import Pd from "react-markdown";
import { DirectionalLight as Md, HemisphereLight as Ed, Mesh as Ue, PlaneGeometry as Dd, MeshStandardMaterial as Or, ReplaceStencilOp as bi, NotEqualStencilFunc as Rd, DoubleSide as Br, Group as Ft, LineSegments as xt, EdgesGeometry as Xi, LineBasicMaterial as je, MeshBasicMaterial as st, GreaterDepth as Ld, BufferGeometry as un, BufferAttribute as dn, SphereGeometry as $r, Box3 as Jt, Vector3 as J, Quaternion as Gs, IncrementWrapStencilOp as vi, BackSide as Vd, AlwaysStencilFunc as Fd, DecrementWrapStencilOp as wi, FrontSide as Id, Frustum as Od, Matrix4 as Bd, BoxGeometry as $d, Scene as jd, Color as qs, PerspectiveCamera as zd, Plane as _d, WebGLRenderer as Ud, Raycaster as Wd, Vector2 as Hd, Sphere as Gd } from "three";
import { OrbitControls as qd } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as Ks } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as yl } from "react-dom";
const xl = {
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
function Kd(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(xl, e);
}
const jr = 0.05, Yd = 0.05, Xd = 1e-3, Qd = 4;
function Zd(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + jr);
}
function Jd(e, t, n, i) {
  const r = n.attack + n.decay + jr, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function ef(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function tf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + jr));
}
function nf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Xd) / Math.log(e.feedback)));
}
let ki = null;
function rf(e) {
  if (ki)
    return ki;
  const t = e.createGain();
  t.gain.value = Qd;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ki = t, t;
}
function Ys(e, t, n) {
  const i = e.currentTime, r = rf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? ef(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Zd(e, o, l, c) : Jd(e, o, l, c);
  }
  const a = (tf(t) + nf(t.shimmer) + Yd) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let kn = null, Qi = !0, Zi = 1;
function bl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function sf(e) {
  typeof e == "boolean" && (Qi = e);
}
function of(e) {
  Zi = bl(e, Zi);
}
function af() {
  if (kn)
    return kn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    kn = new e();
  } catch {
    return null;
  }
  return kn;
}
function lf(e = "chime", t) {
  if (!Qi || !Kd(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Zi * bl(t?.volume, 1);
  if (n === 0)
    return;
  const i = af();
  if (!i)
    return;
  const r = xl[e];
  if (i.state === "running")
    Ys(i, r, n);
  else
    try {
      i.resume().then(() => {
        Qi && i.state === "running" && Ys(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Rt = "nurb-sound-enabled", zr = "nurb-sound-volume", Xs = "nurb-completion-sound", _r = 0.6;
function ft(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Hn(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Ur(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : _r;
}
function k2() {
  const e = ft(Xs);
  e !== null && (e === "off" && ft(Rt) === null && Hn(Rt, "off"), Hn(Xs, null));
  const t = ft(Rt) !== "off", n = ft(zr), i = n === null ? _r : Ur(Number(n));
  return Wr(t, i), { enabled: t, volume: i };
}
function T2(e) {
  Hn(Rt, e ? null : "off"), Wr(e, cf());
}
function S2(e) {
  const t = Ur(e);
  Hn(zr, String(t)), Wr(ft(Rt) !== "off", t);
}
function cf() {
  const e = ft(zr);
  return e === null ? _r : Ur(Number(e));
}
function Wr(e, t) {
  try {
    sf(e), of(t);
  } catch {
  }
}
function ot(e, t) {
  if (!(typeof window > "u") && ft(Rt) !== "off")
    try {
      lf(e, t);
    } catch {
    }
}
const Ji = "nurb-theme", vl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function uf() {
  let e = null;
  try {
    e = localStorage.getItem(Ji);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function er() {
  const e = uf(), t = e === "dark" || e === "system" && !!vl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function A2(e) {
  try {
    e === "system" ? localStorage.removeItem(Ji) : localStorage.setItem(Ji, e);
  } catch {
  }
  er();
}
function N2() {
  er(), vl?.addEventListener("change", er);
}
const wl = () => document.documentElement.dataset.theme === "dark", df = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, kl = () => Td(df, wl, () => !1), W = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ee = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function C2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = I("idle"), o = L(null);
  j(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = Z(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Z(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!ff(l)) throw new Error("clipboard unavailable");
        ot("success"), t?.(l), s("copied");
      } catch (c) {
        ot("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function ff(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const hf = {
  share: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ y(q, { children: [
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
  loader: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ y(q, { children: [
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
  user: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function _({ name: e, className: t, ...n }) {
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
      children: hf[e]
    }
  );
}
const Hr = Bt({});
function fn(e) {
  const t = L(null);
  return t.current === null && (t.current = e()), t.current;
}
const pf = typeof window < "u", en = pf ? $t : j, hn = /* @__PURE__ */ Bt(null);
function Gr(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function bt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Le = (e, t, n) => n > t ? t : n < e ? e : n;
function tr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let wt = () => {
}, Ne = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (wt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(tr(t, n));
}, Ne = (e, t, n) => {
  if (!e)
    throw new Error(tr(t, n));
});
const Ye = {}, qr = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Kr = (e) => typeof e == "object" && e !== null, Yr = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Tl(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Re = /* @__NO_SIDE_EFFECTS__ */ (e) => e, pn = (...e) => e.reduce((t, n) => (i) => n(t(i))), It = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Gn {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Gr(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    bt(this.subscriptions, t);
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
const be = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Se = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Sl = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Qs = /* @__PURE__ */ new Set();
function li(e, t, n) {
  e || Qs.has(t) || (console.warn(tr(t, n)), Qs.add(t));
}
const mf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Al = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, gf = 1e-7, yf = 12;
function xf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Al(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > gf && ++a < yf);
  return s;
}
// @__NO_SIDE_EFFECTS__
function mn(e, t, n, i) {
  if (e === t && n === i)
    return Re;
  const r = (o) => xf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Al(r(o), t, i);
}
const Nl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Xr = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Cl = /* @__PURE__ */ mn(0.33, 1.53, 0.69, 0.99), Qr = /* @__PURE__ */ Xr(Cl), Pl = /* @__PURE__ */ Nl(Qr), Ml = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Qr(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Zr = (e) => 1 - Math.sin(Math.acos(e)), El = /* @__PURE__ */ Xr(Zr), Dl = /* @__PURE__ */ Nl(Zr), bf = /* @__PURE__ */ mn(0.42, 0, 1, 1), vf = /* @__PURE__ */ mn(0, 0, 0.58, 1), Rl = /* @__PURE__ */ mn(0.42, 0, 0.58, 1), Ll = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Vl(e, t) {
  return /* @__PURE__ */ Ll(e) ? e[mf(0, e.length, t)] : e;
}
const Fl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Zs = {
  linear: Re,
  easeIn: bf,
  easeInOut: Rl,
  easeOut: vf,
  circIn: Zr,
  circInOut: Dl,
  circOut: El,
  backIn: Qr,
  backInOut: Pl,
  backOut: Cl,
  anticipate: Ml
}, wf = (e) => typeof e == "string", Js = (e) => {
  if (/* @__PURE__ */ Fl(e)) {
    Ne(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ mn(t, n, i, r);
  } else if (wf(e))
    return Ne(Zs[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Zs[e];
  return e;
}, Tn = [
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
function kf(e) {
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
    schedule: (c, d = !1, f = !1) => {
      const p = f && i ? t : n;
      return d && o.add(c), p.add(c), c;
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
      const d = t;
      t = n, n = d, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const Tf = 40;
function Il(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Tn.reduce((b, A) => (b[A] = kf(o), b), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, g = () => {
    const b = Ye.useManualTiming, A = b ? r.timestamp : performance.now();
    n = !1, b || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(A - r.timestamp, Tf), 1)), r.timestamp = A, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Tn.reduce((b, A) => {
    const E = s[A];
    return b[A] = (N, T = !1, C = !1) => (n || x(), E.schedule(N, T, C)), b;
  }, {}), cancel: (b) => {
    for (let A = 0; A < Tn.length; A++)
      s[Tn[A]].cancel(b);
  }, state: r, steps: s };
}
const { schedule: K, cancel: Xe, state: ae, steps: Ti } = /* @__PURE__ */ Il(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Re, !0);
let Fn;
function Sf() {
  Fn = void 0;
}
const he = {
  now: () => (Fn === void 0 && he.set(ae.isProcessing || Ye.useManualTiming ? ae.timestamp : performance.now()), Fn),
  set: (e) => {
    Fn = e, queueMicrotask(Sf);
  }
}, Lt = (e) => Math.round(e * 1e5) / 1e5, Ol = (e) => (t) => typeof t == "string" && t.startsWith(e), Bl = /* @__PURE__ */ Ol("--"), Af = /* @__PURE__ */ Ol("var(--"), Jr = (e) => Af(e) ? Nf.test(e.split("/*")[0].trim()) : !1, Nf = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function eo(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const jt = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, tn = {
  ...jt,
  transform: (e) => Le(0, 1, e)
}, Sn = {
  ...jt,
  default: 1
}, es = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Cf(e) {
  return e == null;
}
const Pf = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ts = (e, t) => (n) => !!(typeof n == "string" && Pf.test(n) && n.startsWith(e) || t && !Cf(n) && Object.prototype.hasOwnProperty.call(n, t)), $l = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(es);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Mf = (e) => Le(0, 255, e), Si = {
  ...jt,
  transform: (e) => Math.round(Mf(e))
}, ht = {
  test: /* @__PURE__ */ ts("rgb", "red"),
  parse: /* @__PURE__ */ $l("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Si.transform(e) + ", " + Si.transform(t) + ", " + Si.transform(n) + ", " + Lt(tn.transform(i)) + ")"
};
function Ef(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const nr = {
  test: /* @__PURE__ */ ts("#"),
  parse: Ef,
  transform: ht.transform
}, gn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Ge = /* @__PURE__ */ gn("deg"), ze = /* @__PURE__ */ gn("%"), F = /* @__PURE__ */ gn("px"), Df = /* @__PURE__ */ gn("vh"), Rf = /* @__PURE__ */ gn("vw"), to = {
  ...ze,
  parse: (e) => ze.parse(e) / 100,
  transform: (e) => ze.transform(e * 100)
}, Ct = {
  test: /* @__PURE__ */ ts("hsl", "hue"),
  parse: /* @__PURE__ */ $l("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + ze.transform(Lt(t)) + ", " + ze.transform(Lt(n)) + ", " + Lt(tn.transform(i)) + ")"
}, le = {
  test: (e) => ht.test(e) || nr.test(e) || Ct.test(e),
  parse: (e) => ht.test(e) ? ht.parse(e) : Ct.test(e) ? Ct.parse(e) : nr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ht.transform(e) : Ct.transform(e),
  getAnimatableNone: (e) => {
    const t = le.parse(e);
    return t.alpha = 0, le.transform(t);
  }
}, Lf = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, jl = /* @__PURE__ */ new RegExp(es.source), zl = /* @__PURE__ */ new RegExp(Lf.source, "i");
function Vf(e) {
  return isNaN(e) && typeof e == "string" && (jl.test(e) || zl.test(e));
}
const _l = "number", Ul = "color", Ff = "var", If = "var(", no = "${}", Of = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Bf(e) {
  const t = e.toString();
  return jl.test(t) || zl.test(t);
}
function nn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Of, (l) => (le.test(l) ? (i.color.push(o), r.push(Ul), n.push(le.parse(l))) : l.startsWith(If) ? (i.var.push(o), r.push(Ff), n.push(l)) : (i.number.push(o), r.push(_l), n.push(parseFloat(l))), ++o, no)).split(no);
  return { values: n, split: a, indexes: i, types: r };
}
function $f(e) {
  return nn(e).values;
}
function Wl({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === _l ? r += Lt(i[o]) : s === Ul ? r += le.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function jf(e) {
  return Wl(nn(e));
}
const zf = (e) => typeof e == "number" ? 0 : le.test(e) ? le.getAnimatableNone(e) : e, _f = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : zf(e);
function Uf(e) {
  const t = nn(e);
  return Wl(t)(t.values.map((i, r) => _f(i, t.split[r])));
}
const Ae = {
  test: Vf,
  parse: $f,
  createTransformer: jf,
  getAnimatableNone: Uf
};
function Ai(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Wf({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Ai(l, a, e + 1 / 3), o = Ai(l, a, e), s = Ai(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function qn(e, t) {
  return (n) => n > 0 ? t : e;
}
const X = (e, t, n) => e + (t - e) * n, Ni = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Hf = [nr, ht, Ct], Gf = (e) => Hf.find((t) => t.test(e));
function io(e) {
  const t = Gf(e);
  if (!t)
    return wt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Ct && (n = Wf(n)), n;
}
const ro = (e, t) => {
  const n = io(e), i = io(t);
  if (!n || !i)
    return qn(e, t);
  const r = { ...n };
  return (o) => (r.red = Ni(n.red, i.red, o), r.green = Ni(n.green, i.green, o), r.blue = Ni(n.blue, i.blue, o), r.alpha = X(n.alpha, i.alpha, o), ht.transform(r));
}, ir = /* @__PURE__ */ new Set(["none", "hidden"]);
function qf(e, t) {
  return ir.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Kf(e, t) {
  return (n) => X(e, t, n);
}
function ns(e) {
  return typeof e == "number" ? Kf : typeof e == "string" ? Jr(e) ? qn : le.test(e) ? ro : Qf : Array.isArray(e) ? Hl : typeof e == "object" ? le.test(e) ? ro : Yf : qn;
}
function Hl(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => ns(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Yf(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ns(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Xf(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Qf = (e, t) => {
  const n = Ae.createTransformer(t), i = nn(e), r = nn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ir.has(e) && !r.values.length || ir.has(t) && !i.values.length ? qf(e, t) : pn(Hl(Xf(i, r), r.values), n) : (wt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), qn(e, t));
}, so = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Zf(e, t) {
  const n = so.exec(e);
  if (!n)
    return;
  const i = so.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Lt(X(o, s, a)) + r;
}
function is(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return X(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Zf(e, t);
    if (r)
      return r;
  }
  return ns(e)(e, t);
}
const Jf = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => K.update(t, n),
    stop: () => Xe(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ae.isProcessing ? ae.timestamp : he.now()
  };
}, Gl = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, rs = 2e4;
function ss(e, t = 50, n = rs, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function ql(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ss(i), rs);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Se(r)
  };
}
const ie = {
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
function rr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const eh = 12;
function th(e, t, n) {
  let i = n;
  for (let r = 1; r < eh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Ci = 1e-3;
function nh({ duration: e = ie.duration, bounce: t = ie.bounce, velocity: n = ie.velocity, mass: i = ie.mass }) {
  let r, o;
  wt(e <= /* @__PURE__ */ be(ie.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Le(ie.minDamping, ie.maxDamping, s), e = Le(ie.minDuration, ie.maxDuration, /* @__PURE__ */ Se(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = rr(c, s), m = Math.exp(-f);
    return Ci - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), g = rr(c * c, s);
    return (-r(c) + Ci > 0 ? -1 : 1) * ((h - p) * m) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Ci + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = th(r, o, a);
  if (e = /* @__PURE__ */ be(e), isNaN(l))
    return {
      stiffness: ie.stiffness,
      damping: ie.damping,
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
const Kl = ["duration", "bounce"], Yl = ["stiffness", "damping", "mass"];
function Kn(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function ih(e) {
  let t = {
    velocity: ie.velocity,
    stiffness: ie.stiffness,
    damping: ie.damping,
    mass: ie.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Kn(e, Yl) && Kn(e, Kl))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Le(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ie.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = nh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ie.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function rn(e = ie.visualDuration, t = ie.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = ih({
    ...n,
    velocity: -/* @__PURE__ */ Se(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Se(Math.sqrt(s / l)), m = h * p, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const T = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (T ? ie.restSpeed.granular : ie.restSpeed.default), g.restDelta = n.restDelta || (T ? ie.restDelta.granular : ie.restDelta.default);
  };
  x();
  let v, w, b;
  if (h < 1) {
    const T = rr(p, h), C = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    b = () => {
      C.A = (g.velocity + m * g.delta) / T, C.sinC = m * C.A + g.delta * T, C.cosC = m * g.delta - C.A * T;
    };
    const M = (k) => {
      k !== C.t && (C.t = k, C.env = Math.exp(-m * k), C.sin = Math.sin(T * k), C.cos = Math.cos(T * k));
    };
    v = (k) => (M(k), g.target - C.env * (C.A * C.sin + g.delta * C.cos)), w = (k) => (M(k), C.env * (C.sinC * C.sin + C.cosC * C.cos));
  } else if (h === 1) {
    v = (C) => g.target - Math.exp(-p * C) * (g.delta + (g.velocity + p * g.delta) * C);
    const T = { C: 0 };
    b = () => {
      T.C = g.velocity + p * g.delta;
    }, w = (C) => Math.exp(-p * C) * (p * T.C * C - g.velocity);
  } else {
    const T = p * Math.sqrt(h * h - 1);
    v = (M) => {
      const k = Math.exp(-m * M), z = Math.min(T * M, 300);
      return g.target - k * ((g.velocity + m * g.delta) * Math.sinh(z) + T * g.delta * Math.cosh(z)) / T;
    };
    const C = { P: 0, sinh: 0, cosh: 0 };
    b = () => {
      C.P = (g.velocity + m * g.delta) / T, C.sinh = m * C.P - g.delta * T, C.cosh = m * g.delta - C.P * T;
    }, w = (M) => {
      const k = Math.exp(-m * M), z = Math.min(T * M, 300);
      return k * (C.sinh * Math.sinh(z) + C.cosh * Math.cosh(z));
    };
  }
  b();
  const A = !Kn(n, Yl) && Kn(n, Kl), E = f && c || null, N = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (T, C) => {
      g.target = T[T.length - 1], g.delta = g.target - T[0], g.velocity = A ? 0 : -/* @__PURE__ */ Se(C), n.restSpeed && n.restDelta || x(), N.calculatedDuration = E, o.done = !1, b();
    },
    velocity: (T) => /* @__PURE__ */ be(w(T)),
    next: (T) => {
      const C = v(T);
      if (f)
        o.done = T >= c;
      else {
        const M = /* @__PURE__ */ be(w(T));
        o.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - C) <= g.restDelta;
      }
      return o.value = o.done ? g.target : C, o;
    },
    toString: () => {
      const T = Math.min(ss(N), rs), C = Gl((M) => N.next(T * M).value, T, 30);
      return T + "ms " + C;
    },
    toTransition: () => {
    }
  };
  return N;
}
rn.applyToOptions = (e) => {
  const t = ql(e, 100, rn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ be(t.duration), e.type = "keyframes", e;
};
function sr({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (T) => T < a || T > l, m = (T) => a === void 0 ? l : l === void 0 || Math.abs(a - T) < Math.abs(l - T) ? a : l;
  let g = n * t;
  const x = f + g, v = s === void 0 ? x : s(x);
  v !== x && (g = v - f);
  const w = (T) => -g * Math.exp(-T / i), b = (T) => {
    const C = w(T);
    h.done = Math.abs(C) <= c, h.value = h.done ? v : v + C;
  };
  let A, E;
  const N = (T) => {
    p(h.value) && (A = T, E = rn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -w(T) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return N(0), {
    calculatedDuration: null,
    next: (T) => {
      let C = !1;
      return !E && A === void 0 && (C = !0, b(T), N(T)), A !== void 0 && T >= A ? E.next(T - A) : (!C && b(T), h);
    }
  };
}
function rh(e, t, n) {
  const i = [], r = n || Ye.mix || is, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Re : t;
      a = pn(l, a);
    }
    i.push(a);
  }
  return i;
}
function Xl(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Ne(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = rh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ It(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Le(e[0], e[o - 1], d)) : c;
}
function Ql(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ It(0, t, i);
    e.push(X(n, 1, r));
  }
}
function Zl(e) {
  const t = [0];
  return Ql(t, e.length - 1), t;
}
function sh(e, t) {
  return e.map((n) => n * t);
}
function oh(e, t) {
  return e.map(() => t || Rl).splice(0, e.length - 1);
}
function Pt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Ll(i) ? i.map(Js) : Js(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Ye.mix || is)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? Le(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = sh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Zl(t),
    e
  ), a = Xl(s, t, {
    ease: Array.isArray(r) ? r : oh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const ah = 5;
function lh(e, t, n) {
  const i = Math.max(t - ah, 0);
  return /* @__PURE__ */ Sl(n - e(i), t - i);
}
function ch(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : lh((i) => e.next(i).value, t, e.next(t).value);
}
const uh = (e) => e !== null;
function ci(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(uh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const dh = {
  decay: sr,
  inertia: sr,
  tween: Pt,
  keyframes: Pt,
  spring: rn
};
function Jl(e) {
  typeof e.type == "string" && (e.type = dh[e.type]);
}
function ec(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: he.now(),
    frameTimestamp: ae.timestamp,
    frameIsProcessing: ae.isProcessing
  };
}
function tc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...ec("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function fh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...ec("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class os {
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
const hh = (e) => e / 100;
class Yn extends os {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== he.now() && this.tick(he.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), tc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Jl(t);
    const { type: n = Pt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Pt;
    process.env.NODE_ENV !== "production" && l !== Pt && Ne(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Pt && typeof a[0] != "number" && (this.mixKeyframes = pn(hh, is(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = ss(c));
    const { calculatedDuration: d } = c;
    this.calculatedDuration = d, this.resolvedDuration = d + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const v = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? v < 0 : v > r;
    this.currentTime = Math.max(v, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let b = this.currentTime, A = i;
    if (f) {
      const C = Math.min(this.currentTime, r) / a;
      let M = Math.floor(C), k = C % 1;
      !k && C >= 1 && (k = 1), k === 1 && M--, M = Math.min(M, f + 1), M % 2 && (h === "reverse" ? (k = 1 - k, p && (k -= p / a)) : h === "mirror" && (A = s)), b = Le(0, 1, k) * a;
    }
    let E;
    w ? (this.delayState.value = d[0], E = this.delayState) : E = A.next(b), o && !w && (E.value = o(E.value));
    let { done: N } = E;
    !w && l !== null && (N = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const T = this.holdTime === null && (this.state === "finished" || this.state === "running" && N);
    return T && m !== sr && (E.value = ci(d, this.options, x, this.speed)), g && g(E.value), T && this.finish(), E;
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
    return /* @__PURE__ */ Se(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Se(t);
  }
  get time() {
    return /* @__PURE__ */ Se(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ be(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return ch(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(he.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Se(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Jf, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(he.now()), this.holdTime = this.currentTime;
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
const ph = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function mh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(es) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = ph.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const gh = /\b([a-z-]*)\(.*?\)/gu, or = {
  ...Ae,
  getAnimatableNone: (e) => {
    const t = e.match(gh);
    return t ? t.map(mh).join(" ") : e;
  }
}, ar = {
  ...Ae,
  getAnimatableNone: (e) => {
    const t = Ae.parse(e);
    return Ae.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, oo = {
  ...jt,
  transform: Math.round
}, lr = {
  rotate: Ge,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Ge,
  rotateX: Ge,
  rotateY: Ge,
  rotateZ: Ge,
  scale: Sn,
  scaleX: Sn,
  scaleY: Sn,
  scaleZ: Sn,
  skew: Ge,
  skewX: Ge,
  skewY: Ge,
  distance: F,
  translateX: F,
  translateY: F,
  translateZ: F,
  x: F,
  y: F,
  z: F,
  perspective: F,
  transformPerspective: F,
  opacity: tn,
  originX: to,
  originY: to,
  originZ: F
}, _e = {
  // Border props
  borderWidth: F,
  borderTopWidth: F,
  borderRightWidth: F,
  borderBottomWidth: F,
  borderLeftWidth: F,
  borderRadius: F,
  borderTopLeftRadius: F,
  borderTopRightRadius: F,
  borderBottomRightRadius: F,
  borderBottomLeftRadius: F,
  // Positioning props
  width: F,
  maxWidth: F,
  height: F,
  maxHeight: F,
  top: F,
  right: F,
  bottom: F,
  left: F,
  inset: F,
  insetBlock: F,
  insetBlockStart: F,
  insetBlockEnd: F,
  insetInline: F,
  insetInlineStart: F,
  insetInlineEnd: F,
  // Spacing props
  padding: F,
  paddingTop: F,
  paddingRight: F,
  paddingBottom: F,
  paddingLeft: F,
  paddingBlock: F,
  paddingBlockStart: F,
  paddingBlockEnd: F,
  paddingInline: F,
  paddingInlineStart: F,
  paddingInlineEnd: F,
  margin: F,
  marginTop: F,
  marginRight: F,
  marginBottom: F,
  marginLeft: F,
  marginBlock: F,
  marginBlockStart: F,
  marginBlockEnd: F,
  marginInline: F,
  marginInlineStart: F,
  marginInlineEnd: F,
  // Typography
  fontSize: F,
  // Misc
  backgroundPositionX: F,
  backgroundPositionY: F,
  ...lr,
  zIndex: oo,
  // SVG
  fillOpacity: tn,
  strokeOpacity: tn,
  numOctaves: oo
}, yh = {
  ..._e,
  // Color props
  color: le,
  backgroundColor: le,
  outlineColor: le,
  fill: le,
  stroke: le,
  // Border props
  borderColor: le,
  borderTopColor: le,
  borderRightColor: le,
  borderBottomColor: le,
  borderLeftColor: le,
  filter: or,
  WebkitFilter: or,
  mask: ar,
  WebkitMask: ar
}, nc = (e) => yh[e], xh = /* @__PURE__ */ new Set([or, ar]);
function as(e, t) {
  let n = nc(e);
  return xh.has(n) || (n = Ae), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function bh(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const pt = (e) => e * 180 / Math.PI, cr = (e) => {
  const t = pt(Math.atan2(e[1], e[0]));
  return ur(t);
}, vh = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: cr,
  rotateZ: cr,
  skewX: (e) => pt(Math.atan(e[1])),
  skewY: (e) => pt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ur = (e) => (e = e % 360, e < 0 && (e += 360), e), ao = cr, lo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), co = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), wh = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: lo,
  scaleY: co,
  scale: (e) => (lo(e) + co(e)) / 2,
  rotateX: (e) => ur(pt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ur(pt(Math.atan2(-e[2], e[0]))),
  rotateZ: ao,
  rotate: ao,
  skewX: (e) => pt(Math.atan(e[4])),
  skewY: (e) => pt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function dr(e) {
  return e.includes("scale") ? 1 : 0;
}
function fr(e, t) {
  if (!e || e === "none")
    return dr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = wh, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = vh, r = a;
  }
  if (!r)
    return dr(t);
  const o = i[t], s = r[1].split(",").map(kh);
  return typeof o == "function" ? o(s) : s[o];
}
const ic = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return fr(n, t);
};
function kh(e) {
  return parseFloat(e.trim());
}
const at = [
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
], et = /* @__PURE__ */ new Set([...at, "pathRotation"]), uo = (e) => e === jt || e === F, Th = /* @__PURE__ */ new Set(["x", "y", "z"]), Sh = at.filter((e) => !Th.has(e));
function Ah(e) {
  const t = [];
  return Sh.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Nh = /* @__PURE__ */ new Set(["bottom", "right"]);
function fo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const mt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => fo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => fo(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => fr(e, "x"),
  y: ({ transform: e }) => fr(e, "y")
};
mt.translateX = mt.x;
mt.translateY = mt.y;
const gt = /* @__PURE__ */ new Set();
let hr = !1, pr = !1, mr = !1;
function rc() {
  if (pr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    gt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Nh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Ah(r);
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
  pr = !1, hr = !1, gt.forEach((e) => e.complete(mr)), gt.clear();
}
function sc() {
  gt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (pr = !0);
  });
}
function Ch() {
  mr = !0, sc(), rc(), mr = !1;
}
function Ph(e, t, n) {
  if (typeof e == "string") {
    if (qr(e) || Yr(e))
      return parseFloat(e);
    if (!Ae.test(e) && Ae.test(n))
      return as(t, n);
  }
  return e ?? void 0;
}
class ls {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (gt.add(this), hr || (hr = !0, K.read(sc), K.resolveKeyframes(rc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Ph(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    bh(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), gt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (gt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const cs = (e) => e.startsWith("--");
function oc(e, t, n) {
  cs(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Mh = {};
function ac(e, t) {
  const n = /* @__PURE__ */ Tl(e);
  return () => Mh[t] ?? n();
}
const Eh = /* @__PURE__ */ ac(() => window.ScrollTimeline !== void 0, "scrollTimeline"), lc = /* @__PURE__ */ ac(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), qt = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, ho = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ qt([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ qt([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ qt([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ qt([0.33, 1.53, 0.69, 0.99])
};
function cc(e, t) {
  if (e)
    return typeof e == "function" ? lc() ? Gl(e, t) : "ease-out" : /* @__PURE__ */ Fl(e) ? qt(e) : Array.isArray(e) ? e.map((n) => cc(n, t) || ho.easeOut) : ho[e];
}
function Dh(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = cc(a, r);
  Array.isArray(f) && (d.easing = f);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(f) ? "linear" : f,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(d, h);
}
function us(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Rh({ type: e, ...t }) {
  return us(e) && lc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class uc extends os {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Ne(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Rh(t);
    this.animation = Dh(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = ci(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), oc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, tc(this, t, c);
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
    return /* @__PURE__ */ Se(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Se(t);
  }
  get time() {
    return /* @__PURE__ */ Se(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ be(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Eh() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Re) : r(this);
  }
}
const dc = {
  anticipate: Ml,
  backInOut: Pl,
  circInOut: Dl
};
function Lh(e) {
  return e in dc;
}
function Vh(e) {
  typeof e.ease == "string" && Lh(e.ease) && (e.ease = dc[e.ease]);
}
const Pi = 10;
class Fh extends uc {
  constructor(t) {
    Vh(t), Jl(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Yn({
      ...s,
      autoplay: !1
    }), l = Math.max(Pi, he.now() - this.startTime), c = Le(0, Pi, l - Pi), d = a.sample(l).value, { name: f } = this.options;
    o && f && oc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const po = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ae.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Ih(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Oh(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = po(r, t), a = po(o, t);
  return !s || !a ? (s !== a && wt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Ih(e) || (n === "spring" || us(n)) && i;
}
function gr(e) {
  e.duration = 0, e.type = "keyframes";
}
const yr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Bh = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function $h(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Bh.test(e[t]))
      return !0;
  return !1;
}
const mo = /* @__PURE__ */ new Set([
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
]), jh = /* @__PURE__ */ Tl(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function zh(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(yr.has(n) || mo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return jh() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (yr.has(n) || mo.has(n) && $h(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const _h = 40;
class Uh extends os {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = he.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || ls;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = he.now();
    let f = !0;
    Oh(t, o, s, a) || (f = !1, (Ye.instantAnimations || !l) && d?.(ci(t, i, n)), t[0] = t[t.length - 1], gr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > _h ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && zh(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Fh(i);
      } catch {
        g = new Yn(i);
      }
    } else
      g = new Yn(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Ch()), this._animation;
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
class Wh {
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
    return go(this.animations, "duration");
  }
  get iterationDuration() {
    return go(this.animations, "iterationDuration");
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
function go(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Hh extends Wh {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function fc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const yo = 30, Gh = (e) => !isNaN(parseFloat(e)), Kt = {
  current: void 0
};
class Yt {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = he.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = he.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Gh(this.current));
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
    return process.env.NODE_ENV !== "production" && li(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Gn())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Gn(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    K.read(() => {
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
    return Kt.current && Kt.current.push(this), this.current;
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
    const t = he.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > yo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, yo);
    return /* @__PURE__ */ Sl(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Qe(e, t) {
  return new Yt(e, t);
}
function hc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function ds(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? hc(n, e) : n;
}
const qh = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Kh = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Yh = {
  type: "keyframes",
  duration: 0.8
}, Xh = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Qh = (e, { keyframes: t }) => t.length > 2 ? Yh : et.has(e) ? e.startsWith("scale") ? Kh(t[1]) : qh : Xh, Zh = /* @__PURE__ */ new Set([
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
function Jh(e) {
  for (const t in e)
    if (!Zh.has(t))
      return !0;
  return !1;
}
const ui = (e, t, n, i = {}, r, o) => (s) => {
  const a = ds(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ be(l);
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
      s(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: o ? void 0 : r
  };
  Jh(a) || Object.assign(d, Qh(e, d)), d.duration && (d.duration = /* @__PURE__ */ be(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ be(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (gr(d), d.delay === 0 && (f = !0)), (Ye.instantAnimations || Ye.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, gr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = ci(d.keyframes, a);
    if (h !== void 0) {
      K.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Yn(d) : new Uh(d);
}, ep = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function tp(e) {
  const t = ep.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const np = 4;
function pc(e, t, n = 1) {
  Ne(n <= np, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = tp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return qr(s) ? parseFloat(s) : s;
  }
  return Jr(r) ? pc(r, t, n + 1) : r;
}
function xo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function fs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = xo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = xo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function yt(e, t, n) {
  const i = e.getProps();
  return fs(i, t, n !== void 0 ? n : i.custom, e);
}
const hs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...at
]), xr = (e) => Array.isArray(e);
function ip(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Qe(n));
}
function rp(e) {
  return xr(e) ? e[e.length - 1] || 0 : e;
}
function sp(e, t) {
  const n = yt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = rp(o[s]);
    ip(e, s, a);
  }
}
const ce = (e) => !!(e && e.getVelocity);
function op(e) {
  return !!(ce(e) && e.add);
}
function br(e, t) {
  const n = e.getValue("willChange");
  if (op(n))
    return n.add(t);
  if (!n && Ye.WillChange) {
    const i = new Ye.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function yn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const ap = "framerAppearId", mc = "data-" + yn(ap);
function gc(e) {
  return e.props[mc];
}
const lp = typeof window < "u";
function cp({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function yc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? hc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), x = a[m];
    if (x === void 0 || h && cp(h, m))
      continue;
    const v = {
      delay: n,
      ...ds(o || {}, m)
    };
    d && (v.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === w && !v.velocity) {
      K.update(() => g.set(x));
      continue;
    }
    let b = !1;
    if (lp && window.MotionHandoffAnimation) {
      const N = gc(e);
      if (N) {
        const T = window.MotionHandoffAnimation(N, m, K);
        T !== null && (v.startTime = T, b = !0);
      }
    }
    br(e, m);
    const A = c ?? e.shouldReduceMotion;
    g.start(ui(m, g, x, A && hs.has(m) ? { type: !1 } : v, e, b));
    const E = g.animation;
    E && f.push(E);
  }
  if (s) {
    const m = () => K.update(() => {
      s && sp(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function vr(e, t, n = {}) {
  const i = yt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(yc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return up(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function up(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(vr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + fc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function dp(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => vr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = vr(e, t, n);
  else {
    const r = typeof t == "function" ? yt(e, t, n.custom) : t;
    i = Promise.all(yc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const fp = {
  test: (e) => e === "auto",
  parse: (e) => e
}, hp = (e) => (t) => t.test(e), pp = [jt, F, ze, Ge, Rf, Df, fp], bo = (e) => pp.find(hp(e));
function mp(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Yr(e) : !0;
}
const gp = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function yp(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !gp.has(o) && Bf(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = as(n, r));
}
class xc extends ls {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let d = 0; d < t.length; d++) {
      let f = t[d];
      if (typeof f == "string" && (f = f.trim(), Jr(f))) {
        const h = pc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !hs.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = bo(r), a = bo(o), l = eo(r), c = eo(o);
    if (l !== c && mt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (uo(s) && uo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else mt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || mp(t[r])) && i.push(r);
    i.length && yp(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return mt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const ps = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], ms = [];
function xp(e) {
  Ne(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), bc(e), ms.unshift(e);
}
function bc(e) {
  bt(ms, e);
}
function bp(e) {
  return ms.find((t) => t.test(e));
}
function vc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      K.update(() => d.set(c));
      continue;
    }
    d.start(ui(l, d, c, s && hs.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => K.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function wc(e, t, n, i, r) {
  return vc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = vp(l) ?? e.read(t, o, l), Ne(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Qe(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function vp(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Vt(e) {
  return Kr(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function zt(e) {
  return Kr(e) && "ownerSVGElement" in e;
}
const Ze = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function gs(e, t, n) {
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
class wp {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = K.render) {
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
function ys(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new wp(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const d = s[c], f = e(o, a, c, d);
      l.push(f);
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
const kp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, vo = {};
function Tp(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (vo[s] || (vo[s] = (kp[s] || s) + "(")) + Ze(a, lr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Ze(r, lr.pathRotation) + ")"), t || "none";
}
const Sp = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Mi = (e, t) => Ze(e.get(t)?.get(), _e[t]), xs = (e, t, n, i) => {
  let r, o;
  if (et.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => at.indexOf(a) - at.indexOf(l)));
    }
    t.get("transform") || (!Vt(e) && !t.get("transformBox") && xs(e, t, "transformBox", new Yt("fill-box")), t.set("transform", new Yt("none"), () => {
      e.style.transform = Tp(t);
    })), o = t.get("transform");
  } else Sp.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Yt(""), () => {
    const s = Mi(t, "originX") ?? "50%", a = Mi(t, "originY") ?? "50%", l = Mi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : cs(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Ze(i.get(), _e[n]);
  };
  return t.set(n, i, r, o);
}, Ap = (e) => Vt(e) || zt(e), kc = (e, t) => {
  if (et.has(t))
    return ic(e, t);
  const n = getComputedStyle(e), i = cs(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Np = /* @__PURE__ */ ys(xs, {
  test: Ap,
  read: kc
}), Cp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Pp = at.length;
function Mp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Pp; s++) {
    const a = at[s], l = e[a];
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
      const d = Ze(l, _e[a]);
      if (!c) {
        r = !1;
        const f = Cp[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Ze(o, _e.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function bs(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (et.has(l)) {
      s = !0;
      continue;
    } else if (Bl(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Ze(c, _e[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Mp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Ep = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Dp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Rp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Ep : Dp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const vs = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Tc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (bs(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of vs)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Rp(f, r, o, s, !1);
}
function Lp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const wo = (e, t, n, i, r = n) => {
  const o = Lp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = yn(r));
  const s = _e[n] || _e[r], a = o ? () => {
    e[r] = Ze(i.get(), _e[n]);
  } : () => {
    const l = Ze(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Vp(e, t, n, i) {
  return K.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Yt("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Fp = (e, t, n, i) => n.startsWith("path") ? Vp(e, t, n, i) : n.startsWith("attr") ? wo(e, t, n, i, Sc(n)) : (n in e.style ? xs : wo)(e, t, n, i), Ip = (e, t) => et.has(t) ? _e[t]?.default || 0 : vs.includes(t) ? kc(e, t) : (t = Sc(t), e.getAttribute(yn(t)) ?? e.getAttribute(t) ?? void 0), Op = /* @__PURE__ */ ys(Fp, {
  test: zt,
  read: Ip
});
function Sc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Ac({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Bp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function $p(e, t) {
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
function Ei(e) {
  return e === void 0 || e === 1;
}
function wr({ scale: e, scaleX: t, scaleY: n }) {
  return !Ei(e) || !Ei(t) || !Ei(n);
}
function dt(e) {
  return wr(e) || Nc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Nc(e) {
  return ko(e.x) || ko(e.y);
}
function ko(e) {
  return e && e !== "0%";
}
function Xn(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function To(e, t, n, i, r) {
  return r !== void 0 && (e = Xn(e, r, i)), Xn(e, n, i) + t;
}
function kr(e, t = 0, n = 1, i, r) {
  e.min = To(e.min, t, n, i, r), e.max = To(e.max, t, n, i, r);
}
function Cc(e, { x: t, y: n }) {
  kr(e.x, t.translate, t.scale, t.originPoint), kr(e.y, n.translate, n.scale, n.originPoint);
}
const So = 0.999999999999, Ao = 1.0000000000001;
function jp(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (Be(e.x, -o.scroll.offset.x), Be(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, Cc(e, s)), i && dt(o.latestValues) && In(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Ao && t.x > So && (t.x = 1), t.y < Ao && t.y > So && (t.y = 1);
}
function Be(e, t) {
  e.min += t, e.max += t;
}
function No(e, t, n, i, r = 0.5) {
  const o = X(e.min, e.max, r);
  kr(e, t, n, o, i);
}
function Co(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function In(e, t, n) {
  const i = n ?? e;
  No(e.x, Co(t.x, i.x), t.scaleX, t.scale, t.originX), No(e.y, Co(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function ws(e, t) {
  return Ac($p(e.getBoundingClientRect(), t));
}
function zp(e, t, n) {
  const i = ws(e, n), { scroll: r } = t;
  return r && (Be(i.x, r.offset.x), Be(i.y, r.offset.y)), i;
}
const _p = {}, Up = (e) => zt(e) ? Op : Np;
class Wp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = xc;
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
    return ws(this.current);
  }
  getProps() {
    return _p;
  }
}
function Hp(e, t, n, i) {
  if (i)
    return vc((o) => i.getValue(o, null), t, n, i);
  const r = Up(e);
  return wc(r, e, t, n, new Wp(r, e));
}
const Gp = /* @__PURE__ */ ys((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Kr(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: ks } = /* @__PURE__ */ Il(queueMicrotask, !1), De = {
  x: !1,
  y: !1
};
function Pc() {
  return De.x || De.y;
}
function qp(e) {
  return e === "x" || e === "y" ? De[e] ? null : (De[e] = !0, () => {
    De[e] = !1;
  }) : De.x || De.y ? null : (De.x = De.y = !0, () => {
    De.x = De.y = !1;
  });
}
function Mc(e, t) {
  const n = gs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Kp(e) {
  return !(e.pointerType === "touch" || Pc());
}
function Yp(e, t, n = {}) {
  const [i, r, o] = Mc(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (x) => {
      c && (c(x), c = void 0), d();
    }, h = (x) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(x));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(x);
      }
    }, g = (x) => {
      if (!Kp(x))
        return;
      l = !1;
      const v = t(s, x);
      typeof v == "function" && (c = v, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const Ec = (e, t) => t ? e === t ? !0 : Ec(e, t.parentElement) : !1, Ts = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Xp = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Qp(e) {
  return Xp.has(e.tagName) || e.isContentEditable === !0;
}
const Zp = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Jp(e) {
  return Zp.has(e.tagName) || e.isContentEditable === !0;
}
const On = /* @__PURE__ */ new WeakSet();
function Po(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Di(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const em = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Po(() => {
    if (On.has(n))
      return;
    Di(n, "down");
    const r = Po(() => {
      Di(n, "up");
    }), o = () => Di(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Mo(e) {
  return Ts(e) && !Pc();
}
const Eo = /* @__PURE__ */ new WeakSet();
function tm(e, t, n = {}) {
  const [i, r, o] = Mc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Mo(a) || Eo.has(a))
      return;
    On.add(l), n.stopPropagation && Eo.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), On.has(l) && On.delete(l), Mo(m) && typeof c == "function" && c(m, { success: g });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || Ec(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Vt(a) && (a.addEventListener("focus", (c) => em(c, r)), !Qp(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Bn = /* @__PURE__ */ new WeakMap();
let $n;
const Dc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : zt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], nm = /* @__PURE__ */ Dc("inline", "width", "offsetWidth"), im = /* @__PURE__ */ Dc("block", "height", "offsetHeight");
function rm({ target: e, borderBoxSize: t }) {
  Bn.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return nm(e, t);
      },
      get height() {
        return im(e, t);
      }
    });
  });
}
function sm(e) {
  e.forEach(rm);
}
function om() {
  typeof ResizeObserver > "u" || ($n = new ResizeObserver(sm));
}
function am(e, t) {
  $n || om();
  const n = gs(e);
  return n.forEach((i) => {
    let r = Bn.get(i);
    r || (r = /* @__PURE__ */ new Set(), Bn.set(i, r)), r.add(t), $n?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Bn.get(i);
      r?.delete(t), r?.size || $n?.unobserve(i);
    });
  };
}
const jn = /* @__PURE__ */ new Set();
let Mt;
function lm() {
  Mt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    jn.forEach((t) => t(e));
  }, window.addEventListener("resize", Mt);
}
function cm(e) {
  return jn.add(e), Mt || lm(), () => {
    jn.delete(e), !jn.size && typeof Mt == "function" && (window.removeEventListener("resize", Mt), Mt = void 0);
  };
}
function Do(e, t) {
  return typeof e == "function" ? cm(e) : am(e, t);
}
function um(e) {
  return zt(e) && e.tagName === "svg";
}
function dm(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Xl(r, o, s);
  return t ? a(i) : a;
}
const Ro = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Et = () => ({
  x: Ro(),
  y: Ro()
}), Lo = () => ({ min: 0, max: 0 }), oe = () => ({
  x: Lo(),
  y: Lo()
}), Rc = /* @__PURE__ */ new WeakMap();
function di(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function sn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ss = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Qn = ["initial", ...Ss];
function fi(e) {
  if (di(e.animate))
    return !0;
  for (let t = 0; t < Qn.length; t++)
    if (sn(e[Qn[t]]))
      return !0;
  return !1;
}
function Lc(e) {
  return !!(fi(e) || e.variants);
}
function fm(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ce(r))
      e.addValue(i, r);
    else if (ce(o))
      e.addValue(i, Qe(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Qe(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Zn = { current: null }, As = { current: !1 }, hm = typeof window < "u";
function Vc() {
  if (As.current = !0, !!hm)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Zn.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Zn.current = !1;
}
const Vo = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Jn = {};
function Fc(e) {
  Jn = e;
}
function pm() {
  return Jn;
}
class mm {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ls, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = he.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, K.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = fi(n), this.isVariantNode = Lc(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && ce(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Rc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (As.current || Vc(), this.shouldReduceMotion = Zn.current), process.env.NODE_ENV !== "production" && li(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Xe(this.notifyUpdate), Xe(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && yr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new uc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ be(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = et.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && K.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Jn) {
      const n = Jn[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : oe();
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
    for (let i = 0; i < Vo.length; i++) {
      const r = Vo[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = fm(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Qe(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (qr(i) || Yr(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ae.test(i) && Ae.test(n) && (i = as(t, n))
    ), this.setBaseTarget(t, ce(i) ? i.get() : i)), ce(i) ? i.get() : i;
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
      const o = fs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ce(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Gn()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    ks.render(this.render);
  }
}
class Ic extends mm {
  constructor() {
    super(...arguments), this.KeyframeResolver = xc;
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
    ce(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class lt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Oc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Fo(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const _t = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (F.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Fo(e, t.target.x), i = Fo(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, gm = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ae.parse(e);
    if (r.length > 5)
      return i;
    const o = Ae.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = X(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Tr = {
  borderRadius: {
    ..._t,
    applyTo: [...ps]
  },
  borderTopLeftRadius: _t,
  borderTopRightRadius: _t,
  borderBottomLeftRadius: _t,
  borderBottomRightRadius: _t,
  boxShadow: gm
};
function Bc(e, { layout: t, layoutId: n }) {
  return et.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Tr[e] || e === "opacity");
}
function Ns(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ce(i[s]) || r && ce(r[s]) || Bc(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function ym(e) {
  return window.getComputedStyle(e);
}
class xm extends Ic {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Oc;
  }
  mount(t) {
    Ne(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (et.has(n))
      return this.projection?.isProjecting ? dr(n) : ic(t, n);
    {
      const i = ym(t), r = (Bl(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return ws(t, n);
  }
  build(t, n, i) {
    bs(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ns(t, n, i);
  }
}
const $c = /* @__PURE__ */ new Set([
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
]), jc = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function bm(e, t, n, i) {
  Oc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute($c.has(r) ? r : yn(r), t.attrs[r]);
}
function zc(e, t, n) {
  const i = Ns(e, t, n);
  for (const r in e)
    if (ce(e[r]) || ce(t[r])) {
      const o = at.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class vm extends Ic {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = oe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (et.has(n)) {
      const i = nc(n);
      return i && i.default || 0;
    }
    if (vs.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = $c.has(n) ? n : yn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return zc(t, n, i);
  }
  build(t, n, i) {
    Tc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    bm(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = jc(t.tagName), super.mount(t);
  }
}
const wm = Qn.length;
function _c(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? _c(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < wm; n++) {
    const i = Qn[n], r = e.props[i];
    (sn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Uc(e, t) {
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
const km = [...Ss].reverse(), Tm = Ss.length;
function Sm(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => dp(e, n, i)));
}
function Am(e) {
  let t = Sm(e), n = Io(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = yt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...g } = h;
      d = { ...d, ...g, ...m };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = _c(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let v = 0; v < Tm; v++) {
      const w = km[v], b = n[w], A = d[w] !== void 0 ? d[w] : f[w], E = sn(A), N = w === c ? b.isActive : null;
      N === !1 && (g = v);
      let T = A === f[w] && A !== d[w] && E;
      if (T && (i || r) && e.manuallyAnimateOnMount && (T = !1), b.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !b.isActive && N === null || // If we didn't and don't have any defined prop for this animation type
      !A && !b.prevProp || // Or if the prop doesn't define an animation
      di(A) || typeof A == "boolean")
        continue;
      if (w === "exit" && b.isActive && N !== !0) {
        b.prevResolvedValues && (m = {
          ...m,
          ...b.prevResolvedValues
        });
        continue;
      }
      const C = Nm(b.prevProp, A);
      let M = C || // If we're making this variant active, we want to always make it active
      w === c && b.isActive && !T && E || // If we removed a higher-priority variant (i is in reverse order)
      v > g && E, k = !1;
      const z = Array.isArray(A) ? A : [A];
      let Y = z.reduce(o(w), {});
      N === !1 && (Y = {});
      const { prevResolvedValues: P = {} } = b, ne = {
        ...P,
        ...Y
      }, ke = (H) => {
        M = !0, p.has(H) && (k = !0, p.delete(H)), b.needsAnimating[H] = !0;
        const S = e.getValue(H);
        S && (S.liveStyle = !1);
      };
      for (const H in ne) {
        const S = Y[H], B = P[H];
        if (m.hasOwnProperty(H))
          continue;
        let O = !1;
        xr(S) && xr(B) ? O = !Uc(S, B) || C : O = S !== B, O ? S != null ? ke(H) : p.add(H) : S !== void 0 && p.has(H) ? ke(H) : b.protectedKeys[H] = !0;
      }
      b.prevProp = A, b.prevResolvedValues = Y, b.isActive && (m = { ...m, ...Y }), (i || r) && e.blockInitialAnimation && (M = !1);
      const Ve = T && C;
      M && (!Ve || k) && h.push(...z.map((H) => {
        const S = { type: w };
        if (typeof H == "string" && (i || r) && !Ve && e.manuallyAnimateOnMount && e.parent) {
          const { parent: B } = e, O = yt(B, H);
          if (B.enteringChildren && O) {
            const { delayChildren: R } = O.transition || {};
            S.delay = fc(B.enteringChildren, e, R);
          }
        }
        return {
          animation: H,
          options: S
        };
      }));
    }
    if (p.size) {
      const v = {};
      if (typeof d.initial != "boolean") {
        const w = yt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        w && w.transition && (v.transition = w.transition);
      }
      p.forEach((w) => {
        const b = e.getBaseTarget(w), A = e.getValue(w);
        A && (A.liveStyle = !0), v[w] = b ?? null;
      }), h.push({ animation: v });
    }
    let x = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (x = !1), i = !1, r = !1, x ? t(h) : Promise.resolve();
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
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = Io(), r = !0;
    }
  };
}
function Nm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Uc(t, e) : !1;
}
function ct(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Io() {
  return {
    animate: ct(!0),
    whileInView: ct(),
    whileHover: ct(),
    whileTap: ct(),
    whileDrag: ct(),
    whileFocus: ct(),
    exit: ct()
  };
}
function Sr(e, t) {
  e.min = t.min, e.max = t.max;
}
function Ee(e, t) {
  Sr(e.x, t.x), Sr(e.y, t.y);
}
function Oo(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Wc = 1e-4, Cm = 1 - Wc, Pm = 1 + Wc, Hc = 0.01, Mm = 0 - Hc, Em = 0 + Hc;
function me(e) {
  return e.max - e.min;
}
function Dm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Bo(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = X(t.min, t.max, e.origin), e.scale = me(n) / me(t), e.translate = X(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Cm && e.scale <= Pm || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Mm && e.translate <= Em || isNaN(e.translate)) && (e.translate = 0);
}
function Xt(e, t, n, i) {
  Bo(e.x, t.x, n.x, i ? i.originX : void 0), Bo(e.y, t.y, n.y, i ? i.originY : void 0);
}
function $o(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + me(t);
}
function Rm(e, t, n, i) {
  $o(e.x, t.x, n.x, i?.x), $o(e.y, t.y, n.y, i?.y);
}
function jo(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + me(t);
}
function ei(e, t, n, i) {
  jo(e.x, t.x, n.x, i?.x), jo(e.y, t.y, n.y, i?.y);
}
function zo(e, t, n, i, r) {
  return e -= t, e = Xn(e, 1 / n, i), r !== void 0 && (e = Xn(e, 1 / r, i)), e;
}
function Lm(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (ze.test(t) && (t = parseFloat(t), t = X(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = X(o.min, o.max, i);
  e === o && (a -= t), e.min = zo(e.min, t, n, a, r), e.max = zo(e.max, t, n, a, r);
}
function _o(e, t, [n, i, r], o, s) {
  Lm(e, t[n], t[i], t[r], t.scale, o, s);
}
const Vm = ["x", "scaleX", "originX"], Fm = ["y", "scaleY", "originY"];
function Uo(e, t, n, i) {
  _o(e.x, t, Vm, n ? n.x : void 0, i ? i.x : void 0), _o(e.y, t, Fm, n ? n.y : void 0, i ? i.y : void 0);
}
function Wo(e) {
  return e.translate === 0 && e.scale === 1;
}
function Gc(e) {
  return Wo(e.x) && Wo(e.y);
}
function Ho(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Im(e, t) {
  return Ho(e.x, t.x) && Ho(e.y, t.y);
}
function Go(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function qc(e, t) {
  return Go(e.x, t.x) && Go(e.y, t.y);
}
function qo(e) {
  return me(e.x) / me(e.y);
}
function Ko(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Oe(e) {
  return [e("x"), e("y")];
}
function Om(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Bm = ps.length, Yo = (e) => typeof e == "string" ? parseFloat(e) : e, Xo = (e) => typeof e == "number" || F.test(e);
function $m(e, t, n, i, r, o) {
  r ? (e.opacity = X(0, n.opacity ?? 1, jm(i)), e.opacityExit = X(t.opacity ?? 1, 0, zm(i))) : o && (e.opacity = X(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Bm; s++) {
    const a = ps[s];
    let l = Qo(t, a), c = Qo(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Xo(l) === Xo(c) ? (e[a] = Math.max(X(Yo(l), Yo(c), i), 0), (ze.test(c) || ze.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = X(t.rotate || 0, n.rotate || 0, i));
}
function Qo(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const jm = /* @__PURE__ */ Kc(0, 0.5, El), zm = /* @__PURE__ */ Kc(0.5, 0.95, Re);
function Kc(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ It(e, t, i));
}
function Yc(e, t, n) {
  const i = ce(e) ? e : Qe(e);
  return i.start(ui("", i, t, n)), i.animation;
}
function on(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const _m = (e, t) => e.depth - t.depth;
class Um {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Gr(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    bt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(_m), this.isDirty = !1, this.children.forEach(t);
  }
}
function Wm(e, t) {
  const n = he.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Xe(i), e(o - t));
  };
  return K.setup(i, !0), () => Xe(i);
}
function zn(e) {
  return ce(e) ? e.get() : e;
}
class Hm {
  constructor() {
    this.members = [];
  }
  add(t) {
    Gr(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (bt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (bt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const _n = {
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
}, Ri = ["", "X", "Y", "Z"], Gm = 1e3;
let qm = 0;
function Li(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Xc(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = gc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", K, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Xc(i);
}
function Qc({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = qm++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Xm), this.nodes.forEach(ng), this.nodes.forEach(ig), this.nodes.forEach(Qm);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Um());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Gn()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = zt(s) && !um(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        K.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Wm(h, 250), _n.hasAnimatedSinceResize && (_n.hasAnimatedSinceResize = !1, this.nodes.forEach(ea)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || lg, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), v = !this.targetLayout || !qc(this.targetLayout, p), w = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || w || f && (v || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const b = {
            ...ds(m, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (b.delay = 0, b.type = !1), this.startAnimation(b), this.setAnimationOrigin(d, w, b.path);
        } else
          f || ea(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Xe(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(rg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Xc(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
      this.prevTransformTemplateValue = c ? c(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Jm), this.nodes.forEach(Zo);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Jo);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(eg), this.nodes.forEach(tg), this.nodes.forEach(Km), this.nodes.forEach(Ym)) : this.nodes.forEach(Jo), this.clearAllSnapshots();
      const a = he.now();
      ae.delta = Le(0, 1e3 / 60, a - ae.timestamp), ae.timestamp = a, ae.isProcessing = !0, Ti.update.process(ae), Ti.preRender.process(ae), Ti.render.process(ae), ae.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, ks.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Zm), this.sharedNodes.forEach(sg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, K.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      K.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !me(this.snapshot.measuredBox.x) && !me(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = oe()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Gc(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || dt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), cg(l), {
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
        return oe();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(ug))) {
        const { scroll: c } = this.root;
        c && (Be(a.x, c.offset.x), Be(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = oe();
      if (Ee(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Ee(a, s), Be(a.x, d.offset.x), Be(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || oe();
      Ee(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Be(c.x, -f.scroll.offset.x), Be(c.y, -f.scroll.offset.y)), dt(f.latestValues) && In(c, f.latestValues, f.layout?.layoutBox);
      }
      return dt(this.latestValues) && In(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = oe();
      Ee(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!dt(c.latestValues))
          continue;
        let d;
        c.instance && (wr(c.latestValues) && c.updateSnapshot(), d = oe(), Ee(d, c.measurePageBox())), Uo(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return dt(this.latestValues) && Uo(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ae.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: d, layoutId: f } = this.options;
      if (!this.layout || !(d || f))
        return;
      this.resolvedRelativeTargetAt = ae.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = oe(), this.targetWithTransforms = oe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Rm(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ee(this.target, this.layout.layoutBox), Cc(this.target, this.targetDelta)) : Ee(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || wr(this.parent.latestValues) || Nc(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = oe(), this.relativeTargetOrigin = oe(), ei(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Ee(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ae.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      Ee(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      jp(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = oe());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Oo(this.prevProjectionDelta.x, this.projectionDelta.x), Oo(this.prevProjectionDelta.y, this.projectionDelta.y)), Xt(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !Ko(this.projectionDelta.x, this.prevProjectionDelta.x) || !Ko(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Et(), this.projectionDelta = Et(), this.projectionDeltaWithTransform = Et();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Et();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = oe(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = m !== g, v = this.getStack(), w = !v || v.members.length <= 1, b = !!(x && !w && this.options.crossfade === !0 && !this.path.some(ag));
      this.animationProgress = 0;
      let A;
      const E = l?.interpolateProjection(s);
      this.mixTargetDelta = (N) => {
        const T = N / 1e3, C = E?.(T);
        C ? (h.x.translate = C.x, h.x.scale = X(s.x.scale, 1, T), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = C.y, h.y.scale = X(s.y.scale, 1, T), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (ta(h.x, s.x, T), ta(h.y, s.y, T)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ei(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), og(this.relativeTarget, this.relativeTargetOrigin, p, T), A && Im(this.relativeTarget, A) && (this.isProjectionDirty = !1), A || (A = oe()), Ee(A, this.relativeTarget)), x && (this.animationValues = f, $m(f, d, this.latestValues, T, b, w)), C && C.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = C.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = T;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Xe(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = K.update(() => {
        _n.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Qe(0)), this.motionValue.jump(0, !1), this.currentAnimation = Yc(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), fh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Gm), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Zc(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || oe();
          const f = me(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = me(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Ee(a, d), In(a, c), Xt(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Hm()), this.sharedNodes.get(s).add(a);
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
      l.z && Li("z", s, c, this.animationValues);
      for (let d = 0; d < Ri.length; d++)
        Li(`rotate${Ri[d]}`, s, c, this.animationValues), Li(`skew${Ri[d]}`, s, c, this.animationValues);
      s.render();
      for (const d in c)
        s.setStaticValue(d, c[d]), this.animationValues && (this.animationValues[d] = c[d]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = zn(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = zn(a?.pointerEvents) || ""), this.hasProjected && !dt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = Om(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Tr) {
        if (d[m] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: v } = Tr[m], w = f === "none" ? d[m] : g(d[m], c);
        if (x) {
          const b = x.length;
          for (let A = 0; A < b; A++)
            s[x[A]] = w;
        } else
          v ? this.options.visualElement.renderState.vars[m] = w : s[m] = w;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? zn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Zo), this.root.sharedNodes.clear();
    }
  };
}
function Km(e) {
  e.updateLayout();
}
function Ym(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Oe((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = me(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Sr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Zc(r, t.layoutBox, n) && Oe((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = me(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Et();
    Xt(s, n, t.layoutBox);
    const a = Et();
    o ? Xt(a, e.applyTransform(i, !0), t.measuredBox) : Xt(a, n, t.layoutBox);
    const l = !Gc(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = oe();
          ei(m, t.layoutBox, f.layoutBox, p);
          const g = oe();
          ei(g, n, h.layoutBox, p), qc(m, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function Xm(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Qm(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Zm(e) {
  e.clearSnapshot();
}
function Zo(e) {
  e.clearMeasurements();
}
function Jm(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Jo(e) {
  e.isLayoutDirty = !1;
}
function eg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function tg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function ea(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function ng(e) {
  e.resolveTargetDelta();
}
function ig(e) {
  e.calcProjection();
}
function rg(e) {
  e.resetSkewAndRotation();
}
function sg(e) {
  e.removeLeadSnapshot();
}
function ta(e, t, n) {
  e.translate = X(t.translate, 0, n), e.scale = X(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function na(e, t, n, i) {
  e.min = X(t.min, n.min, i), e.max = X(t.max, n.max, i);
}
function og(e, t, n, i) {
  na(e.x, t.x, n.x, i), na(e.y, t.y, n.y, i);
}
function ag(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const lg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, ia = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), ra = ia("applewebkit/") && !ia("chrome/") ? Math.round : Re;
function sa(e) {
  e.min = ra(e.min), e.max = ra(e.max);
}
function cg(e) {
  sa(e.x), sa(e.y);
}
function Zc(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Dm(qo(t), qo(n), 0.2);
}
function ug(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const dg = Qc({
  attachResizeListener: (e, t) => on(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Vi = {
  current: void 0
}, Jc = Qc({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Vi.current) {
      const e = new dg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Vi.current = e;
    }
    return Vi.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), hi = Bt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function oa(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function fg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = oa(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : oa(e[r], null);
        }
      };
  };
}
function hg(...e) {
  return ai.useCallback(fg(...e), e);
}
class pg extends ai.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Vt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Vt(i) && i.offsetWidth || 0, o = Vt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function mg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Me(), a = L(null), l = L({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ue(hi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = hg(a, d);
  return Vr(() => {
    const { width: h, height: p, top: m, left: g, right: x, bottom: v, direction: w } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const b = w === "rtl", A = n === "left" ? b ? `right: ${x}` : `left: ${g}` : b ? `left: ${g}` : `right: ${x}`, E = i === "bottom" ? `bottom: ${v}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const N = document.createElement("style");
    c && (N.nonce = c);
    const T = r ?? document.head;
    return T.appendChild(N), N.sheet && N.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${A}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), T.contains(N) && T.removeChild(N);
    };
  }, [t]), u(pg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : ai.cloneElement(e, { ref: f }) });
}
const gg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = fn(yg), f = Me(), h = L(n), p = L(i);
  en(() => {
    h.current = n, p.current = i;
  });
  let m = !0, g = de(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (x) => {
      d.set(x, !0);
      for (const v of d.values())
        if (!v)
          return;
      i && i();
    },
    register: (x) => (d.set(x, !1), () => {
      d.delete(x), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (g = { ...g }), de(() => {
    d.forEach((x, v) => d.set(v, !1));
  }, [n]), ai.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(mg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(hn.Provider, { value: g, children: e });
};
function yg() {
  return /* @__PURE__ */ new Map();
}
function eu(e = !0) {
  const t = ue(hn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Me();
  j(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = Z(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function xg() {
  return bg(ue(hn));
}
function bg(e) {
  return e === null ? !0 : e.isPresent;
}
const An = (e) => e.key || "";
function aa(e) {
  const t = [];
  return Sd.forEach(e, (n) => {
    Ad(n) && t.push(n);
  }), t;
}
const ge = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = eu(s), h = de(() => aa(e), [e]), p = s && !d ? [] : h.map(An), m = L(!0), g = L(h), x = fn(() => /* @__PURE__ */ new Map()), v = L(/* @__PURE__ */ new Set()), [w, b] = I(h), [A, E] = I(h);
  en(() => {
    s && !d && !A.length && f?.();
  }, [d, s, A.length, f]), en(() => {
    m.current = !1, g.current = h;
    for (let C = 0; C < A.length; C++) {
      const M = An(A[C]);
      p.includes(M) ? (x.delete(M), v.current.delete(M)) : x.get(M) !== !0 && x.set(M, !1);
    }
  }, [A, p.length, p.join("-")]);
  const N = [];
  if (h !== w) {
    let C = [...h], M = 0;
    for (const k of A) {
      const z = p.indexOf(An(k));
      z === -1 ? (C.splice(M++, 0, k), N.push(k)) : M = z + N.length + 1;
    }
    return o === "wait" && N.length && (C = N), E(aa(C)), b(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && A.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: T } = ue(Hr);
  return u(q, { children: A.map((C) => {
    const M = An(C), k = s && !d ? !1 : h === A || p.includes(M), z = () => {
      if (v.current.has(M))
        return;
      if (x.has(M))
        v.current.add(M), x.set(M, !0);
      else
        return;
      let Y = !0;
      x.forEach((P) => {
        P || (Y = !1);
      }), Y && (T?.(), E(g.current), s && f?.(), i && i());
    };
    return u(gg, { isPresent: k, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: k ? void 0 : z, anchorX: a, anchorY: l, children: C }, M);
  }) });
}, tu = Bt({ strict: !1 }), la = {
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
let ca = !1;
function vg() {
  if (ca)
    return;
  const e = {};
  for (const t in la)
    e[t] = {
      isEnabled: (n) => la[t].some((i) => !!n[i])
    };
  Fc(e), ca = !0;
}
function nu() {
  return vg(), pm();
}
function wg(e) {
  const t = nu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Fc(t);
}
const pi = /* @__PURE__ */ Bt({});
function kg(e, t) {
  if (fi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || sn(n) ? n : void 0,
      animate: sn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Tg(e) {
  const { initial: t, animate: n } = kg(e, ue(pi));
  return de(() => ({ initial: t, animate: n }), [ua(t), ua(n)]);
}
function ua(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Cs = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function iu(e, t, n) {
  for (const i in t)
    !ce(t[i]) && !Bc(i, n) && (e[i] = t[i]);
}
function Sg({ transformTemplate: e }, t) {
  return de(() => {
    const n = Cs();
    return bs(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Ag(e, t) {
  const n = e.style || {}, i = {};
  return iu(i, n, e), Object.assign(i, Sg(e, t)), i;
}
function Ng(e, t) {
  const n = {}, i = Ag(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const ru = () => ({
  ...Cs(),
  attrs: {}
});
function Cg(e, t, n, i) {
  const r = de(() => {
    const o = ru();
    return Tc(o, t, jc(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    iu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Pg = /* @__PURE__ */ new Set([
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
function ti(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Pg.has(e);
}
function Mg(e, t) {
  return e.startsWith("on") ? !ti(e) : t?.(e) ?? !ti(e);
}
function Eg(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ce(e[o]) || (Mg(o, i) || n === !0 && ti(o) || !t && !ti(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Dg = [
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
function Ps(e) {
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
      !!(Dg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Rg(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Ps(e) ? Cg : Ng)(t, i, r, e), d = Eg(t, typeof e == "string", o, a), f = e !== Fr ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = de(() => ce(h) ? h.get() : h, [h]);
  return Nd(e, {
    ...f,
    children: p
  });
}
function Lg({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Vg(n, i, r, e),
    renderState: t()
  };
}
function Vg(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = zn(o[h]);
  let { initial: s, animate: a } = e;
  const l = fi(e), c = Lc(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !di(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = fs(e, h[p]);
      if (m) {
        const { transitionEnd: g, transition: x, ...v } = m;
        for (const w in v) {
          let b = v[w];
          if (Array.isArray(b)) {
            const A = d ? b.length - 1 : 0;
            b = b[A];
          }
          b !== null && (r[w] = b);
        }
        for (const w in g)
          r[w] = g[w];
      }
    }
  }
  return r;
}
const su = (e) => (t, n) => {
  const i = ue(pi), r = ue(hn), o = () => Lg(e, t, i, r);
  return n ? o() : fn(o);
}, Fg = /* @__PURE__ */ su({
  scrapeMotionValuesFromProps: Ns,
  createRenderState: Cs
}), Ig = /* @__PURE__ */ su({
  scrapeMotionValuesFromProps: zc,
  createRenderState: ru
}), Og = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Bg(e, t, n) {
  const i = L(n);
  Vr(() => {
    i.current = n;
  });
  const r = L(null);
  return Z((o) => {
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
const ou = Bt({});
function St(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function $g(e, t, n, i, r, o) {
  const { visualElement: s } = ue(pi), a = ue(tu), l = ue(hn), c = ue(hi), d = c.reducedMotion, f = c.skipAnimations, h = L(null), p = L(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: o
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, g = ue(ou);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && jg(h.current, n, r, g);
  const x = L(!1);
  Vr(() => {
    m && x.current && m.update(n, l);
  });
  const v = n[mc], w = L(!!v && typeof window < "u" && !window.MotionHandoffIsComplete?.(v) && window.MotionHasOptimisedAnimation?.(v));
  return en(() => {
    p.current = !0, m && (x.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), w.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!w.current && m.animationState && m.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(v);
    }), w.current = !1), m.enteringChildren = void 0);
  }), m;
}
function jg(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : au(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && St(a),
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
    crossfade: f,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: d
  });
}
function au(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : au(e.parent);
}
function Fi(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && wg(i);
  const o = n ? n === "svg" : Ps(e), s = o ? Ig : Fg;
  function a(c, d) {
    let f;
    const h = {
      ...ue(hi),
      ...c,
      layoutId: zg(c)
    }, { isStatic: p, isValidProp: m } = h, g = Tg(c), x = s(c, p);
    if (!p && typeof window < "u") {
      _g(h, i);
      const v = Ug(h);
      f = v.MeasureLayout, g.visualElement = $g(e, x, h, r, v.ProjectionNode, o);
    }
    return y(pi.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, Rg(e, c, Bg(x, g.visualElement, d), x, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ir(a);
  return l[Og] = e, l;
}
function zg({ layoutId: e }) {
  const t = ue(Hr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function _g(e, t) {
  const n = ue(tu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? wt(!1, i, "lazy-strict-mode") : Ne(!1, i, "lazy-strict-mode");
  }
}
function Ug(e) {
  const t = nu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Wg(e, t) {
  if (typeof Proxy > "u")
    return Fi;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Fi(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && li(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Fi(s, void 0, e, t)), n.get(s))
  });
}
const Hg = (e, t) => t.isSVG ?? Ps(e) ? new vm(t) : new xm(t, {
  allowProjection: e !== Fr
});
class Gg extends lt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Am(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    di(t) && (this.unmountControls = t.subscribe(this.node));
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
let qg = 0;
class Kg extends lt {
  constructor() {
    super(...arguments), this.id = qg++, this.isExitComplete = !1;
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
          const a = yt(this.node, o, s);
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
const Yg = {
  animation: {
    Feature: Gg
  },
  exit: {
    Feature: Kg
  }
};
function xn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Xg = (e) => (t) => Ts(t) && e(t, xn(t));
function Qt(e, t, n, i) {
  return on(e, t, Xg(n), i);
}
const lu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, da = (e, t) => Math.abs(e - t);
function Qg(e, t) {
  const n = da(e.x, t.x), i = da(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const fa = /* @__PURE__ */ new Set(["auto", "scroll"]);
class cu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Nn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Ii(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = Qg(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: v } = m, { timestamp: w } = ae;
      this.history.push({ ...v, timestamp: w });
      const { onStart: b, onMove: A } = this.handlers;
      g || (b && b(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), A && A(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Nn(g, this.transformPagePoint), K.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: v, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const b = Ii(m.type === "pointercancel" ? this.lastMoveEventInfo : Nn(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(m, b), v && v(m, b);
    }, !Ts(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = xn(t), c = Nn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = ae;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Ii(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = pn(Qt(this.contextWindow, "pointermove", this.handlePointerMove, p), Qt(this.contextWindow, "pointerup", this.handlePointerUp, p), Qt(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (fa.has(i.overflowX) || fa.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), K.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Xe(this.updatePoint);
  }
}
function Nn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function ha(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Ii({ point: e }, t) {
  return {
    point: e,
    delta: ha(e, uu(t)),
    offset: ha(e, Zg(t)),
    velocity: Jg(t, 0.1)
  };
}
function Zg(e) {
  return e[0];
}
function uu(e) {
  return e[e.length - 1];
}
function Jg(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = uu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ be(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ be(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Se(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function e0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? X(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? X(n, e, i.max) : Math.min(e, n)), e;
}
function pa(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function t0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: pa(e.x, n, r),
    y: pa(e.y, t, i)
  };
}
function ma(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function n0(e, t) {
  return {
    x: ma(e.x, t.x),
    y: ma(e.y, t.y)
  };
}
function i0(e, t) {
  let n = 0.5;
  const i = me(e), r = me(t);
  return r > i ? n = /* @__PURE__ */ It(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ It(e.min, e.max - r, t.min)), Le(0, 1, n);
}
function r0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ar = 0.35;
function s0(e = Ar) {
  return e === !1 ? e = 0 : e === !0 && (e = Ar), {
    x: ga(e, "left", "right"),
    y: ga(e, "top", "bottom")
  };
}
function ga(e, t, n) {
  return {
    min: ya(e, t),
    max: ya(e, n)
  };
}
function ya(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const o0 = /* @__PURE__ */ new WeakMap();
class a0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = oe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(xn(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = qp(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Oe((v) => {
        let w = this.getAxisMotionValue(v).get() || 0;
        if (ze.test(w)) {
          const { projection: b } = this.visualElement;
          if (b && b.layout) {
            const A = b.layout.layoutBox[v];
            A && (w = me(A) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[v] = w;
      }), g && K.update(() => g(f, h), !1, !0), br(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: v } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = c0(v), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), x && K.update(() => x(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new cu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: lu(this.visualElement),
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
    a && K.postRender(() => a(i, r));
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
    if (!i || !Cn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = e0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && St(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = t0(i.layoutBox, t) : this.constraints = !1, this.elastic = s0(n), r !== this.constraints && !St(t) && i && this.constraints && !this.hasMutatedConstraints && Oe((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = r0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !St(t))
      return !1;
    const i = t.current;
    Ne(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = zp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = n0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Bp(s));
      this.hasMutatedConstraints = !!a, a && (s = Ac(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Oe((d) => {
      if (!Cn(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (s === !0 || s === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...f
      };
      return this.startAxisValueAnimation(d, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return br(this.visualElement, t), i.start(ui(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Oe((t) => this.getAxisMotionValue(t).stop());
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
    Oe((n) => {
      const { drag: i } = this.getProps();
      if (!Cn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - X(s, a, 0.5) + l);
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
    if (!St(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Oe((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = i0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Oe((s) => {
      if (!Cn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(X(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    o0.set(this.visualElement, this);
    const t = this.visualElement.current, n = Qt(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && Jp(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      St(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = l0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), K.read(r);
    const a = on(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Oe((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Ar, dragMomentum: a = !0 } = t;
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
function xa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function l0(e, t, n) {
  const i = Do(e, xa(n)), r = Do(t, xa(n));
  return () => {
    i(), r();
  };
}
function Cn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function c0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class u0 extends lt {
  constructor(t) {
    super(t), this.removeGroupControls = Re, this.removeListeners = Re, this.controls = new a0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Re;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Oi = (e) => (t, n) => {
  e && K.update(() => e(t, n), !1, !0);
};
class d0 extends lt {
  constructor() {
    super(...arguments), this.removePointerDownListener = Re;
  }
  onPointerDown(t) {
    this.session = new cu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: lu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Oi(t),
      onStart: Oi(n),
      onMove: Oi(i),
      onEnd: (o, s) => {
        delete this.session, r && K.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Qt(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Bi = !1;
class f0 extends Cd {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Bi && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), _n.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Bi = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || K.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), ks.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Bi = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function du(e) {
  const [t, n] = eu(), i = ue(Hr);
  return u(f0, { ...e, layoutGroup: i, switchLayoutGroup: ue(ou), isPresent: t, safeToRemove: n });
}
const h0 = {
  pan: {
    Feature: d0
  },
  drag: {
    Feature: u0,
    ProjectionNode: Jc,
    MeasureLayout: du
  }
};
function ba(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && K.postRender(() => o(t, xn(t)));
}
class p0 extends lt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Yp(t, (n, i) => (ba(this.node, i, "Start"), (r) => ba(this.node, r, "End"))));
  }
  unmount() {
  }
}
class m0 extends lt {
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
    this.unmount = pn(on(this.node.current, "focus", () => this.onFocus()), on(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function va(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && K.postRender(() => o(t, xn(t)));
}
class g0 extends lt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = tm(t, (r, o) => (va(this.node, o, "Start"), (s, { success: a }) => va(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Nr = /* @__PURE__ */ new WeakMap(), $i = /* @__PURE__ */ new WeakMap(), y0 = (e) => {
  const t = Nr.get(e.target);
  t && t(e);
}, x0 = (e) => {
  e.forEach(y0);
};
function b0({ root: e, ...t }) {
  const n = e || document;
  $i.has(n) || $i.set(n, {});
  const i = $i.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(x0, { root: e, ...t })), i[r];
}
function v0(e, t, n) {
  const i = b0(t);
  return Nr.set(e, n), i.observe(e), () => {
    Nr.delete(e), i.unobserve(e);
  };
}
const w0 = {
  some: 0,
  all: 1
};
class k0 extends lt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : w0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = v0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(T0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function T0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const S0 = {
  inView: {
    Feature: k0
  },
  tap: {
    Feature: g0
  },
  focus: {
    Feature: m0
  },
  hover: {
    Feature: p0
  }
}, A0 = {
  layout: {
    ProjectionNode: Jc,
    MeasureLayout: du
  }
}, N0 = {
  ...Yg,
  ...S0,
  ...h0,
  ...A0
}, C0 = /* @__PURE__ */ Wg(N0, Hg);
function fu(e) {
  const t = fn(() => Qe(e)), { isStatic: n } = ue(hi);
  if (n) {
    const [, i] = I(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function hu(e, t) {
  const n = fu(t()), i = () => n.set(t());
  return i(), en(() => {
    const r = () => K.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Xe(i);
    };
  }), n;
}
function P0(e) {
  Kt.current = [], e();
  const t = hu(Kt.current, e);
  return Kt.current = void 0, t;
}
function M0(e, t, n, i) {
  if (typeof e == "function")
    return P0(e);
  const o = typeof t == "function" ? t : dm(t, n, i), s = Array.isArray(e) ? wa(e, o) : wa([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function wa(e, t) {
  const n = fn(() => []);
  return hu(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function re() {
  !As.current && Vc();
  const [e] = I(Zn.current);
  return process.env.NODE_ENV !== "production" && li(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Ms(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function pu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Ms(t) ? gs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function E0(e, t, n) {
  return e * (t + 1) + n * t;
}
function ka(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function D0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (bt(e, r), i--);
  }
}
function R0(e, t, n, i, r, o) {
  D0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: X(r, o, i[s]),
      easing: /* @__PURE__ */ Vl(n, s)
    });
}
function L0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function V0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const F0 = "easeInOut", ji = 20;
function I0(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, ka(f, m.at, d, c));
      continue;
    }
    let [g, x, v = {}] = m;
    v.at !== void 0 && (f = ka(f, v.at, d, c));
    let w = 0;
    const b = (A, E, N, T = 0, C = 0) => {
      const M = O0(A), { delay: k = 0, times: z = Zl(M), type: Y = t.type || "keyframes", repeat: P, repeatType: ne, repeatDelay: ke = 0, ...Ve } = E;
      let { ease: se = t.ease || "easeOut", duration: H } = E;
      const S = typeof k == "function" ? k(T, C) : k, B = M.length, O = us(Y) ? Y : r?.[Y || "keyframes"];
      if (B <= 2 && O) {
        let D = 100;
        if (B === 2 && j0(M)) {
          const Ce = M[1] - M[0];
          D = Math.abs(Ce);
        }
        const Te = {
          ...t,
          ...Ve
        };
        H !== void 0 && (Te.duration = /* @__PURE__ */ be(H));
        const fe = ql(Te, D, O);
        se = fe.ease, H = fe.duration;
      }
      H ?? (H = o);
      const R = f + S;
      z.length === 1 && z[0] === 0 && (z[1] = 1);
      const $ = z.length - M.length;
      if ($ > 0 && Ql(z, $), M.length === 1 && M.unshift(null), P && wt(P < ji, `Sequence segments can't repeat ${P} times — ignoring repeat option. Use a value below ${ji} or apply repeat at the sequence level instead.`), P && P < ji) {
        const D = H > 0 ? ke / H : 0;
        H = E0(H, P, ke);
        const Te = [...M], fe = [...z];
        se = Array.isArray(se) ? [...se] : [se];
        const Ce = [...se], nt = ne === "reverse" || ne === "mirror";
        let it = Te, Fe = Ce;
        nt && (it = [...Te].reverse(), ne === "reverse" && (Fe = [...Ce].reverse().map((te) => typeof te == "function" ? /* @__PURE__ */ Xr(te) : te)));
        for (let te = 0; te < P; te++) {
          const Q = nt && te % 2 === 0, Pe = Q ? it : Te, He = Q ? Fe : Ce, ye = (te + 1) * (1 + D);
          D > 0 && (M.push(M[M.length - 1]), z.push(ye), se.push("linear")), M.push(...Pe);
          for (let Ie = 0; Ie < Pe.length; Ie++)
            z.push(fe[Ie] + ye), se.push(Ie === 0 ? "linear" : /* @__PURE__ */ Vl(He, Ie - 1));
        }
        L0(z, P, D);
      }
      const G = R + H;
      R0(N, M, se, z, R, G), w = Math.max(S + H, w), h = Math.max(G, h);
    };
    if (ce(g)) {
      const A = Ta(g, a);
      b(x, v, Sa("default", A));
    } else {
      const A = pu(g, x, i, l), E = A.length;
      for (let N = 0; N < E; N++) {
        x = x, v = v;
        const T = A[N], C = Ta(T, a);
        for (const M in x)
          b(x[M], B0(v, M), Sa(M, C), N, E);
      }
    }
    d = f, f += w;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const x = p[g];
      x.sort(V0);
      const v = [], w = [], b = [];
      for (let T = 0; T < x.length; T++) {
        const { at: C, value: M, easing: k } = x[T];
        v.push(M), w.push(/* @__PURE__ */ It(0, h, C)), b.push(k || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), v.unshift(v[0]), b.unshift(F0)), w[w.length - 1] !== 1 && (w.push(1), v.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const A = s.get(m);
      A.keyframes[g] = v;
      const { type: E, ...N } = t;
      A.transition[g] = {
        ...N,
        duration: h,
        ease: b,
        times: w,
        ...n
      };
    }
  }), s;
}
function Ta(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Sa(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function O0(e) {
  return Array.isArray(e) ? e : [e];
}
function B0(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const $0 = (e) => typeof e == "number", j0 = (e) => e.every($0);
function z0(e, t) {
  return ce(e) || typeof e == "number" || typeof e == "string" && !Ms(t);
}
function mu(e, t, n, i) {
  const r = [];
  if (z0(e, t))
    r.push(Yc(e, Ms(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = pu(e, t, i), s = o.length;
    Ne(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Hp(l, t, c, Rc.get(l))) : r.push(...wc(bp(l) ?? Gp, l, t, c));
    }
  }
  return r;
}
function _0(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Qe(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return I0(r, t, n, { spring: rn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...mu(l, s, a));
  }), i;
}
function U0(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function W0(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), U0(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = _0(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = mu(o, s, { ...d, ...p }, t);
    }
    const f = new Hh(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      bt(t.animations, f);
    })), f;
  }
  return r;
}
const zi = Object.assign(W0(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: xp,
  removeEffect: bc
}), U = C0;
function an(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function M2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function gu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function bn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : gu(t);
}
function yu(e, t = Date.now()) {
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
function H0(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function E2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function $e(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const G0 = typeof window > "u" ? j : $t, q0 = ee.out;
function Es(e) {
  const t = L(null), [n, i] = I(0), [r, o] = I(!1), [s, a] = I(e), l = L(e);
  l.current !== e && (l.current = e, s && a(!1)), G0(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const p = d.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (f(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = re();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : W.settle, ease: q0 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const K0 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ni(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Y0({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  j(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: bn(r) });
}
function xu({ open: e }) {
  const t = re() === !0;
  return /* @__PURE__ */ u(
    U.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : W.tick, ease: ee.out },
      children: /* @__PURE__ */ u(_, { name: "chevron-down" })
    }
  );
}
function bu({ open: e, id: t, className: n, children: i }) {
  const r = Es(e);
  return /* @__PURE__ */ u(U.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function X0(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ni(e, Date.now()))} seconds`;
  const n = ni(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function vu({ step: e, defaultOpen: t }) {
  const [n, i] = I(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Me(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: V(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(_, { name: K0[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(Y0, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: bn(ni(e, Date.now())) }),
          c ? /* @__PURE__ */ u(xu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: X0(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(bu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function Q0(e) {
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
function Z0({ steps: e, defaultCollapsed: t }) {
  const [n, i] = I(!t), r = Me();
  j(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ni(a, Date.now()), 0);
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(_, { name: "dots" }) }),
          /* @__PURE__ */ y("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ y("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            bn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(xu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(bu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(vu, { step: s }, s.id)) })
  ] });
}
function J0({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: Q0(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Z0, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(vu, { step: n.step }, n.step.id)
  ) });
}
function e1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ y("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(_, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(_, { name: "xmark" }) }),
      /* @__PURE__ */ y("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ y("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: V("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(_, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function t1({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(q, { children: bn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function D2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? an(e.revision) : null,
    n ? /* @__PURE__ */ u(t1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? gu(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(_, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(_, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ y("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(J0, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(e1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Aa(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const ln = gi(/[A-Za-z]/), Ds = gi(/[\dA-Za-z]/);
function n1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Dt(e) {
  return e !== null && e < -2;
}
function we(e) {
  return e !== null && (e < 0 || e === 32);
}
function qe(e) {
  return e === -2 || e === -1 || e === 32;
}
const mi = gi(new RegExp("\\p{P}|\\p{S}", "u")), vt = gi(/\s/);
function gi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function i1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const yi = (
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
      return a1;
    if (typeof e == "function")
      return xi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? r1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        s1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return o1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function r1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = yi(e[n]);
  return xi(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function s1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return xi(n);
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
function o1(e) {
  return xi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function xi(e) {
  return t;
  function t(n, i, r) {
    return !!(l1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function a1() {
  return !0;
}
function l1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const wu = [], c1 = !0, Zt = !1, Cr = "skip";
function ku(e, t, n, i) {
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
  const c = yi(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const v = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(x, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const v = !o || c(h, p, m[m.length - 1] || void 0);
      let w = wu;
      if (a && v && (w = Na(a(h, m, p)), w[0] === Zt))
        return w;
      if ("children" in h && h.children) {
        const b = (
          /** @type {UnistParent} */
          h
        );
        if (b.children && w[0] !== Cr) {
          let A = (r ? -1 : b.children.length) + d;
          const E = [...m, b];
          for (; A > -1 && A < b.children.length; ) {
            const N = b.children[A], T = f(N, A, E)();
            if (T[0] === Zt)
              return T;
            A = typeof T[1] == "number" ? T[1] : A + d;
          }
        }
      }
      if (l && v) {
        const b = Na(l(h, m, p));
        if (b[0] === Cr)
          throw new Error(
            "Unexpected value `" + b[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (b[0] === Zt || typeof b[1] == "number")
          return b;
      }
      return w;
    }
  }
}
function Na(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [c1, e] : e == null ? wu : [e];
}
function u1(e, t, n) {
  const r = yi((n || {}).ignore || []), o = d1(t);
  let s = -1;
  for (; ++s < o.length; )
    ku(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Cr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let g = 0, x = !1, v = [];
    p.lastIndex = 0;
    let w = p.exec(c.value);
    for (; w; ) {
      const A = w.index, E = {
        index: w.index,
        input: w.input,
        stack: [...d, c]
      };
      let N = m(...w, E);
      if (typeof N == "string" && (N = N.length > 0 ? { type: "text", value: N } : void 0), N === !1)
        p.lastIndex = A + 1;
      else {
        if (g !== A && b({ type: "text", value: c.value.slice(g, A) }), Array.isArray(N))
          for (const T of N) b(T);
        else N && b(N);
        g = A + w[0].length, x = !0;
      }
      if (!p.global)
        break;
      w = p.exec(c.value);
    }
    return x ? (g < c.value.length && b({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...v)) : v = [c], f + v.length;
    function b(A) {
      const E = v[v.length - 1];
      E && E.type === "text" && A.type === "text" ? E.value += A.value : v.push(A);
    }
  }
}
function d1(e) {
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
    t.push([f1(r[0]), h1(r[1])]);
  }
  return t;
}
function f1(e) {
  return typeof e == "string" ? new RegExp(i1(e), "g") : e;
}
function h1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const _i = "phrasing", Ui = ["autolink", "link", "image", "label"];
function p1() {
  return {
    transforms: [w1],
    enter: {
      literalAutolink: g1,
      literalAutolinkEmail: Wi,
      literalAutolinkHttp: Wi,
      literalAutolinkWww: Wi
    },
    exit: {
      literalAutolink: v1,
      literalAutolinkEmail: b1,
      literalAutolinkHttp: y1,
      literalAutolinkWww: x1
    }
  };
}
function m1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: _i,
        notInConstruct: Ui
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: _i,
        notInConstruct: Ui
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: _i,
        notInConstruct: Ui
      }
    ]
  };
}
function g1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Wi(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function y1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function x1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function b1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function v1(e) {
  this.exit(e);
}
function w1(e) {
  u1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, k1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, T1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function k1(e, t, n, i, r) {
  let o = "";
  if (!Tu(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !S1(n)))
    return !1;
  const s = A1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function T1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Tu(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function S1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function A1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Aa(e, "(");
  let o = Aa(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Tu(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || vt(n) || mi(n)) && (!t || n !== 47);
}
function vn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Su.peek = V1;
function N1() {
  this.buffer();
}
function C1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function P1() {
  this.buffer();
}
function M1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function E1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = vn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function D1(e) {
  this.exit(e);
}
function R1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = vn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function L1(e) {
  this.exit(e);
}
function V1() {
  return "[";
}
function Su(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function F1() {
  return {
    enter: {
      gfmFootnoteCallString: N1,
      gfmFootnoteCall: C1,
      gfmFootnoteDefinitionLabelString: P1,
      gfmFootnoteDefinition: M1
    },
    exit: {
      gfmFootnoteCallString: E1,
      gfmFootnoteCall: D1,
      gfmFootnoteDefinitionLabelString: R1,
      gfmFootnoteDefinition: L1
    }
  };
}
function I1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Su },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), d = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), d(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? Au : O1
      )
    )), c(), l;
  }
}
function O1(e, t, n) {
  return t === 0 ? e : Au(e, t, n);
}
function Au(e, t, n) {
  return (n ? "" : "    ") + e;
}
const B1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Rs.attention = U1;
Rs.peek = W1;
function $1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: z1 },
    exit: { strikethrough: _1 }
  };
}
function j1() {
  return {
    handlers: { delete: Rs },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: B1
      }
    ]
  };
}
function z1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function _1(e) {
  this.exit(e);
}
function Rs(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function U1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function W1() {
  return "~";
}
function H1(e) {
  return e.length;
}
function G1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || H1, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], x = [];
    let v = -1;
    for (e[d].length > c && (c = e[d].length); ++v < e[d].length; ) {
      const w = q1(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const b = r(w);
        x[v] = b, (l[v] === void 0 || b > l[v]) && (l[v] = b);
      }
      g.push(w);
    }
    s[d] = g, a[d] = x;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Ca(i[f]);
  else {
    const g = Ca(i);
    for (; ++f < c; )
      o[f] = g;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const g = o[f];
    let x = "", v = "";
    g === 99 ? (x = ":", v = ":") : g === 108 ? x = ":" : g === 114 && (v = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - x.length - v.length
    );
    const b = x + "-".repeat(w) + v;
    n.alignDelimiters !== !1 && (w = x.length + w + v.length, w > l[f] && (l[f] = w), p[f] = w), h[f] = b;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const g = s[d], x = a[d], v = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const w = [];
    for (; ++f < v; ) {
      const b = g[f] || "";
      let A = "", E = "";
      if (n.alignDelimiters !== !1) {
        const N = l[f] - (x[f] || 0), T = o[f];
        if (T === 114)
          A = " ".repeat(N);
        else if (T === 99) {
          const C = N / 2;
          N % 2 ? (A = " ".repeat(C + 0.5), E = " ".repeat(C - 0.5)) : (A = " ".repeat(C), E = A);
        } else
          E = " ".repeat(N);
      }
      n.delimiterStart !== !1 && !f && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && b === "") && (n.delimiterStart !== !1 || f) && w.push(" "), n.alignDelimiters !== !1 && w.push(A), w.push(b), n.alignDelimiters !== !1 && w.push(E), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || f !== v - 1) && w.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return m.join(`
`);
}
function q1(e) {
  return e == null ? "" : String(e);
}
function Ca(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function K1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    Y1
  );
  return r(), s;
}
function Y1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function X1(e, t) {
  return Pa(e, t.inConstruct, !0) && !Pa(e, t.notInConstruct, !1);
}
function Pa(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ma(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && X1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Q1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function Z1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function J1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function ey(e, t, n, i) {
  const r = J1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (Z1(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, ty);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Q1(o, r) + 1, 3)), c = n.enter("codeFenced");
  let d = a.move(l);
  if (e.lang) {
    const f = n.enter(`codeFencedLang${s}`);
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
    const f = n.enter(`codeFencedMeta${s}`);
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
`), o && (d += a.move(o + `
`)), d += a.move(l), c(), d;
}
function ty(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ls(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function ny(e, t, n, i) {
  const r = Ls(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function iy(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function cn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function ii(e) {
  if (e === null || we(e) || vt(e))
    return 1;
  if (mi(e))
    return 2;
}
function ri(e, t, n) {
  const i = ii(e), r = ii(t);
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
Nu.peek = ry;
function Nu(e, t, n, i) {
  const r = iy(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = ri(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = cn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = ri(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + cn(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function ry(e, t, n) {
  return n.options.emphasis || "*";
}
function Cu(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), ku(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const sy = {};
function Vs(e, t) {
  const n = sy, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Pu(e, i, r);
}
function Pu(e, t, n) {
  if (oy(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Ea(e.children, t, n);
  }
  return Array.isArray(e) ? Ea(e, t, n) : "";
}
function Ea(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Pu(e[r], t, n);
  return i.join("");
}
function oy(e) {
  return !!(e && typeof e == "object");
}
function ay(e, t) {
  let n = !1;
  return Cu(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Zt;
  }), !!((!e.depth || e.depth < 3) && Vs(e) && (t.options.setext || n));
}
function ly(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (ay(e, n)) {
    const d = n.enter("headingSetext"), f = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...o.current(),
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
  const s = "#".repeat(r), a = n.enter("headingAtx"), l = n.enter("phrasing");
  o.move(s + " ");
  let c = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  return /^[\t ]/.test(c) && (c = cn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
Mu.peek = cy;
function Mu(e) {
  return e.value || "";
}
function cy() {
  return "<";
}
Eu.peek = uy;
function Eu(e, t, n, i) {
  const r = Ls(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function uy() {
  return "!";
}
Du.peek = dy;
function Du(e, t, n, i) {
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
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function dy() {
  return "!";
}
Ru.peek = fy;
function Ru(e, t, n) {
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
function fy() {
  return "`";
}
function Lu(e, t) {
  const n = Vs(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Vu.peek = hy;
function Vu(e, t, n, i) {
  const r = Ls(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Lu(e, n)) {
    const d = n.stack;
    n.stack = [], a = n.enter("autolink");
    let f = s.move("<");
    return f += s.move(
      n.containerPhrasing(e, {
        before: f,
        after: ">",
        ...s.current()
      })
    ), f += s.move(">"), a(), n.stack = d, f;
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
function hy(e, t, n) {
  return Lu(e, n) ? "<" : "[";
}
Fu.peek = py;
function Fu(e, t, n, i) {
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
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function py() {
  return "[";
}
function Fs(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function my(e) {
  const t = Fs(e), n = e.options.bulletOther;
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
function gy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Iu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function yy(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? gy(n) : Fs(n);
  const a = e.ordered ? s === "." ? ")" : "." : my(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Iu(n) === s && d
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
  l && (s = a), n.bulletCurrent = s;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), c;
}
function xy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function by(e, t, n, i) {
  const r = xy(n);
  let o = n.bulletCurrent || Fs(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    d
  );
  return l(), c;
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + f : (p ? o : o + " ".repeat(s - o.length)) + f;
  }
}
function vy(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const wy = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  yi([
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
function ky(e, t, n, i) {
  return (e.children.some(function(s) {
    return wy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Ty(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Ou.peek = Sy;
function Ou(e, t, n, i) {
  const r = Ty(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = ri(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = cn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = ri(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + cn(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Sy(e, t, n) {
  return n.options.strong || "*";
}
function Ay(e, t, n, i) {
  return n.safe(e.value, i);
}
function Ny(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Cy(e, t, n) {
  const i = (Iu(n) + (n.options.ruleSpaces ? " " : "")).repeat(Ny(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Pr = {
  blockquote: K1,
  break: Ma,
  code: ey,
  definition: ny,
  emphasis: Nu,
  hardBreak: Ma,
  heading: ly,
  html: Mu,
  image: Eu,
  imageReference: Du,
  inlineCode: Ru,
  link: Vu,
  linkReference: Fu,
  list: yy,
  listItem: by,
  paragraph: vy,
  root: ky,
  strong: Ou,
  text: Ay,
  thematicBreak: Cy
};
function Py() {
  return {
    enter: {
      table: My,
      tableData: Da,
      tableHeader: Da,
      tableRow: Dy
    },
    exit: {
      codeText: Ry,
      table: Ey,
      tableData: Hi,
      tableHeader: Hi,
      tableRow: Hi
    }
  };
}
function My(e) {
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
function Ey(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Dy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Hi(e) {
  this.exit(e);
}
function Da(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Ry(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ly));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ly(e, t) {
  return t === "|" ? t : e;
}
function Vy(e) {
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
    join: [Fy],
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
  function s(p, m, g, x) {
    const v = d(p, g, x), w = v[0];
    if (w) {
      let b = p.align ? p.align.length : 0, A = -1;
      if (!b)
        for (; ++A < v.length; )
          v[A].length > b && (b = v[A].length);
      for (; w.length < b; ) w.push("");
    }
    return c(v, p.align);
  }
  function a(p, m, g, x) {
    const v = f(p, g, x), w = c([v]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(p, m, g, x) {
    const v = g.enter("tableCell"), w = g.enter("phrasing"), b = g.containerPhrasing(p, {
      ...x,
      before: o,
      after: o
    });
    return w(), v(), b;
  }
  function c(p, m) {
    return G1(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, g) {
    const { children: x } = p;
    let v = -1;
    const w = [], b = m.enter("table");
    for (; ++v < x.length; )
      w[v] = f(x[v], m, g);
    return b(), w;
  }
  function f(p, m, g) {
    const { children: x } = p;
    let v = -1;
    const w = [], b = m.enter("tableRow");
    for (; ++v < x.length; )
      w[v] = l(x[v], p, m, g);
    return b(), w;
  }
  function h(p, m, g) {
    const x = Pr.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return x;
    const v = [];
    let w = 0, b = x.indexOf("|");
    for (; b !== -1; ) {
      let A = b;
      for (; A > w && x.charCodeAt(A - 1) === 92; )
        A--;
      v.push(x.slice(w, b)), (b - A) % 2 === 0 && v.push("\\"), w = b, b = x.indexOf("|", b + 1);
    }
    return v.push(x.slice(w)), v.join("");
  }
}
function Fy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Iy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Iy(e, t) {
  let n = !1;
  return Cu(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Zt;
  }), !!((!e.depth || e.depth < 3) && Vs(e) && (t.options.setext || n));
}
function Oy() {
  return {
    exit: {
      taskListCheckValueChecked: Ra,
      taskListCheckValueUnchecked: Ra,
      paragraph: $y
    }
  };
}
function By() {
  return {
    handlers: { paragraph: jy },
    join: [zy]
  };
}
function Ra(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function $y(e) {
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
function jy(e, t, n, i) {
  if (!t || t.type !== "listItem" || Bu(t) !== e)
    return Pr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Pr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function zy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Bu(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Bu(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function _y() {
  return [
    p1(),
    F1(),
    $1(),
    Py(),
    Oy()
  ];
}
function Uy(e) {
  return {
    extensions: [
      m1(),
      I1(e),
      j1(),
      Vy(e),
      By()
    ]
  };
}
function Un(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const La = {}.hasOwnProperty;
function Wy(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Hy(t, e[n]);
  return t;
}
function Hy(e, t) {
  let n;
  for (n in t) {
    const r = (La.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        La.call(r, s) || (r[s] = []);
        const a = o[s];
        Gy(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Gy(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Un(e, 0, 0, i);
}
const qy = {
  tokenize: Jy,
  partial: !0
}, $u = {
  tokenize: ex,
  partial: !0
}, ju = {
  tokenize: tx,
  partial: !0
}, zu = {
  tokenize: nx,
  partial: !0
}, Ky = {
  tokenize: ix,
  partial: !0
}, _u = {
  name: "wwwAutolink",
  tokenize: Qy,
  previous: Wu
}, Uu = {
  name: "protocolAutolink",
  tokenize: Zy,
  previous: Hu
}, tt = {
  name: "emailAutolink",
  tokenize: Xy,
  previous: Gu
}, We = {};
function Yy() {
  return {
    text: We
  };
}
let ut = 48;
for (; ut < 123; )
  We[ut] = tt, ut++, ut === 58 ? ut = 65 : ut === 91 && (ut = 97);
We[43] = tt;
We[45] = tt;
We[46] = tt;
We[95] = tt;
We[72] = [tt, Uu];
We[104] = [tt, Uu];
We[87] = [tt, _u];
We[119] = [tt, _u];
function Xy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Mr(f) || !Gu.call(i, i.previous) || Is(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Mr(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Ky, d, c)(f) : f === 45 || f === 95 || Ds(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && ln(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Qy(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Wu.call(i, i.previous) || Is(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(qy, e.attempt($u, e.attempt(ju, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Zy(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Hu.call(i, i.previous) && !Is(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (ln(f) && r.length < 5)
      return r += String.fromCodePoint(f), e.consume(f), a;
    if (f === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(f), l;
    }
    return n(f);
  }
  function l(f) {
    return f === 47 ? (e.consume(f), o ? c : (o = !0, l)) : n(f);
  }
  function c(f) {
    return f === null || n1(f) || we(f) || vt(f) || mi(f) ? n(f) : e.attempt($u, e.attempt(ju, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function Jy(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function ex(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(zu, l, a)(c) : c === null || we(c) || vt(c) || c !== 45 && mi(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function tx(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(zu, t, o)(s) : s === null || we(s) || vt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function nx(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || we(a) || vt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || we(a) || vt(a) ? t(a) : i(a);
  }
  function o(a) {
    return ln(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : ln(a) ? (e.consume(a), s) : n(a);
  }
}
function ix(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Ds(o) ? n(o) : t(o);
  }
}
function Wu(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || we(e);
}
function Hu(e) {
  return !ln(e);
}
function Gu(e) {
  return !(e === 47 || Mr(e));
}
function Mr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ds(e);
}
function Is(e) {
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
function rx(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Ke(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return qe(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return qe(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const sx = {
  partial: !0,
  tokenize: ox
};
function ox(e, t, n) {
  return i;
  function i(o) {
    return qe(o) ? Ke(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Dt(o) ? t(o) : n(o);
  }
}
const ax = {
  tokenize: mx,
  partial: !0
};
function lx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: fx,
        continuation: {
          tokenize: hx
        },
        exit: px
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: dx
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: cx,
        resolveTo: ux
      }
    }
  };
}
function cx(e, t, n) {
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
    const c = vn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function ux(e, t) {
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
function dx(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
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
      o > 999 || // Closing brace with nothing.
      f === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      f === null || f === 91 || we(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(vn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return we(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function fx(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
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
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || we(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = vn(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return we(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Ke(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function hx(e, t, n) {
  return e.check(sx, t, e.attempt(ax, t, n));
}
function px(e) {
  e.exit("gfmFootnoteDefinition");
}
function mx(e, t, n) {
  const i = this;
  return Ke(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function gx(e) {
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
            const d = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, f = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", d, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && Un(h, h.length, 0, rx(p, s.slice(c + 1, l), a)), Un(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Un(s, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, d = this.events;
    let f = 0;
    return h;
    function h(m) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const g = ii(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const x = s.exit("strikethroughSequenceTemporary"), v = ii(m);
      return x._open = !v || v === 2 && !!g, x._close = !g || g === 2 && !!v, a(m);
    }
  }
}
class yx {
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
    xx(this, t, n, i);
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
function xx(e, t, n, i) {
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
function bx(e, t) {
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
function vx() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: wx,
        resolveAll: kx
      }
    }
  };
}
function wx(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(k) {
    let z = i.events.length - 1;
    for (; z > -1; ) {
      const {
        type: ne
      } = i.events[z][1];
      if (ne === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ne === "linePrefix")
        z--;
      else
        break;
    }
    const Y = z > -1 ? i.events[z][1].type : null, P = Y === "tableHead" || Y === "tableRow" ? N : l;
    return P === N && i.parser.lazy[i.now().line] ? n(k) : P(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (s = !0, o += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : Dt(k) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), p) : n(k) : qe(k) ? Ke(e, d, "whitespace")(k) : (o += 1, s && (s = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || we(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function p(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), s = !1, qe(k) ? Ke(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : m(k));
  }
  function m(k) {
    return k === 45 || k === 58 ? x(k) : k === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), g) : E(k);
  }
  function g(k) {
    return qe(k) ? Ke(e, x, "whitespace")(k) : x(k);
  }
  function x(k) {
    return k === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : k === 45 ? (o += 1, v(k)) : k === null || Dt(k) ? A(k) : E(k);
  }
  function v(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), w(k)) : E(k);
  }
  function w(k) {
    return k === 45 ? (e.consume(k), w) : k === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), b) : (e.exit("tableDelimiterFiller"), b(k));
  }
  function b(k) {
    return qe(k) ? Ke(e, A, "whitespace")(k) : A(k);
  }
  function A(k) {
    return k === 124 ? m(k) : k === null || Dt(k) ? !s || r !== o ? E(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : E(k);
  }
  function E(k) {
    return n(k);
  }
  function N(k) {
    return e.enter("tableRow"), T(k);
  }
  function T(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), T) : k === null || Dt(k) ? (e.exit("tableRow"), t(k)) : qe(k) ? Ke(e, T, "whitespace")(k) : (e.enter("data"), C(k));
  }
  function C(k) {
    return k === null || k === 124 || we(k) ? (e.exit("data"), T(k)) : (e.consume(k), k === 92 ? M : C);
  }
  function M(k) {
    return k === 92 || k === 124 ? (e.consume(k), C) : C(k);
  }
}
function kx(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new yx();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Va(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Pn(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Pn(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Pn(h, t, o, r, n, f)) : s[1] !== 0 && (f = Pn(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Va(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = bx(t.events, n));
  }
  return e;
}
function Pn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, At(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = At(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = At(t.events, n[2]), d = At(t.events, n[3]), f = {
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
  return r !== void 0 && (o.end = Object.assign({}, At(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Va(e, t, n, i, r) {
  const o = [], s = At(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function At(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Tx = {
  name: "tasklistCheck",
  tokenize: Ax
};
function Sx() {
  return {
    text: {
      91: Tx
    }
  };
}
function Ax(e, t, n) {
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
    return we(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Dt(l) ? t(l) : qe(l) ? e.check({
      tokenize: Nx
    }, t, n)(l) : n(l);
  }
}
function Nx(e, t, n) {
  return Ke(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Cx(e) {
  return Wy([
    Yy(),
    lx(),
    gx(e),
    vx(),
    Sx()
  ]);
}
const Px = {};
function Mx(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Px, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Cx(n)), o.push(_y()), s.push(Uy(n));
}
const Ex = ["img"], Dx = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: V("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Rx = [Mx];
function R2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: V(t && "md-streaming"), children: /* @__PURE__ */ u(
    Pd,
    {
      skipHtml: !0,
      remarkPlugins: Rx,
      disallowedElements: Ex,
      components: Dx,
      children: e
    }
  ) });
}
const Lx = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Vx(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Fa({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function L2({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(_, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = Vx(t);
        return /* @__PURE__ */ y(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: $e(t.name) }),
              /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Lx[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Fa, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Fa, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: $e(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Fx(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function V2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Fx(e), c = e.provisional && n;
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(_, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ y("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: $e(e.name) }),
        l ? /* @__PURE__ */ y("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ y("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ y("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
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
const Ix = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Ox = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ve = Ir(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: V(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Ix[t],
        Ox[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(_, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(_, { name: r }) : null
      ]
    }
  );
});
function Os({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: V(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(_, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Bx = ee.out;
function Ia({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Me(), s = re(), a = L([]), [l, c] = I(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (g) => {
    const x = (g + e.length) % e.length;
    a.current[x]?.focus();
  }, m = (g) => {
    g !== n && (ot("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: V(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, x) => /* @__PURE__ */ y(
        "button",
        {
          ref: (v) => {
            a.current[x] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": x === f,
          tabIndex: x === h ? 0 : -1,
          onFocus: () => c(x),
          onClick: () => m(g.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") p(x + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") p(x - 1);
            else if (v.key === "Home") p(0);
            else if (v.key === "End") p(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") m(g.value);
            else return;
            v.preventDefault();
          },
          className: V(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            x === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            x === f ? /* @__PURE__ */ u(
              U.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : W.settle, ease: Bx },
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
const $x = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], jx = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function F2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function I2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = I(""), [s, a] = I(null), [l, c] = I(""), [d, f] = I(null), [h, p] = I(null), m = e.filter((N) => N.state !== "open"), g = e.find((N) => N.state === "open"), [x, v] = I(g?.id);
  if (g && x !== g.id && (v(g.id), o(""), f(null)), !g) return null;
  const w = s ?? g.unit, b = h === g.id || !!i, A = async (N) => {
    if (!(!t || b)) {
      p(g.id), f(null);
      try {
        await t(g, N);
      } catch (T) {
        f(T instanceof Error ? T.message : String(T));
      } finally {
        p(null);
      }
    }
  }, E = (N) => {
    N.preventDefault(), r.trim() && A({ size: r.trim(), unit: w, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${$e(g.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((N) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: $e(N.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        N.state === "guessed" ? "~" : "",
        N.value_mm,
        " mm"
      ] })
    ] }, N.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: $e(g.name) }),
        /* @__PURE__ */ y("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${$e(g.name)}`,
              disabled: b,
              onClick: () => {
                A({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ y(q, { children: [
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ y("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${$e(g.name)} in ${w === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: w === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (N) => {
                    o(N.target.value), f(null);
                  },
                  className: V(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ia, { label: "Unit", options: $x, value: w, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Ia, { label: "Measured with", options: jx, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ve, { type: "submit", variant: "accent", size: "md", disabled: b || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(ve, { className: "grow whitespace-nowrap", disabled: b, onClick: () => {
                A({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ve, { className: "grow whitespace-nowrap", disabled: b, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const pe = {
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
  // and an O-ring's black rubber.
  brass: 10120994,
  steel: 4146252,
  rubber: 1842465
}, Er = () => wl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: pe.stage, gridMinor: pe.gridMinor, gridMajor: pe.gridMajor, gridBorder: pe.gridBorder }, zx = { fail: 0.4, warn: 0.38 }, _x = 0.62, Oa = 25, qu = (e, t) => e === "fail" ? t.fail : t.warn;
function Ux() {
  const e = new Md(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Ed(16777215, pe.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Mn = (e, t) => {
  const n = new un();
  return n.setAttribute("position", new dn(new Float32Array(e), 3)), new xt(n, t);
};
function Wx([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], f = Er(), h = new Ft();
  return h.add(
    Mn(a, new je({ color: f.gridMinor })),
    Mn(l, new je({ color: f.gridMajor })),
    Mn(d, new je({ color: f.gridBorder })),
    Mn(c, new je({ color: pe.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const En = 1.2;
function Hx(e) {
  const t = new Ue(
    new $d(1, En, En),
    new st({ color: pe.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + En * 2, En / 2), t;
}
const Ku = (e) => {
  const t = e.getSize(new J());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Gx(e, t, n) {
  const i = n.getCenter(new J()), r = Ku(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Yu(e, t, n) {
  const i = Ku(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Xu(e, t) {
  return e.updateMatrixWorld(), new Od().setFromProjectionMatrix(
    new Bd().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const qx = /^color-([0-9a-f]{6})-/, Kx = /^piece-\d+-1$/, Yx = /^hardware-(brass|steel|rubber)$/, Bs = (e) => Yx.test(e), si = (e) => e === "context" || Bs(e);
function Xx(e) {
  const t = qx.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Qx = 0.4, Ba = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function Zx(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Ft();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Or({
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
    s.attributes.color && (a.vertexColors = !0);
    const l = new Ue(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), Bs(l.name)) {
      const h = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : n.steel;
      a.color.setHex(h), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, l.add(
        new xt(
          new Xi(s, Oa),
          new je({ color: Ba(h), transparent: !0, opacity: Dr, clippingPlanes: [t] })
        )
      );
      const p = new Ue(
        s,
        new st({ color: h, transparent: !0, opacity: 0.35, depthFunc: Ld, depthWrite: !1, clippingPlanes: [t] })
      );
      p.renderOrder = 2, l.add(p);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = Xx(l.name);
      l.name === "text" && a.color.setHex(n.text), Kx.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(Qx);
      const p = new xt(
        new Xi(s, Oa),
        new je({
          color: h !== null ? Ba(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Dr,
          clippingPlanes: [t]
        })
      );
      l.add(p);
    }
    r.add(l);
  }
  return r;
}
const $s = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Jx(e) {
  return new Set($s(e).map((t) => t.userData.piece.index)).size;
}
const eb = 0.06, tb = 0.25, Dn = 1e-3;
function nb(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new J();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? s.x : o.x, c & 2 ? s.y : o.y, c & 4 ? s.z : o.z), t.forEach((d, f) => {
        const h = i.dot(d);
        l.lo[f] = Math.min(l.lo[f], h), l.hi[f] = Math.max(l.hi[f], h);
      });
    n.set(a, l);
  }
  return n;
}
const ib = (e, t) => e.lo[0] < t.hi[0] - Dn && t.lo[0] < e.hi[0] - Dn && e.lo[1] < t.hi[1] - Dn && t.lo[1] < e.hi[1] - Dn, $a = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Qu(e, t, n = [0, 0, 1]) {
  const i = $s(e), r = new J(...n).normalize(), o = new J().crossVectors(r, Math.abs(r.z) < 0.9 ? new J(0, 0, 1) : new J(1, 0, 0)).normalize(), s = [o, new J().crossVectors(r, o), r], a = nb(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), f = eb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, x], [v, w]) => x.lo[2] - w.lo[2] || $a(w) - $a(x) || g - v
  ), p = /* @__PURE__ */ new Map();
  for (const [g, x] of h) {
    let v = 0;
    for (const [w, b] of p) {
      const A = a.get(w);
      ib(x, A) && (v = Math.max(v, A.hi[2] + b + f - x.lo[2]));
    }
    p.set(g, v);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, v = a.get(x), w = [0, 1].map((b) => ((v.lo[b] + v.hi[b]) / 2 - m[b]) * tb);
    g.position.copy(s[0]).multiplyScalar(w[0]).addScaledVector(s[1], w[1]).addScaledVector(r, p.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function ja(e, t, n, i) {
  return t.intersectObjects(js(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const rb = 5592405, Dr = 0.35, sb = 1;
function ob(e, t) {
  for (const n of $s(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? rb : 0);
    for (const r of n.children) r.material.opacity = i ? sb : Dr;
  }
}
const js = (e) => e.children.filter((t) => t.isMesh && !si(t.name) && t.name !== "target");
function ab(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new Jt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new Jt();
  for (const s of js(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new J()), r = new J(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Gs()) : new Gs();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function Zu(e) {
  const t = new Jt();
  for (const n of js(e)) t.expandByObject(n);
  return t;
}
const za = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Fd
};
function lb(e, t) {
  const n = new st({
    ...za,
    clippingPlanes: [t],
    side: Vd,
    stencilFail: vi,
    stencilZFail: vi,
    stencilZPass: vi
  }), i = new st({
    ...za,
    clippingPlanes: [t],
    side: Id,
    stencilFail: wi,
    stencilZFail: wi,
    stencilZPass: wi
  });
  return [n, i].map((r) => {
    const o = new Ue(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function cb() {
  const e = new Ue(
    new Dd(1, 1),
    new Or({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: pe.cap,
      metalness: 0,
      roughness: 0.85,
      side: Br,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Rd,
      stencilFail: bi,
      stencilZFail: bi,
      stencilZPass: bi
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function ub(e, t, n, i) {
  const r = new un();
  r.setAttribute("position", new dn(new Float32Array(e), 3));
  const o = new st({
    color: qu(t, i),
    transparent: !0,
    opacity: zx[t],
    side: Br,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Ue(r, o);
}
function db(e, t, n) {
  const i = new un();
  i.setAttribute("position", new dn(new Float32Array(e), 3));
  const r = new xt(
    new Xi(i, 1),
    new je({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function fb(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new un();
  s.setAttribute("position", new dn(new Float32Array(o), 3));
  const a = new Ft(), l = new xt(s, new je({ color: r.sharp, clippingPlanes: [i] })), c = new xt(
    s,
    new je({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Ue(new $r(1, 12, 8), new st({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function hb(e, t, n, i) {
  const r = new Ft();
  if (e.length === 0) return r;
  const o = new $r(1, 12, 8), s = new st({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Ue(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new un();
    c.setAttribute("position", new dn(new Float32Array([...a, ...l]), 3));
    const d = new xt(
      c,
      new je({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function pb(e, t, n, i) {
  const r = new st({ color: qu(t, i), depthTest: !1, depthWrite: !1 }), o = new Ue(new $r(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const mb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function xe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), mb(n.material));
  });
}
const Rr = 1e6, gb = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, _a = 10, yb = 42, xb = 4e3, bb = Math.PI / 12, Ua = 1.8, vb = 2, Wa = 0.9, wb = 320, zs = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Ju(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, d) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * d + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const d = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(d) < 1e-6) break;
    a -= c / d;
  }
  return s(a, i, o);
}
const Ha = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Ga = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function kb(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? Ha(t) : [], a = e ? Ha(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, Ga(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), Ga(s));
  };
}
const Tb = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Sb = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ed(e, t, n) {
  if (!e.controls) return !1;
  const i = new J().fromArray(t.position), r = new J().fromArray(t.target);
  if (!Yu(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new J()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Xu(e.camera, n);
}
function Ab(e, t) {
  return !e.controls || !Yu(e.camera.position, e.controls.target, t) ? !1 : Xu(e.camera, t);
}
function Nb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function kt(e, t) {
  e.plate && (e.scene.remove(e.plate), xe(e.plate), e.plate = null);
  const n = t ?? Cb(e);
  e.plateSize = n, n && (e.plate = Wx(n, e.pitch), e.scene.add(e.plate));
}
function Cb(e) {
  if (!e.part) return null;
  const t = new Jt().setFromObject(e.part).getSize(new J()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Gi(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Qu(e.part, e.explode, n), e.marks.visible = e.explode === 0, id(e), Mb(e);
}
const Pb = 1.1;
function td(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new J(), added: 0 };
}
function Mb(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, td(e), e.explode) {
    const t = Zu(e.part), n = t.getCenter(new J()).sub(e.box.getCenter(new J())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Gd()).radius / Math.sin(r) * Pb, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function qa(e, t) {
  if (!e.part) return;
  td(e), e.explode && Qu(e.part, 0), e.box = ab(e.part), e.size = e.box.getSize(new J()).length(), e.quiet = !0, !(e.framed ? Ab(e, e.box) : t && ed(e, t, e.box)) && e.controls && Gx(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function Ka(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), xe(t.group));
}
function Eb(e) {
  const t = e.controls;
  if (!t || zs()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = W.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, bb * Ju(l, ee.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function nd(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), xe(e.purge), e.purge = null);
}
function Db(e) {
  if (!e.plate || !e.plateSize || zs()) return !1;
  const [t, n] = e.plateSize, i = Hx(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Ju(a / Ua, ee.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Ua - vb;
    if (r.opacity = c <= 0 ? Wa : Wa * (1 - Math.min(1, c / W.settle)), e.render(), c < W.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    nd(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Ya(e, t, n) {
  !t || n.current || (n.current = Db(e));
}
function Wn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Rb(e) {
  if (Wn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || si(t.name) || t.name === "target"))
        for (const n of lb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Ut(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Rr, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Rr, e.render();
    return;
  }
  const n = Zu(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = gb[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new J()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new J()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Wt(e, t, n, i, r) {
  for (const a of e.marks.children) xe(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = ub(a.face, a.severity, e.plane, pe);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = _x, d.add(db(a.face, e.plane, pe))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = pb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      pe
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = fb(a.line, a.at, s, e.plane, pe);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = hb(r, s, e.plane, pe);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Xa(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function id(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) Bs(n.name) && (n.visible = t);
}
function O2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: g } = e, [x, v] = I(!1), w = x || !!e.gridfinity, b = L(null), A = L(null), E = L(null), N = L(null), T = L(e);
  T.current = e;
  const C = L(!1), M = L([]), k = L(null), z = e.anchors ?? [], Y = z.map((S) => `${S.key}@${S.point.join(",")}`).join("|");
  j(() => {
    A.current?.render();
  }, [Y]), j(() => {
    const S = b.current;
    if (!S) return;
    const B = new jd();
    B.background = new qs(Er().stage);
    const O = new zd(45, 1, 0.1, 1e4);
    O.up.set(0, 0, 1);
    const R = new Ft(), $ = new Ft();
    R.add($), B.add(R);
    for (const Q of Ux()) B.add(Q);
    const G = cb();
    B.add(G);
    const D = {
      renderer: null,
      scene: B,
      camera: O,
      controls: null,
      plane: new _d(new J(0, 0, -1), Rr),
      root: R,
      marks: $,
      cap: G,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: _a,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new J(), added: 0 },
      box: new Jt(),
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
      }
    };
    A.current = D, S.__nurbViewer = D;
    const Te = document.createElement("canvas");
    Te.addEventListener("webglcontextrestored", (Q) => {
      D.renderer?.getContext().isContextLost() ? Q.stopImmediatePropagation() : D.render();
    });
    try {
      D.renderer = new Ud({ canvas: Te, antialias: !0, stencil: !0 });
    } catch {
      S.setAttribute("data-nogl", "");
    }
    const fe = D.renderer?.domElement ?? null;
    D.renderer && fe && (D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), D.renderer.localClippingEnabled = !0, fe.className = "block h-full w-full", S.appendChild(fe), D.controls = new qd(O, fe), D.controls.enableDamping = !0, D.controls.dampingFactor = 0.0533);
    const Ce = () => {
      if (D.raf = 0, !D.renderer || !D.controls) return;
      const Q = D.controls.update();
      Q || Nb(D), D.renderer.render(B, O), D.place(), Q && D.render();
    };
    D.place = () => {
      const Q = D.part?.children.find((Pe) => Pe.isMesh && !si(Pe.name));
      for (const [Pe, He] of (T.current.anchors ?? []).entries()) {
        const ye = M.current[Pe];
        if (!ye) continue;
        const Ie = Q ? Q.localToWorld(new J(...He.point)).project(O) : null;
        if (!Ie || Ie.z > 1 || D.explode) {
          ye.style.visibility = "hidden";
          continue;
        }
        const Ws = (Ie.x + 1) / 2 * D.lastW, Hs = Ws > D.lastW - wb;
        ye.toggleAttribute("data-flip", Hs), ye.style.visibility = "visible", ye.style.transform = `translate(${Ws}px, ${(1 - Ie.y) / 2 * D.lastH}px)${Hs ? " translateX(-100%)" : ""}`;
      }
    }, D.render = () => {
      !D.renderer || D.raf || (D.raf = requestAnimationFrame(Ce));
    };
    const nt = (Q, Pe) => {
      const He = Math.floor(Q), ye = Math.floor(Pe);
      !He || !ye || He === D.lastW && ye === D.lastH || (D.lastW = He, D.lastH = ye, D.renderer?.setSize(He, ye, !1), O.aspect = He / ye, O.updateProjectionMatrix(), D.render());
    }, it = new ResizeObserver((Q) => {
      const Pe = Q[Q.length - 1].contentRect;
      nt(Pe.width, Pe.height);
    });
    it.observe(S), nt(S.clientWidth, S.clientHeight);
    const Fe = () => {
      D.render(), !D.quiet && (D.camTimer && clearTimeout(D.camTimer), D.camTimer = setTimeout(() => {
        const Q = T.current.onCamera;
        !Q || !D.controls || Q({
          position: D.camera.position.toArray(),
          target: D.controls.target.toArray()
        });
      }, 250));
    };
    D.controls?.addEventListener("change", Fe);
    const te = new MutationObserver(() => {
      B.background = new qs(Er().stage), D.plateSize && kt(D, D.plateSize), D.render();
    });
    return te.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      te.disconnect(), it.disconnect(), D.raf && cancelAnimationFrame(D.raf), D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.camTimer && clearTimeout(D.camTimer), D.generation++, D.targetGeneration++, D.controls?.removeEventListener("change", Fe), D.controls?.dispose(), Wn(D), nd(D);
      for (const Q of $.children) xe(Q);
      Ka(D), D.part && xe(D.part), D.ghost && (D.ghost.geometry.dispose(), D.ghost.material.dispose()), D.plate && xe(D.plate), xe(G), D.renderer?.setAnimationLoop(null), D.renderer?.forceContextLoss(), D.renderer?.dispose(), fe?.remove(), delete S.__nurbViewer, A.current = null;
    };
  }, []), j(() => {
    const S = A.current;
    if (!S || !S.controls) return;
    const B = ++S.generation;
    Ka(S);
    const O = () => {
      S.part && (S.root.remove(S.part), S.ghost && S.part.remove(S.ghost), xe(S.part), S.part = null);
    };
    if (!t) {
      O(), H(S, null), S.pieces = 0, T.current.onPieces?.(0), kt(S, T.current.bed), Wn(S), Wt(S, [], null, null), Ut(S, T.current.section);
      return;
    }
    new Ks().loadAsync(t).then((R) => {
      if (B !== S.generation) {
        xe(R.scene);
        return;
      }
      const $ = Zx(R.scene, S.plane, pe);
      if (S.loaded = B, !$.children.length) {
        O(), xe($), Wn(S), Wt(S, [], null, null), Ut(S, T.current.section);
        return;
      }
      const G = S.part;
      G && S.ghost && G.remove(S.ghost), S.ghost && $.add(S.ghost), Xa($, T.current.scenery ?? !0), S.hardware = T.current.hardware ?? !0, S.root.add($), S.part = $, H(S, null), S.pieces = Jx($), qa(S, T.current.camera), Gi(S, T.current.explode ?? 0, T.current.up), T.current.onPieces?.(S.pieces), kt(S, T.current.bed), Ya(S, T.current.purge, C), N.current = T.current.camera ?? null, Rb(S), Ut(S, T.current.section), Wt(S, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges, T.current.measure), G && zs() ? (S.root.remove(G), xe(G)) : G && (S.fading = {
        group: G,
        cancel: kb(G, $, {
          seconds: W.settle,
          render: S.render,
          onDone: () => {
            S.fading = null, S.root.remove(G), xe(G), S.render();
          }
        })
      }), S.render();
    }).catch((R) => {
      B === S.generation && console.warn(`ViewerIsland: could not load ${t}`, R);
    });
  }, [t]);
  const P = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const S = A.current;
    if (!S || !S.controls) return;
    const B = ++S.targetGeneration;
    if (S.ghost && (S.ghost.parent?.remove(S.ghost), S.ghost.geometry.dispose(), S.ghost.material.dispose(), S.ghost = null), !n) {
      S.render();
      return;
    }
    new Ks().loadAsync(n).then((O) => {
      if (B !== S.targetGeneration) {
        xe(O.scene);
        return;
      }
      const R = Sb(O.scene);
      if (!R) return;
      R.attributes.normal || R.computeVertexNormals();
      const $ = new Ue(
        R,
        new Or({
          color: pe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Br,
          clippingPlanes: [S.plane]
        })
      );
      $.name = "target";
      const G = P.split(",").map(Number);
      $.position.set(G[0], G[1], G[2]), S.ghost = $, S.part?.add($), S.render();
    }).catch(() => {
    });
  }, [n, P]), j(() => {
    const S = A.current;
    !S || S.loaded !== S.generation || Wt(S, r ?? [], o, s, a);
  }, [r, o, s, a]), j(() => {
    const S = A.current;
    S && (Xa(S.part, e.scenery ?? !0), S.render());
  }, [e.scenery]), j(() => {
    const S = A.current;
    S && (S.hardware = e.hardware ?? !0, id(S), S.render());
  }, [e.hardware]), j(() => {
    const S = A.current;
    S && (kt(S, l), S.render());
  }, [l?.[0], l?.[1], !l]);
  const ne = L(h);
  j(() => {
    const S = A.current, B = ne.current;
    ne.current = h, !(!S || h === void 0 || h === B) && Eb(S);
  }, [h]), j(() => {
    const S = A.current;
    S && Ya(S, p, C);
  }, [p, l?.[0], l?.[1]]), j(() => {
    let S = null;
    const B = () => {
      v(!0), S && clearTimeout(S), S = setTimeout(() => v(!1), xb);
    };
    return window.addEventListener("nurb:gridfinity", B), () => {
      window.removeEventListener("nurb:gridfinity", B), S && clearTimeout(S);
    };
  }, []), j(() => {
    const S = A.current;
    S && (S.pitch = w ? yb : _a, kt(S, T.current.bed), S.render());
  }, [w]);
  const ke = (c ?? [0, 0, 1]).join(",");
  j(() => {
    const S = A.current;
    if (!S) return;
    const B = new J(...ke.split(",").map(Number)).normalize();
    S.root.quaternion.setFromUnitVectors(B, new J(0, 0, 1)), S.root.updateMatrixWorld(!0), S.part && (qa(S, T.current.camera), Gi(S, S.explode, T.current.up), kt(S, T.current.bed), Ut(S, T.current.section), Wt(S, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges, T.current.measure)), S.render();
  }, [ke]), j(() => {
    const S = A.current;
    S && Ut(S, d);
  }, [d]), j(() => {
    const S = A.current;
    S && Gi(S, m ?? 0, T.current.up);
  }, [m]);
  const Ve = !!e.onPick;
  j(() => {
    const S = A.current;
    S && Ve && H(S, null);
  }, [Ve]), j(() => {
    const S = A.current;
    if (!S || !S.part || !f || Tb(f, N.current)) return;
    N.current = f, S.quiet = !0;
    const B = ed(S, f, S.box);
    S.quiet = !1, B && S.render();
  }, [f]);
  const se = (S, B) => {
    const O = b.current?.getBoundingClientRect();
    if (!O?.width || !O.height) return null;
    const R = new Wd();
    return R.setFromCamera(
      new Hd((S.clientX - O.left) / O.width * 2 - 1, -((S.clientY - O.top) / O.height) * 2 + 1),
      B.camera
    ), R;
  }, H = (S, B, O) => {
    const R = k.current, $ = b.current?.getBoundingClientRect();
    R && $ && B && O ? (R.textContent = `Open ${$e(B)}`, R.style.transform = `translate(${O.clientX - $.left + 14}px, ${O.clientY - $.top + 14}px)`, R.style.visibility = "visible") : R && (R.style.visibility = "hidden"), b.current && (b.current.style.cursor = B ? "pointer" : ""), !(B === S.lit || !S.part) && (S.lit = B, ob(S.part, B), S.render());
  };
  return /* @__PURE__ */ y(
    "div",
    {
      ref: b,
      className: V("relative block h-full w-full", e.onPick && "cursor-crosshair", g),
      onPointerDown: (S) => {
        E.current = [S.clientX, S.clientY];
      },
      onPointerMove: (S) => {
        const B = A.current, { onPiece: O, onPick: R } = T.current;
        if (!B?.part || !B.pieces || !O || R || S.buttons) return;
        const $ = se(S, B);
        H(B, $ ? ja(B.part, $, B.plane, B.cutting) : null, S);
      },
      onPointerLeave: () => {
        const S = A.current;
        S && H(S, null);
      },
      onPointerUp: (S) => {
        const B = E.current;
        E.current = null;
        const O = A.current, { onHighlight: R, onPick: $, onPiece: G } = T.current;
        if (!B || !O || !R && !$ && !G || Math.hypot(S.clientX - B[0], S.clientY - B[1]) > 5) return;
        const D = se(S, O);
        if (!D) return;
        if ($) {
          const Ce = (O.part?.children ?? []).filter((te) => te.isMesh), nt = (te) => !O.cutting || O.plane.distanceToPoint(te.point) >= 0, it = D.intersectObjects(Ce.filter((te) => !si(te.name)), !1).find(nt), Fe = it ?? D.intersectObjects(Ce.filter((te) => te.name === "context" && te.visible), !1).find(nt);
          if (Fe?.face) {
            const te = Fe.object.worldToLocal(Fe.point.clone()), Q = Fe.face.normal;
            $({ point: [te.x, te.y, te.z], normal: [Q.x, Q.y, Q.z], on: it ? "part" : "object" });
          }
          return;
        }
        const Te = O.marks.visible ? D.intersectObjects(O.glows, !1).find((Ce) => !O.cutting || O.plane.distanceToPoint(Ce.point) >= 0) : void 0;
        if (Te) {
          R?.(Te.object.userData.finding);
          return;
        }
        const fe = G && O.part ? ja(O.part, D, O.plane, O.cutting) : null;
        if (fe && G) {
          H(O, null), G(fe);
          return;
        }
        R?.(null);
      },
      children: [
        z.map((S, B) => /* @__PURE__ */ u(
          "div",
          {
            ref: (O) => {
              M.current[B] = O;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (O) => O.stopPropagation(),
            onPointerUp: (O) => O.stopPropagation(),
            children: S.node
          },
          S.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: k,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        w && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const Lb = ee.out, Vb = { duration: W.settle, ease: Lb }, Fb = { duration: 0 };
function Ib({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = L("idle"), o = L(0), s = L(null), a = L(!0), l = L(e);
  l.current = e;
  const c = Z(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = Z(() => {
    if (r.current === "pending") return;
    c();
    const f = ++o.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || f !== o.current || (r.current = p, i(p), s.current = setTimeout(() => {
        !a.current || f !== o.current || (r.current = "idle", i("idle"));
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
function Ob({ still: e }) {
  return /* @__PURE__ */ y(
    U.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: W.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Qa({ d: e, extra: t }) {
  return /* @__PURE__ */ y(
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
function Bb({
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
  const c = re(), { status: d, run: f, pending: h } = Ib({ action: r, resetAfter: o }), p = c ? Fb : Vb, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Ob, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Qa, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Qa, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((x) => x.key === d) ?? m[0];
  return /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u(
      ve,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (ot("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((x) => /* @__PURE__ */ y(
          U.span,
          {
            initial: !1,
            animate: x.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function Ht(e) {
  return Math.round(e * 1e6) / 1e6;
}
function $b({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = de(() => o.map((x) => typeof x == "number" ? { value: x } : x), [o]), l = s ?? (i - n) * 0.045, c = L(t);
  c.current = t;
  const d = de(() => a.findIndex((x) => Ht(x.value) === Ht(e)), [a, e]), f = L(d);
  f.current = d;
  const h = L(!1), p = Z(
    (x) => {
      let v = -1, w = l;
      for (let b = 0; b < a.length; b += 1) {
        const A = Math.abs(x - a[b].value);
        A <= w && (w = A, v = b);
      }
      return v >= 0 ? a[v].value : n + Math.round((x - n) / r) * r;
    },
    [l, a, n, r]
  ), m = Z(
    (x) => {
      const v = Number(x.target.value);
      if (!Number.isFinite(v)) return;
      const w = h.current;
      h.current = !1;
      const b = Ht(Math.min(i, Math.max(n, w ? v : p(v)))), A = a.findIndex((E) => Ht(E.value) === b);
      A >= 0 && A !== f.current && ot("tick"), b !== Ht(e) && c.current(b);
    },
    [a, i, n, p, e]
  ), g = Z((x) => {
    (x.key.startsWith("Arrow") || x.key === "PageUp" || x.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: g, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function jb({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: V("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: V(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const rd = ee.out, sd = 2.5, Rn = 20, zb = 10;
function _b({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [o, s] = I("idle"), a = L("idle"), l = L(!1), c = L(0), d = L(0), f = L(0), h = L(null), p = L(e);
  p.current = e;
  const m = Z((b) => {
    a.current = b, s(b);
  }, []), g = Z(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), x = Z(
    (b) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = b ?? null, l.current = !0, m("holding"), ot("press"), f.current)) return;
      d.current = performance.now();
      const A = (E) => {
        const N = Math.min(64, E - d.current);
        if (d.current = E, c.current += l.current ? N : -N * sd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Rn), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const T = Math.min(Rn, Math.floor(c.current / t * Rn));
        r((C) => C === T ? C : T), f.current = requestAnimationFrame(A);
      };
      f.current = requestAnimationFrame(A);
    },
    [n, t, m]
  ), v = Z(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const b = () => v(), A = () => {
      document.hidden && v();
    };
    return window.addEventListener("blur", b), document.addEventListener("visibilitychange", A), () => {
      window.removeEventListener("blur", b), document.removeEventListener("visibilitychange", A), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [v]), { bind: {
    onPointerDown: (b) => {
      b.pointerType === "mouse" && b.button !== 0 || (b.currentTarget.setPointerCapture?.(b.pointerId), x({ x: b.clientX, y: b.clientY }));
    },
    onPointerMove: (b) => {
      const A = h.current;
      a.current !== "holding" || !A || Math.hypot(b.clientX - A.x, b.clientY - A.y) > zb && v();
    },
    onPointerUp: v,
    onPointerCancel: v,
    onPointerLeave: v,
    onKeyDown: (b) => {
      if (b.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (b.preventDefault(), g());
        return;
      }
      b.repeat || (b.key === " " || b.key === "Enter") && (b.preventDefault(), x());
    },
    onKeyUp: (b) => {
      (b.key === " " || b.key === "Enter") && v();
    },
    onBlur: v,
    onClick: (b) => b.preventDefault(),
    onContextMenu: (b) => b.preventDefault()
  }, phase: o, progress: i / Rn, reset: g };
}
function Ub({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = _b({ onConfirm: i, holdMs: n, disabled: o }), d = re(), f = Me(), h = l === "committed", p = Math.round(n / 100) / 10, m = fu(0), g = M0(m, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [h, c]), j(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = zi(m, 1, { duration: W.tick, ease: "linear" });
      return () => w.stop();
    }
    const x = m.get();
    if (l === "holding") {
      const w = zi(m, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const v = zi(m, 0, { duration: n * x / sd / 1e3, ease: rd });
    return () => v.stop();
  }, [l, n, d, m]), /* @__PURE__ */ y(
    ve,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Za, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          U.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Za, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ y("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Za({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: W.settle, ease: rd };
  return /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      U.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ y(
      U.span,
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
const Wb = ee.out;
function Hb({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = L(null), a = L(null);
  return j(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ y(
    U.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: W.settle, ease: Wb },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ y("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ve, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(Ub, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(ve, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const Gb = ee.out;
function _s({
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
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = I(!1), [g, x] = I(""), [v, w] = I(), b = L(null), A = L(null), E = L(null), N = Me(), T = L(f);
  T.current = f, j(() => {
    T.current?.(p), p || x("");
  }, [p]);
  const C = g.trim().toLowerCase(), M = C ? t.filter((k) => typeof k.label == "string" && k.label.toLowerCase().includes(C)) : t;
  return $t(() => {
    if (!p || !l) return;
    const k = E.current?.getBoundingClientRect();
    k && w({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - k.top + 4 } : { top: k.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - k.right } : { left: k.left }
    });
  }, [p, l, n, i]), j(() => {
    if (!p) return;
    const k = (Y) => {
      const P = Y.target;
      !b.current?.contains(P) && !A.current?.contains(P) && m(!1);
    }, z = (Y) => {
      Y.key === "Escape" && (m(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", k), document.addEventListener("keydown", z), () => {
      document.removeEventListener("pointerdown", k), document.removeEventListener("keydown", z);
    };
  }, [p]), /* @__PURE__ */ y("div", { ref: b, className: V("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": N,
        disabled: c,
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), m((z) => !z);
        },
        onKeyDown: (k) => k.stopPropagation(),
        className: V(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(_, { name: "dots" })
      }
    ),
    cd(
      l,
      /* @__PURE__ */ u(ge, { children: p ? /* @__PURE__ */ y(
        ld,
        {
          id: N,
          ref: A,
          style: l ? v ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: V(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ y("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(_, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: qb,
                  value: g,
                  onChange: (k) => x(k.target.value),
                  onKeyDown: (k) => {
                    k.key === "Enter" && M[0] && (M[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && M.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              ad,
              {
                items: M,
                onPick: (k) => {
                  k.onSelect(), k.keepOpen || m(!1);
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
function od() {
  const [e, t] = I(null), [n, i] = I(), r = L(null), o = Me();
  $t(() => {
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
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = cd(
    !0,
    /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(
      ld,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          ad,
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
function ad({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(q, { children: e.map((i, r) => /* @__PURE__ */ y(Fr, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ y(q, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
    ] }) : null,
    /* @__PURE__ */ y(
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
        className: V(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(_, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(_, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function ld({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = xg();
  return /* @__PURE__ */ u(
    U.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: W.tick, ease: Gb },
      style: n,
      className: i,
      children: r
    }
  );
}
function qb(e) {
  e?.focus({ preventScroll: !0 });
}
function cd(e, t) {
  return e && typeof document < "u" ? yl(t, document.body) : t;
}
const Ja = "chrome flex h-[30px] items-center rounded-[3px] border border-line transition-colors focus-visible:outline-2 focus-visible:outline-accent";
function Kb({ variants: e, current: t, dirty: n, onPick: i, onSave: r, onDelete: o }) {
  const [s, a] = I(!1), [l, c] = I(""), [d, f] = I(!1), [h, p] = I(null), [m, g] = I(null), x = l.trim(), v = e.some((N) => N.name === x), w = () => {
    c(t?.name ?? ""), p(null), a(!0);
  }, b = async (N) => {
    if (N.preventDefault(), !(!x || d)) {
      f(!0), p(null);
      try {
        await r(x), a(!1);
      } catch (T) {
        p(T instanceof Error ? T.message : "That variant did not save.");
      } finally {
        f(!1);
      }
    }
  };
  if (s)
    return /* @__PURE__ */ y("form", { className: "flex flex-col gap-1.5 pb-3", onSubmit: (N) => {
      b(N);
    }, children: [
      /* @__PURE__ */ u(el, { htmlFor: "variant-name", children: "Save these values as" }),
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5", children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: "variant-name",
              autoFocus: !0,
              value: l,
              maxLength: 40,
              placeholder: "0.6 nozzle, Large, PETG",
              onChange: (N) => c(N.target.value),
              onKeyDown: (N) => {
                N.key === "Escape" && a(!1);
              },
              className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-transparent px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
            }
          ),
          /* @__PURE__ */ u(
            "button",
            {
              type: "submit",
              disabled: !x || d,
              className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
              children: d ? "Saving" : v ? "Replace" : "Save"
            }
          ),
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              onClick: () => a(!1),
              className: "mono-label h-[30px] shrink-0 px-1.5 text-ink-soft hover:text-ink",
              children: "Cancel"
            }
          )
        ] }),
        /* @__PURE__ */ u("p", { className: V("text-xs leading-4", h ? "text-fail" : "text-muted"), children: h ?? (v ? `${x} gets these values in place of the ones it has.` : "Pick it here later. The part's defaults stay as they are.") })
      ] })
    ] });
  const A = t?.name ?? (n ? "Not saved" : "Defaults"), E = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((N) => ({
      label: N.name,
      checked: t?.name === N.name,
      title: N.dropped.length ? `Saved with ${N.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(N)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => g(t.name) }] : []
  ];
  return /* @__PURE__ */ y("div", { className: "flex flex-col pb-3", children: [
    m ? /* @__PURE__ */ u(
      Hb,
      {
        title: `Delete ${m}?`,
        onCancel: () => g(null),
        onConfirm: () => {
          o(m), g(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(el, { children: "Variant" }),
    /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5 px-4", children: [
      e.length > 0 ? /* @__PURE__ */ u(
        _s,
        {
          label: "Pick a variant",
          items: E,
          align: "left",
          className: "min-w-0 flex-1",
          menuClassName: "min-w-[200px]",
          triggerClassName: V(Ja, "w-full gap-2 px-2.5"),
          trigger: (N) => /* @__PURE__ */ y(q, { children: [
            /* @__PURE__ */ u("span", { className: V("min-w-0 flex-1 truncate text-left text-[13px] font-medium", t ? "text-ink" : "text-ink-soft"), children: A }),
            /* @__PURE__ */ u(_, { name: N ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
          ] })
        }
      ) : /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 text-xs leading-4 text-muted", children: "Save these values under a name to come back to them." }),
      /* @__PURE__ */ u("button", { type: "button", onClick: w, className: V(Ja, "mono-label shrink-0 px-2.5 text-ink-soft hover:border-accent hover:text-ink"), children: "Save as new" })
    ] })
  ] });
}
function el({ children: e, htmlFor: t }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("label", { htmlFor: t, className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Yb(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -dd(e));
  return { lo: Ot(Math.floor(n / r) * r, r), hi: Ot(Math.ceil(i / r) * r, r), step: r };
}
function ud(e, t) {
  const n = Yb(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function dd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Ot(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Xb = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color"]);
function oi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Xb.has(e.kind);
}
const qi = 200;
function Qb(e, t) {
  const n = {};
  for (const i of e) {
    if (!oi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function Zb(e, t, n, i) {
  const r = e.filter(oi), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const Jb = /wall|thickness|lip|rim|shell/;
function ev(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = ud(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (Jb.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Ot(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Ot(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const tl = ee.out, nl = "mm", il = 4, tv = 60, rl = 6;
function Tt(e, t, n) {
  return String(t ? Math.round(e) : Ot(e, n));
}
function nv(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Je(e) {
  return e.replace(/_/g, " ");
}
function Ln({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function wn({ param: e, onReset: t }) {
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
function iv({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = ud(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -dd(n)), [p, m] = I(() => Tt(n, l, h)), g = L(!1);
  if (!g.current) {
    const R = Tt(n, l, h);
    R !== p && m(R);
  }
  const x = re(), v = de(
    () => ev(t, r, o, s),
    [t, r, o, s]
  ), w = $b({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: v,
    pull: (f - d) * 0.045
  }), [b, A] = I(null), [E, N] = I(0);
  j(() => {
    if (!b) return;
    N(b.end === "max" ? 3 : -3);
    const R = setTimeout(() => N(0), x ? 0 : W.tick * 1e3), $ = setTimeout(() => A(null), 1200);
    return () => {
      clearTimeout(R), clearTimeout($);
    };
  }, [b, x]);
  const T = (R) => A({ end: R }), C = (R) => {
    if (l) {
      a(Math.round(Number(R.target.value)));
      return;
    }
    w.onChange(R);
  }, M = L(!1), k = L(!1), z = (R) => {
    R.button === 0 && (M.current = !0, k.current = !1);
  }, Y = (R) => {
    if (!M.current) return;
    const $ = R.currentTarget.getBoundingClientRect(), G = R.clientX > $.right + rl ? "max" : R.clientX < $.left - rl ? "min" : null;
    if (!G) {
      k.current = !1;
      return;
    }
    k.current || (G === "max" && n >= f ? (k.current = !0, T("max")) : G === "min" && n <= d && (k.current = !0, T("min")));
  }, P = () => {
    M.current = !1, k.current = !1;
  }, ne = (R) => {
    const $ = R.key === "ArrowRight" || R.key === "ArrowUp" || R.key === "PageUp", G = R.key === "ArrowLeft" || R.key === "ArrowDown" || R.key === "PageDown";
    $ && n >= f ? T("max") : G && n <= d && T("min"), w.onKeyDown(R);
  }, ke = () => {
    g.current = !1;
    const R = Number(p), $ = l ? Math.round(R) : R;
    if (p.trim() === "" || !Number.isFinite(R) || $ === n) {
      m(Tt(n, l, h));
      return;
    }
    a($);
  }, Ve = (R, $, G) => {
    const D = l ? Math.round(R + $ * G) : Ot(R + $ * G, G);
    return D !== n && a(D), D;
  }, se = L(null), H = L(0), S = (R) => {
    R.button === 0 && (se.current = { x: R.clientX, from: n, step: h, scrubbing: !1 });
  }, B = (R) => {
    const $ = se.current;
    if (!$) return;
    const G = R.clientX - $.x;
    if (!$.scrubbing) {
      if (Math.abs(G) < il) return;
      $.scrubbing = !0, R.currentTarget.setPointerCapture?.(R.pointerId);
    }
    const D = n;
    if (Ve($.from, Math.round(G / il), $.step) === D) return;
    const fe = Date.now();
    fe - H.current >= tv && (H.current = fe, ot("tick"));
  }, O = (R) => {
    const $ = se.current;
    se.current = null, $?.scrubbing && R.currentTarget.hasPointerCapture?.(R.pointerId) && R.currentTarget.releasePointerCapture(R.pointerId);
  };
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Je(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(wn, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ y("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        w.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: w.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: p,
            onChange: (R) => {
              g.current = !0, m(R.target.value);
            },
            onBlur: ke,
            onPointerDown: S,
            onPointerMove: B,
            onPointerUp: O,
            onPointerCancel: O,
            onKeyDown: (R) => {
              if (R.key === "Enter" && ke(), R.key === "Escape") {
                const $ = se.current;
                se.current = null, g.current = !1, $?.scrubbing ? a($.from) : m(Tt(n, l, h));
              }
              (R.key === "ArrowUp" || R.key === "ArrowDown") && (R.preventDefault(), Ve(n, (R.key === "ArrowUp" ? 1 : -1) * (R.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: V(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ y(
      U.div,
      {
        className: "relative",
        animate: { x: E },
        transition: { duration: x ? 0 : W.tick, ease: tl },
        children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "range",
              min: d,
              max: f,
              step: h,
              value: n,
              onChange: C,
              onKeyDown: ne,
              onPointerDown: z,
              onPointerMove: Y,
              onPointerUp: P,
              onPointerCancel: P,
              onLostPointerCapture: P,
              "aria-label": Je(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(jb, { detents: w.detents, min: d, max: f, activeDetent: w.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(ge, { children: b ? /* @__PURE__ */ u(
      U.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: x ? 0 : W.settle, ease: tl },
        className: "mono-caption text-accent-ink",
        children: b.end === "max" ? `${Tt(f, l, h)} ${nl} · widest this will go` : `${Tt(d, l, h)} ${nl} · thinnest this will go`
      }
    ) : null })
  ] });
}
function rv({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Je(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(wn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Je(t.name),
        onClick: () => r(!n),
        className: V(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: V(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function sv({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = L(n);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Je(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(wn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > qi * 0.8 ? /* @__PURE__ */ y("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        qi
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: qi,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: V(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function ov({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = t.options ?? [], s = o.length <= 3 && o.every((a) => a.length <= 10);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Je(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(wn, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    s ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${o.length}, minmax(0, 1fr))` },
        children: o.map((a, l) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": a === n,
            onClick: () => r(a),
            className: V(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              l > 0 && "border-l border-line",
              a === n ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
            ),
            children: a
          },
          a
        ))
      }
    ) : /* @__PURE__ */ u(
      "select",
      {
        id: e,
        value: n,
        onChange: (a) => r(a.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: o.map((a) => /* @__PURE__ */ u("option", { value: a, children: a }, a))
      }
    )
  ] });
}
const sl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function av({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = sl.some((a) => a.hex === o);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: V("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Je(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(wn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: V("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      sl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: V(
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
          className: V(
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
              "aria-label": `${Je(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
const lv = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function B2({
  params: e,
  measurements: t,
  nozzle: n,
  values: i,
  onChange: r,
  onApply: o,
  building: s,
  applying: a,
  stats: l,
  error: c,
  note: d,
  onSuggestColors: f,
  onChooseJoint: h,
  variants: p = [],
  onSaveVariant: m,
  onDeleteVariant: g
}) {
  const x = de(() => e.filter(oi), [e]), v = de(() => e.filter((P) => !oi(P)), [e]), w = x.filter((P) => P.kind === "bool"), b = x.filter((P) => P.kind === "int" || P.kind === "float"), A = [...x.filter((P) => P.kind === "str"), ...x.filter((P) => P.kind === "choice")], E = x.filter((P) => P.kind === "color"), N = de(() => Qb(e, i), [e, i]), T = Object.keys(N).length, [C, M] = I(null), k = de(() => Zb(e, i, p, C), [e, i, p, C]), z = Me(), Y = (P, ne) => {
    r({ ...i, [P]: ne });
  };
  return x.length === 0 && !f ? null : /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ y("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(_, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3", children: [
      m && x.length > 0 ? /* @__PURE__ */ u(
        Kb,
        {
          variants: p,
          current: k,
          dirty: T > 0,
          onPick: (P) => {
            M(P?.name ?? null), r(P ? { ...P.values } : {});
          },
          onSave: async (P) => {
            await m(P), M(P);
          },
          onDelete: (P) => g?.(P)
        }
      ) : null,
      v.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Ln, { children: "Set by the plan" }),
        /* @__PURE__ */ u("dl", { className: "flex flex-col", children: v.map((P) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: P.description, children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(_, { name: "lock" }) }),
          /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Je(P.name) }),
          /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[P.name] ?? P.default) })
        ] }, P.name)) })
      ] }) : null,
      A.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Ln, { children: "Yours to set" }),
        /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: A.map((P) => {
          const ne = P.kind === "str" ? sv : ov;
          return /* @__PURE__ */ u(
            ne,
            {
              id: `${z}${P.name}`,
              param: P,
              value: String(i[P.name] ?? P.default),
              dirty: P.name in N,
              onValue: (ke) => Y(P.name, ke)
            },
            P.name
          );
        }) })
      ] }) : null,
      E.length > 0 || f ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Ln, { children: "Colors" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 pb-2", children: [
          E.map((P) => /* @__PURE__ */ u(
            av,
            {
              id: `${z}${P.name}`,
              param: P,
              value: String(i[P.name] ?? P.default),
              dirty: P.name in N,
              onValue: (ne) => Y(P.name, ne)
            },
            P.name
          )),
          f ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              title: "Writes the request in the chat for you to send",
              onClick: () => f(E.length > 0),
              className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
              children: [
                /* @__PURE__ */ u(_, { name: "chat" }),
                E.length > 0 ? "Suggest other colors" : "Suggest colors"
              ]
            }
          ) }) : null
        ] })
      ] }) : null,
      w.length + b.length > 0 ? /* @__PURE__ */ u(Ln, { children: "Yours to drag" }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3", children: [
        w.map((P) => /* @__PURE__ */ u(
          rv,
          {
            id: `${z}${P.name}`,
            param: P,
            value: i[P.name] ?? P.default,
            dirty: P.name in N,
            onValue: (ne) => Y(P.name, ne)
          },
          P.name
        )),
        b.map((P) => /* @__PURE__ */ u(
          iv,
          {
            id: `${z}${P.name}`,
            param: P,
            value: i[P.name] ?? P.default,
            dirty: P.name in N,
            measurements: t,
            nozzle: n,
            onValue: (ne) => Y(P.name, ne)
          },
          P.name
        ))
      ] })
    ] }),
    l?.size_mm ? /* @__PURE__ */ y("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((P) => Math.round(P * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        l.pieces && l.pieces > 1 && l.joint ? `, ${lv[l.joint]}` : null,
        s ? " · rebuilding" : null
      ] }),
      l.pieces && l.pieces > 1 && h && !e.some((P) => P.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: h,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(_, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      l.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ y("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          nv(l.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        role: "status",
        className: d ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: d
      }
    ),
    T > 0 ? /* @__PURE__ */ y("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ y("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          T,
          " ",
          T === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => r({}),
            className: "mono-label shrink-0 rounded-control px-2 py-1 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ u("span", { className: "flex [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
        Bb,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: a,
          onAction: () => o(N)
        }
      ) })
    ] }) : null
  ] });
}
const fd = Ir(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = I(null), f = Z(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return $t(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : yl(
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
}), hd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function cv(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const pd = "nurb.exportFormat";
function uv() {
  try {
    const e = localStorage.getItem(pd);
    if (hd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function $2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = I(uv), [l, c] = I(!1), [d, f] = I(null), [h, p] = I(null), m = L(null), g = L(null), x = L(null), v = L(null), w = L(0), b = L({ partId: e, revision: i, runId: r });
  j(() => {
    const T = b.current;
    T.partId === e && Object.is(T.revision, i) && Object.is(T.runId, r) || (b.current = { partId: e, revision: i, runId: r }, w.current += 1, f(null), p(null));
  }, [e, i, r]), j(() => {
    if (!l) return;
    const T = (M) => {
      const k = M.target;
      m.current?.contains(k) || v.current?.contains(k) || c(!1);
    }, C = (M) => {
      if (M.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const k = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (k.length === 0) return;
      M.preventDefault();
      const z = M.key === "ArrowDown" ? 1 : -1, Y = k.indexOf(document.activeElement), P = Y === -1 ? z === 1 ? 0 : k.length - 1 : (Y + z + k.length) % k.length;
      k[P].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", C);
    };
  }, [l]);
  const A = async (T, C) => {
    const M = ++w.current;
    f(T), p(null);
    try {
      await C(), M === w.current && c(!1);
    } catch (k) {
      if (M !== w.current) return;
      p(k instanceof Error ? k.message : "The export did not finish."), c(!0);
    } finally {
      M === w.current && f(null);
    }
  }, E = (T) => A(T, () => t(T)), N = (T) => {
    a(T);
    try {
      localStorage.setItem(pd, T);
    } catch {
    }
    E(T);
  };
  return /* @__PURE__ */ y("div", { ref: m, className: "relative flex-1", children: [
    /* @__PURE__ */ y("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ y(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            E(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(_, { name: "download" }),
            d ? "Preparing…" : `Download ${s.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: g,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": l,
          "aria-label": "Choose file type",
          title: "Choose file type",
          onClick: () => c((T) => !T),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(_, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ y(
      fd,
      {
        ref: v,
        anchor: g,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: an(i) }) : null
          ] }),
          h ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ y(
            "div",
            {
              ref: x,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                hd.map((T) => {
                  const C = d === T.format, M = s === T.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": M || void 0,
                      onClick: () => N(T.format),
                      className: V(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: T.format }),
                          M ? /* @__PURE__ */ u(_, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          C ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : T.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: T.caption })
                      ]
                    },
                    T.format
                  );
                }),
                o ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      A("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ y("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        d === "slicer" ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ y(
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
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
                    ]
                  }
                )
              ]
            }
          ),
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: cv(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function j2({
  printers: e,
  current: t,
  defaultName: n,
  onPick: i,
  onAdd: r,
  onManage: o,
  triggerRef: s,
  onClose: a
}) {
  const l = L(null);
  return j(() => {
    const c = (f) => {
      const h = f.target;
      l.current?.contains(h) || s.current?.contains(h) || a();
    }, d = (f) => {
      f.key === "Escape" && a();
    };
    return document.addEventListener("pointerdown", c), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", d);
    };
  }, [a, s]), /* @__PURE__ */ y(
    fd,
    {
      ref: l,
      anchor: s,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ y("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: "This part" })
        ] }),
        e.map((c) => {
          const d = c.name === t;
          return /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => i(c.name),
              className: V(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u(_, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: c.label }),
                c.name === n ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            c.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: r,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        o ? /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(_, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Us({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ y(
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
const dv = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function z2({
  catalogue: e,
  owned: t,
  busy: n,
  error: i,
  onAdd: r,
  onClose: o
}) {
  const [s, a] = I(""), [l, c] = I(null), d = de(() => new Set(t), [t]);
  j(() => {
    const h = (p) => {
      p.key === "Escape" && o();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [o]);
  const f = de(() => {
    const h = s.trim().toLowerCase(), p = h ? e.filter((x) => x.label.toLowerCase().includes(h)) : e, m = [], g = /* @__PURE__ */ new Map();
    for (const x of p)
      g.has(x.brand) || (g.set(x.brand, []), m.push(x.brand)), g.get(x.brand).push(x);
    return m.map((x) => ({ brand: x, rows: g.get(x) }));
  }, [e, s]);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (h) => h.target === h.currentTarget && o(),
      children: /* @__PURE__ */ y(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Us,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Os, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ u("p", { className: "text-[13.5px] leading-[18px] text-ink-soft", children: "Pick the machine on your bench. Checks use its bed size; the slicer brings its own profile." }),
              /* @__PURE__ */ y("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(_, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS",
                    value: s,
                    onChange: (h) => a(h.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: f.length === 0 ? /* @__PURE__ */ u("p", { className: "px-5 py-4 text-[13px] leading-[18px] text-muted", children: "No printer matches that." }) : f.map((h) => /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
              /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: h.brand }),
              h.rows.map((p) => {
                const m = d.has(p.name), g = l === p.name;
                return /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    disabled: m,
                    "aria-pressed": g,
                    onClick: () => c(p.name),
                    className: V(
                      "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left transition-colors focus-visible:outline-none",
                      m ? "cursor-default text-faint" : g ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                    ),
                    children: [
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u(_, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: p.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: m ? "On your bench" : dv(p.bed) })
                    ]
                  },
                  p.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
              /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
              /* @__PURE__ */ u(ve, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
              /* @__PURE__ */ u(
                ve,
                {
                  variant: "accent",
                  size: "md",
                  className: "px-3.5",
                  disabled: !l || n,
                  onClick: () => l && r(l),
                  children: n ? "Adding" : "Add printer"
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
const fv = "" + new URL("nurb-lockup.svg", import.meta.url).href, hv = "" + new URL("nurb-mark-16.svg", import.meta.url).href, pv = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, mv = "" + new URL("nurb-mark-small.svg", import.meta.url).href, gv = "" + new URL("favicon.svg", import.meta.url).href, yv = "" + new URL("auth-plane.svg", import.meta.url).href, xv = "" + new URL("ghost-bracket.svg", import.meta.url).href, bv = "" + new URL("404-squiggle.svg", import.meta.url).href, md = { lockup: fv, mark: hv, markOutline: pv, markSmall: mv, favicon: gv, authPlane: yv, ghostBracket: xv, squiggle: bv }, gd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Gt = 240, Vn = 148;
function rt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function yd({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((k) => k / o), c = [
    rt(0, 0, 0),
    rt(s, 0, 0),
    rt(s, a, 0),
    rt(0, a, 0),
    rt(0, 0, l),
    rt(s, 0, l),
    rt(s, a, l),
    rt(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), g = Math.max(...f), x = Math.min((Gt - 60) / (p - h), (Vn - 40) / (g - m)), v = Gt / 2 - (h + p) / 2 * x, w = Vn / 2 - (m + g) / 2 * x, b = (k) => `${(c[k][0] * x + v).toFixed(1)},${(c[k][1] * x + w).toFixed(1)}`, A = `${b(4)} ${b(5)} ${b(6)} ${b(7)}`, E = `${b(3)} ${b(2)} ${b(6)} ${b(7)}`, N = `${b(1)} ${b(2)} ${b(6)} ${b(5)}`, T = Gt / 2, C = Math.max(...c.map((k) => k[1])) * x + w + 6, M = (p - h) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Gt} ${Vn}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: A }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: N })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${Gt} ${Vn}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: T, cy: C, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: A, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: N, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const vv = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', wv = vv.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function _2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: wv }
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
const kv = ee.out, Tv = { duration: 0 }, Sv = typeof window > "u" ? j : $t;
function Av({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = L(null), [r, o] = I({ status: "loading", instant: !1 }), s = L(t);
  s.current = t;
  const a = L(n);
  return a.current = n, Sv(() => {
    const l = i.current, c = (m, g) => o((x) => x.status === m && x.instant === g ? x : { status: m, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), s.current?.());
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
function Nv({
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
  className: d
}) {
  const f = re() === !0, { ref: h, status: p, instant: m } = Av({ src: e, onReady: l, onError: c }), g = p === "ready", x = f || m, v = x ? Tv : { duration: W.arrive, ease: kv };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: V("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          U.img,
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
              x ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: v
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(_, { name: "image" }) }) : null
      ]
    }
  );
}
const ol = 3e4;
function Cv(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + ol - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < ol : !1;
}
function U2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = H0(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = yu(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Cv(c, e.buildingSince), h = od(), p = kl(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ y(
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
                Nv,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(yd, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          _s,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Pv, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(_, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(_, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : an(e.revision)) })
        ] })
      ]
    }
  );
}
function Pv({ name: e, onDone: t }) {
  const [n, i] = I(e), r = L(!1), o = (s) => {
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
function W2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = od(), r = kl(), o = yu(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ y("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ y("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          className: V(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(_, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(yd, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        _s,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(_, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ y("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function H2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: gd(md.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ve, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ve, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null
  ] });
}
function G2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set."
}) {
  return /* @__PURE__ */ y("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: gd(md.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function q2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: V("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Mv({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: V("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function K2({ children: e, className: t }) {
  return /* @__PURE__ */ u(Mv, { className: V("items-center justify-center", t), children: e });
}
const al = { insert: "#B5893B", screw: "#5A5E66", nut: "#5A5E66", magnet: "#5A5E66", weight: "#5A5E66", bumper: "#5A5E66", zip_tie: "#5A5E66", oring: "#5A5E66", board: "#78818D", wall_screw: "#5A5E66", strip: "#5A5E66", bearing: "#5A5E66", pin: "#5A5E66" }, Ev = /* @__PURE__ */ new Set(["screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Dv(e, t) {
  return Ev.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function Y2({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Dv(i, t);
      return /* @__PURE__ */ y("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${al.oring}` } : { backgroundColor: al[i.kind] }
          }
        ) }),
        /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ y("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function X2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name);
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11 };
  return [...t.values()].sort((i, r) => n[i.kind] - n[r.kind] || i.name.localeCompare(r.name));
}
function Q2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ y(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ y(q, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function Z2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Rv({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: V("flex h-full items-center px-4", t), children: e });
}
function J2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Rv, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function ew({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: V("flex h-full items-center gap-1 px-3", t), children: e });
}
function tw({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ y("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Us,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Lv(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ki({ value: e, unit: t }) {
  return /* @__PURE__ */ y("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Vv({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function nw({
  count: e,
  pinned: t,
  params: n,
  readouts: i,
  warnCount: r = 0,
  failCount: o = 0,
  disclosures: s,
  actions: a
}) {
  const l = o > 0 ? o : r;
  return /* @__PURE__ */ y("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Us, { label: "Parameters", inset: 16, trailing: e }),
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      t && t.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Vv, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: t.map((c) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(_, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: $e(c.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: c.value })
        ] }, c.name)) })
      ] }) : null,
      n
    ] }),
    /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      i ? /* @__PURE__ */ y("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(Ki, { value: i.grams == null ? "-" : String(Math.round(i.grams)), unit: "g" }),
        /* @__PURE__ */ u(Ki, { value: i.seconds == null ? "-" : Lv(i.seconds), unit: "hr" }),
        /* @__PURE__ */ u(Ki, { value: i.heightMm == null ? "-" : String(Math.round(i.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      l > 0 && !s ? /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: o > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(_, { name: o > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
          l,
          " ",
          o > 0 ? l === 1 ? "fail" : "fails" : l === 1 ? "warn" : "warns"
        ] })
      ] }) : null,
      s,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: a })
    ] })
  ] });
}
const Fv = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Iv = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function iw({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Fv[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: V("shrink-0", Iv[n]), children: /* @__PURE__ */ u(_, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: V("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(_, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const ll = ee.out;
function xd(e, t = 900) {
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = L(e), o = L(null);
  return j(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), j(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function rw({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = xd(e, i), l = re(), c = t ? t(e) : String(e), [d, f] = I(c);
  j(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : W.settle, ease: ll }, p = { duration: l ? 0 : W.tick * 2, ease: ll };
  return /* @__PURE__ */ y(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: V(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          U.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: V(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          U.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(ge, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          U.svg,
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
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const Ov = ee.out;
function sw({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = re(), o = e.length, { direction: s, flashing: a } = xd(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: V(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ y(q, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        U.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : W.settle, ease: Ov, delay: r ? 0 : p * 0.06 },
          children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              "aria-pressed": n === p,
              onMouseEnter: () => i?.(p),
              onClick: () => i?.(n === p ? null : p),
              className: V(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === p && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: V("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(_, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
                /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-col gap-1", children: [
                  /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: h.label || h.rule }),
                  /* @__PURE__ */ u("span", { className: "text-chat text-ink-soft", children: h.message })
                ] })
              ]
            }
          )
        },
        `${h.rule}:${h.message}`
      )
    )) })
  ] });
}
function ow({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: V(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: V("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(_, { name: "eye" }) }),
        /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ u("span", { className: "flex-1" }),
            /* @__PURE__ */ u("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
          ] }),
          /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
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
const Bv = ee.out;
function aw({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = re();
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ y(
    U.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : W.settle, ease: Bv },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(_, { name: "warning" }) }),
        /* @__PURE__ */ y("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "mono-label text-fail", children: [
            an(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            an(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function lw({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const $v = ee.out;
function cw({ open: e, expected: t }) {
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(jv, { expected: t ?? null }, "building") : null });
}
function jv({ expected: e }) {
  const t = re(), [n] = I(() => performance.now()), [i, r] = I(0), [o, s] = I(!1);
  return j(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ y(
    U.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: W.settle, ease: $v },
      className: "panel chrome pointer-events-none absolute top-4 left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-2.5 overflow-hidden rounded-full pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ u("span", { className: "mono-label whitespace-nowrap text-ink", children: "Rebuilding" }),
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: bn(i) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${o ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: t ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const zv = ee.out;
function uw({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = re() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    U.div,
    {
      ...s,
      transition: { duration: o ? 0 : W.settle, ease: zv },
      className: V("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(ve, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ve, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const _v = ee.out, cl = [100, 93, 97, 88, 95, 91];
function Uv(e, t) {
  return t > 1 && e === t - 1 ? 62 : cl[(e * 7 + 3) % cl.length];
}
function Wv({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = I(!1), o = L(0);
  return j(() => {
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
function dw({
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
  const { showSkeleton: c } = Wv({ loading: e, delay: o, minVisible: s }), d = re(), f = L(null), h = L(null), [p, m] = I(!1), g = r ?? n * i, x = { duration: d ? 0 : W.settle, ease: _v };
  return j(() => {
    const v = f.current;
    if (!v || typeof ResizeObserver > "u") return;
    const w = () => m(v.scrollHeight - v.clientHeight > 1);
    w();
    const b = new ResizeObserver(w);
    return b.observe(v), h.current && b.observe(h.current), () => b.disconnect();
  }, []), /* @__PURE__ */ y(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: g },
      className: V("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          U.div,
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
        /* @__PURE__ */ u(ge, { initial: !1, children: c ? /* @__PURE__ */ u(
          U.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (v, w) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Uv(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const ul = ee.out, dl = 0.35, Hv = 2200;
function fw({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = re(), l = Me(), [c, d] = I(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const b = performance.now();
    let A = requestAnimationFrame(function E() {
      const N = dl * (1 - Math.exp(-(performance.now() - b) / Hv));
      d((T) => Math.max(T, N)), dl - N > 2e-3 && (A = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(A);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), x = !f && m >= 1, v = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : W.settle, ease: ul };
  return /* @__PURE__ */ y("div", { className: V("w-full", s), children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ y("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          U.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: w,
            children: r
          }
        ),
        /* @__PURE__ */ y(
          U.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: w,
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
        ...v,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (b, A) => /* @__PURE__ */ u(
          U.span,
          {
            "data-lit": A < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: A < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : W.tick, ease: ul }
          },
          A
        )) }) : /* @__PURE__ */ u(
          U.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: w
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: x ? o : f ? r : "" })
  ] });
}
const Yi = ee.out, fl = { duration: 0 }, hl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Gv({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = I(t), s = e ?? r, a = L(n);
  a.current = n;
  const l = L(i);
  l.current = i;
  const c = Z((m) => {
    o(m), a.current?.(m);
  }, []), d = Z(() => c("folded"), [c]), f = Z(() => c("open"), [c]), h = Z(() => c(s === "open" ? "folded" : "open"), [c, s]), p = Z(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: d,
    expand: f,
    toggle: h,
    dismiss: p
  };
}
function hw({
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
  dismissLabel: d = "Dismiss notice",
  className: f
}) {
  const h = re() === !0, p = Me(), m = `${p}-body`, g = `${p}-title`, { state: x, open: v, dismissed: w, toggle: b, fold: A, dismiss: E } = Gv({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), N = !!(t || n || i), T = { duration: h ? 0 : W.settle, ease: Yi };
  return /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u(
      U.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: T,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: V("rounded-[12px] border", hl[r].surface, f),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex shrink-0", hl[r].mark), children: /* @__PURE__ */ u(_, { name: r === "neutral" ? "box" : "warning" }) }),
                N ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: b,
                    onKeyDown: (C) => {
                      C.key !== "Escape" || !v || (C.stopPropagation(), A());
                    },
                    "aria-expanded": v,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        U.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: v ? 180 : 0 },
                          transition: h ? fl : { duration: W.tick, ease: Yi },
                          children: /* @__PURE__ */ u(_, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Os, { icon: "xmark", label: d, onClick: E }) : null
              ] }),
              N ? /* @__PURE__ */ u(
                U.div,
                {
                  id: m,
                  inert: !v,
                  initial: !1,
                  animate: { height: v ? "auto" : 0, opacity: v ? 1 : 0 },
                  transition: h ? fl : { height: T, opacity: { duration: W.tick, ease: Yi, delay: v ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ y("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: x === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const qv = ee.out, Lr = { duration: 0 }, Kv = { duration: W.coast, ease: "linear", repeat: 1 / 0 };
function pw({ linger: e = 2e3 } = {}) {
  const [t, n] = I(null), i = L(0), r = L(null), o = Z(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = Z(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = Z((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = Z(() => {
    o(), n(null);
  }, [o]), c = Z(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = Z(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return j(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function mw({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = re() === !0, [o, s] = I(""), a = L(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: V("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(ge, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ y(
      U.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: Lr } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? Lr : { duration: W.settle, ease: qv },
        style: { transformOrigin: "50% 0%" },
        className: V(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(Yv, { tone: l, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: V(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(Os, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function Yv({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(_, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(_, { name: "warning" }) }) : /* @__PURE__ */ u(
    U.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Lr : Kv,
      children: /* @__PURE__ */ u(_, { name: "loader" })
    }
  );
}
const Xv = ee.out, pl = { duration: 0 }, Qv = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function gw({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = Qv,
  className: r
}) {
  const o = re() === !0, [s, a] = I(0);
  j(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ y(
    "div",
    {
      className: V(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(ge, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          U.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: pl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? pl : { duration: W.settle, ease: Xv },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(_, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const bd = ee.out, Nt = { duration: 0 };
function Zv({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Jv({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    U.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : W.settle, ease: bd }
    }
  ) });
}
function e2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function t2({ reduced: e }) {
  return /* @__PURE__ */ y(
    U.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Nt : { duration: W.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const n2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function yw({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = Zv({ steps: e, current: t, failed: n }), l = re() === !0, [c, d] = I("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : W.settle, ease: bd };
  return /* @__PURE__ */ y("div", { className: V("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ge, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Nt },
              transition: f,
              children: /* @__PURE__ */ u(Jv, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Nt },
              transition: f,
              children: /* @__PURE__ */ u(e2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Nt },
              transition: f,
              children: /* @__PURE__ */ u(t2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Nt },
              transition: Nt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: V("mono-id min-w-0 flex-1 truncate transition-colors", n2[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: V(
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
const i2 = ee.out, vd = /-?\d*\.?\d+/g, r2 = "12", s2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function o2(e) {
  const t = e.match(vd);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function a2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(vd, r2);
    return { key: o, d: l, visible: !o2(l) };
  });
}
function xw({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = s2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = de(() => a2(s, a), [s, a]), d = re() ? { duration: 0 } : { duration: W.settle, ease: i2 };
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
      children: l.map((f) => /* @__PURE__ */ u(
        U.path,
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
const wd = ee.out;
function l2({ value: e }) {
  const t = re() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    U.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : W.tick, ease: wd },
      children: e
    },
    e
  ) }) });
}
function bw({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), o = L(!1), s = e.length;
  j(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, ot("scan"));
  }, [s]);
  const a = Es(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: V("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(l2, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ y("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(U.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      U.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: W.settle, ease: wd },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ve, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const c2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function u2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function ml(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(c2);
  if (!n) return t;
  for (const i of u2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function d2(e, t) {
  const n = ml(e), i = ml(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function f2(e, t) {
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
function h2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const gl = 12;
function vw({ input: e, className: t }) {
  const [n, i] = I(null), [r, o] = I(!1), s = Es(n !== null), a = h2(e), l = a?.before !== void 0 ? d2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = f2(a.before ?? "", a.after), f = r ? d : d.slice(0, gl);
  return /* @__PURE__ */ y("div", { className: V("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: V(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(U.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ y(
        "span",
        {
          className: V(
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
      !r && d.length > gl ? /* @__PURE__ */ u(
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
const kd = ee.out;
function ww({ active: e, label: t = "Drop the photo here" }) {
  const n = re() === !0;
  return /* @__PURE__ */ u(ge, { initial: !1, children: e ? /* @__PURE__ */ u(
    U.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : W.tick, ease: kd },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function kw({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = I(0), s = re() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: V("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ge, { initial: !1, children: /* @__PURE__ */ u(
    U.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : W.settle, ease: kd },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  Ex as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  z2 as AddPrinterDialog,
  bw as ApprovalCard,
  R2 as AssistantMarkdown,
  Nv as BlurUpImage,
  D2 as BuildCard,
  aw as BuildFailedBanner,
  ve as Button,
  tw as ChatPanel,
  hw as CollapsibleBanner,
  Hb as ConfirmDialog,
  kw as CyclingPlaceholder,
  jb as DetentMarks,
  ww as DropHint,
  vw as EditChips,
  G2 as EmptyProject,
  H2 as EmptyShelf,
  $2 as ExportMenu,
  sw as FindingsList,
  fd as Floating,
  Q2 as FloatingHeader,
  Y2 as HardwareList,
  Rv as HeaderCell,
  Z2 as HeaderDivider,
  ew as HeaderIcons,
  J2 as HeaderStack,
  Ub as HoldToConfirm,
  _ as Icon,
  Os as IconButton,
  xw as IconMorph,
  yd as IsoBox,
  mw as LiveActivity,
  Bb as LoadingButton,
  _2 as Lockup,
  V2 as MeasurementCard,
  _s as Menu,
  gw as NewItemsPill,
  Us as PanelStrip,
  nw as ParamRail,
  iv as ParamSlider,
  B2 as ParamsPanel,
  U2 as PartCard,
  j2 as PrinterMenu,
  fw as ProgressBar,
  W2 as ProjectCard,
  iw as RailDisclosure,
  Ia as SegmentedControl,
  ow as SharpEdges,
  I2 as SizeCard,
  dw as SkeletonSwap,
  L2 as SpecCard,
  q2 as Stage,
  cw as StageBuilding,
  Mv as StageColumn,
  K2 as StageEmpty,
  lw as StageNotice,
  yw as TaskSteps,
  vu as ToolStepCard,
  J0 as ToolStepGroup,
  uw as UpdateCard,
  rw as ValueFlash,
  O2 as ViewerIsland,
  oi as adjustable,
  F2 as askedSizes,
  dv as bedLine,
  md as brand,
  f2 as changedLines,
  Fx as changedSize,
  gu as clock,
  ot as cue,
  Zb as currentVariant,
  dd as decimals,
  d2 as diffDefaults,
  Qb as dirtyValues,
  W as duration,
  ee as ease,
  bn as elapsedLabel,
  H0 as formatBbox,
  E2 as initials,
  wl as isDark,
  ml as keywordDefaults,
  k2 as readSoundPrefs,
  uf as readThemeChoice,
  yu as relativeTime,
  an as rev,
  T2 as setSoundEnabled,
  S2 as setSoundVolume,
  A2 as setThemeChoice,
  Yb as sliderRange,
  h2 as sourceEdit,
  M2 as stackLabel,
  N2 as startTheme,
  Ot as tidy,
  X2 as totalHardware,
  Ib as useAsyncAction,
  Es as useAutoHeight,
  Av as useBlurUpImage,
  Gv as useCollapsibleBanner,
  od as useContextMenu,
  C2 as useCopyToClipboard,
  _b as useHoldToConfirm,
  kl as useIsDark,
  pw as useLiveActivity,
  Wv as useSkeletonSwap,
  $b as useSliderDetents,
  Zv as useTaskSteps,
  xd as useValueFlash,
  $e as words
};
