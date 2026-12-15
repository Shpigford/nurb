import * as xi from "react";
import { useSyncExternalStore as Kd, useState as V, useRef as I, useEffect as U, useCallback as se, createContext as Kt, useLayoutEffect as qt, useId as Re, useContext as xe, useInsertionEffect as Xr, useMemo as me, Children as qd, isValidElement as Yd, Fragment as Qr, createElement as Xd, forwardRef as Zr, Component as Qd } from "react";
import { jsx as u, jsxs as g, Fragment as Y } from "react/jsx-runtime";
import O from "clsx";
import Zd from "react-markdown";
import { DirectionalLight as Jd, HemisphereLight as ef, Mesh as qe, PlaneGeometry as tf, MeshStandardMaterial as Jr, ReplaceStencilOp as Di, NotEqualStencilFunc as nf, DoubleSide as es, Group as Ut, LineSegments as kt, EdgesGeometry as cr, LineBasicMaterial as He, MeshBasicMaterial as lt, GreaterDepth as rf, BufferGeometry as wn, BufferAttribute as kn, SphereGeometry as ts, Box3 as Wt, Vector3 as re, Quaternion as co, Frustum as sf, Matrix4 as of, IncrementWrapStencilOp as Li, BackSide as af, AlwaysStencilFunc as lf, DecrementWrapStencilOp as Ri, FrontSide as cf, BoxGeometry as uf, Scene as df, Color as uo, PerspectiveCamera as ff, Plane as hf, WebGLRenderer as mf, Raycaster as pf, Vector2 as gf, Sphere as xf } from "three";
import { OrbitControls as yf } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as fo } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as Ol } from "react-dom";
const Bl = {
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
function bf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Bl, e);
}
const ns = 0.05, vf = 0.05, wf = 1e-3, kf = 4;
function Nf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ns);
}
function Tf(e, t, n, i) {
  const r = n.attack + n.decay + ns, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function Sf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Cf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ns));
}
function Af(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(wf) / Math.log(e.feedback)));
}
let Vi = null;
function Mf(e) {
  if (Vi)
    return Vi;
  const t = e.createGain();
  t.gain.value = kf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Vi = t, t;
}
function ho(e, t, n) {
  const i = e.currentTime, r = Mf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Sf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Nf(e, o, l, c) : Tf(e, o, l, c);
  }
  const a = (Cf(t) + Af(t.shimmer) + vf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Rn = null, ur = !0, dr = 1;
function $l(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Pf(e) {
  typeof e == "boolean" && (ur = e);
}
function Ef(e) {
  dr = $l(e, dr);
}
function Df() {
  if (Rn)
    return Rn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Rn = new e();
  } catch {
    return null;
  }
  return Rn;
}
function Lf(e = "chime", t) {
  if (!ur || !bf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = dr * $l(t?.volume, 1);
  if (n === 0)
    return;
  const i = Df();
  if (!i)
    return;
  const r = Bl[e];
  if (i.state === "running")
    ho(i, r, n);
  else
    try {
      i.resume().then(() => {
        ur && i.state === "running" && ho(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const jt = "nurb-sound-enabled", is = "nurb-sound-volume", mo = "nurb-completion-sound", rs = 0.6;
function gt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ni(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ss(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : rs;
}
function s2() {
  const e = gt(mo);
  e !== null && (e === "off" && gt(jt) === null && ni(jt, "off"), ni(mo, null));
  const t = gt(jt) !== "off", n = gt(is), i = n === null ? rs : ss(Number(n));
  return os(t, i), { enabled: t, volume: i };
}
function o2(e) {
  ni(jt, e ? null : "off"), os(e, Rf());
}
function a2(e) {
  const t = ss(e);
  ni(is, String(t)), os(gt(jt) !== "off", t);
}
function Rf() {
  const e = gt(is);
  return e === null ? rs : ss(Number(e));
}
function os(e, t) {
  try {
    Pf(e), Ef(t);
  } catch {
  }
}
function ct(e, t) {
  if (!(typeof window > "u") && gt(jt) !== "off")
    try {
      Lf(e, t);
    } catch {
    }
}
const fr = "nurb-theme", jl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Vf() {
  let e = null;
  try {
    e = localStorage.getItem(fr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function hr() {
  const e = Vf(), t = e === "dark" || e === "system" && !!jl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function l2(e) {
  try {
    e === "system" ? localStorage.removeItem(fr) : localStorage.setItem(fr, e);
  } catch {
  }
  hr();
}
function c2() {
  hr(), jl?.addEventListener("change", hr);
}
const zl = () => document.documentElement.dataset.theme === "dark", Ff = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, _l = () => Kd(Ff, zl, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, oe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function u2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = V("idle"), o = I(null);
  U(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = se(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = se(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!If(l)) throw new Error("clipboard unavailable");
        ct("success"), t?.(l), s("copied");
      } catch (c) {
        ct("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function If(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Of = {
  microphone: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(Y, { children: [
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
  loader: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(Y, { children: [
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
  user: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function H({ name: e, className: t, ...n }) {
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
      children: Of[e]
    }
  );
}
const as = Kt({});
function Nn(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const Bf = typeof window < "u", dn = Bf ? qt : U, Tn = /* @__PURE__ */ Kt(null);
function ls(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Nt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const je = (e, t, n) => n > t ? t : n < e ? e : n;
function mr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let St = () => {
}, Le = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (St = (e, t, n) => {
  !e && typeof console < "u" && console.warn(mr(t, n));
}, Le = (e, t, n) => {
  if (!e)
    throw new Error(mr(t, n));
});
const et = {}, cs = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), us = (e) => typeof e == "object" && e !== null, ds = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Ul(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const $e = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Sn = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ht = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class ii {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ls(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Nt(this.subscriptions, t);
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
const Me = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ee = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Wl = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, po = /* @__PURE__ */ new Set();
function yi(e, t, n) {
  e || po.has(t) || (console.warn(mr(t, n)), po.add(t));
}
const $f = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Hl = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, jf = 1e-7, zf = 12;
function _f(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Hl(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > jf && ++a < zf);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Cn(e, t, n, i) {
  if (e === t && n === i)
    return $e;
  const r = (o) => _f(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Hl(r(o), t, i);
}
const Gl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, fs = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Kl = /* @__PURE__ */ Cn(0.33, 1.53, 0.69, 0.99), hs = /* @__PURE__ */ fs(Kl), ql = /* @__PURE__ */ Gl(hs), Yl = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * hs(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ms = (e) => 1 - Math.sin(Math.acos(e)), Xl = /* @__PURE__ */ fs(ms), Ql = /* @__PURE__ */ Gl(ms), Uf = /* @__PURE__ */ Cn(0.42, 0, 1, 1), Wf = /* @__PURE__ */ Cn(0, 0, 0.58, 1), Zl = /* @__PURE__ */ Cn(0.42, 0, 0.58, 1), Jl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function ec(e, t) {
  return /* @__PURE__ */ Jl(e) ? e[$f(0, e.length, t)] : e;
}
const tc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", go = {
  linear: $e,
  easeIn: Uf,
  easeInOut: Zl,
  easeOut: Wf,
  circIn: ms,
  circInOut: Ql,
  circOut: Xl,
  backIn: hs,
  backInOut: ql,
  backOut: Kl,
  anticipate: Yl
}, Hf = (e) => typeof e == "string", xo = (e) => {
  if (/* @__PURE__ */ tc(e)) {
    Le(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Cn(t, n, i, r);
  } else if (Hf(e))
    return Le(go[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), go[e];
  return e;
}, Vn = [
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
function Gf(e) {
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
const Kf = 40;
function nc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Vn.reduce((b, N) => (b[N] = Gf(o), b), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const b = et.useManualTiming, N = b ? r.timestamp : performance.now();
    n = !1, b || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(N - r.timestamp, Kf), 1)), r.timestamp = N, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Vn.reduce((b, N) => {
    const D = s[N];
    return b[N] = (M, T = !1, C = !1) => (n || y(), D.schedule(M, T, C)), b;
  }, {}), cancel: (b) => {
    for (let N = 0; N < Vn.length; N++)
      s[Vn[N]].cancel(b);
  }, state: r, steps: s };
}
const { schedule: ee, cancel: tt, state: fe, steps: Fi } = /* @__PURE__ */ nc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : $e, !0);
let Kn;
function qf() {
  Kn = void 0;
}
const be = {
  now: () => (Kn === void 0 && be.set(fe.isProcessing || et.useManualTiming ? fe.timestamp : performance.now()), Kn),
  set: (e) => {
    Kn = e, queueMicrotask(qf);
  }
}, zt = (e) => Math.round(e * 1e5) / 1e5, ic = (e) => (t) => typeof t == "string" && t.startsWith(e), rc = /* @__PURE__ */ ic("--"), Yf = /* @__PURE__ */ ic("var(--"), ps = (e) => Yf(e) ? Xf.test(e.split("/*")[0].trim()) : !1, Xf = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function yo(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Yt = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, fn = {
  ...Yt,
  transform: (e) => je(0, 1, e)
}, Fn = {
  ...Yt,
  default: 1
}, gs = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Qf(e) {
  return e == null;
}
const Zf = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, xs = (e, t) => (n) => !!(typeof n == "string" && Zf.test(n) && n.startsWith(e) || t && !Qf(n) && Object.prototype.hasOwnProperty.call(n, t)), sc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(gs);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Jf = (e) => je(0, 255, e), Ii = {
  ...Yt,
  transform: (e) => Math.round(Jf(e))
}, xt = {
  test: /* @__PURE__ */ xs("rgb", "red"),
  parse: /* @__PURE__ */ sc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Ii.transform(e) + ", " + Ii.transform(t) + ", " + Ii.transform(n) + ", " + zt(fn.transform(i)) + ")"
};
function eh(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const pr = {
  test: /* @__PURE__ */ xs("#"),
  parse: eh,
  transform: xt.transform
}, An = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Qe = /* @__PURE__ */ An("deg"), Ge = /* @__PURE__ */ An("%"), z = /* @__PURE__ */ An("px"), th = /* @__PURE__ */ An("vh"), nh = /* @__PURE__ */ An("vw"), bo = {
  ...Ge,
  parse: (e) => Ge.parse(e) / 100,
  transform: (e) => Ge.transform(e * 100)
}, Ft = {
  test: /* @__PURE__ */ xs("hsl", "hue"),
  parse: /* @__PURE__ */ sc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ge.transform(zt(t)) + ", " + Ge.transform(zt(n)) + ", " + zt(fn.transform(i)) + ")"
}, he = {
  test: (e) => xt.test(e) || pr.test(e) || Ft.test(e),
  parse: (e) => xt.test(e) ? xt.parse(e) : Ft.test(e) ? Ft.parse(e) : pr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? xt.transform(e) : Ft.transform(e),
  getAnimatableNone: (e) => {
    const t = he.parse(e);
    return t.alpha = 0, he.transform(t);
  }
}, ih = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, oc = /* @__PURE__ */ new RegExp(gs.source), ac = /* @__PURE__ */ new RegExp(ih.source, "i");
function rh(e) {
  return isNaN(e) && typeof e == "string" && (oc.test(e) || ac.test(e));
}
const lc = "number", cc = "color", sh = "var", oh = "var(", vo = "${}", ah = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function lh(e) {
  const t = e.toString();
  return oc.test(t) || ac.test(t);
}
function hn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(ah, (l) => (he.test(l) ? (i.color.push(o), r.push(cc), n.push(he.parse(l))) : l.startsWith(oh) ? (i.var.push(o), r.push(sh), n.push(l)) : (i.number.push(o), r.push(lc), n.push(parseFloat(l))), ++o, vo)).split(vo);
  return { values: n, split: a, indexes: i, types: r };
}
function ch(e) {
  return hn(e).values;
}
function uc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === lc ? r += zt(i[o]) : s === cc ? r += he.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function uh(e) {
  return uc(hn(e));
}
const dh = (e) => typeof e == "number" ? 0 : he.test(e) ? he.getAnimatableNone(e) : e, fh = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : dh(e);
function hh(e) {
  const t = hn(e);
  return uc(t)(t.values.map((i, r) => fh(i, t.split[r])));
}
const De = {
  test: rh,
  parse: ch,
  createTransformer: uh,
  getAnimatableNone: hh
};
function Oi(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function mh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Oi(l, a, e + 1 / 3), o = Oi(l, a, e), s = Oi(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function ri(e, t) {
  return (n) => n > 0 ? t : e;
}
const ne = (e, t, n) => e + (t - e) * n, Bi = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, ph = [pr, xt, Ft], gh = (e) => ph.find((t) => t.test(e));
function wo(e) {
  const t = gh(e);
  if (!t)
    return St(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Ft && (n = mh(n)), n;
}
const ko = (e, t) => {
  const n = wo(e), i = wo(t);
  if (!n || !i)
    return ri(e, t);
  const r = { ...n };
  return (o) => (r.red = Bi(n.red, i.red, o), r.green = Bi(n.green, i.green, o), r.blue = Bi(n.blue, i.blue, o), r.alpha = ne(n.alpha, i.alpha, o), xt.transform(r));
}, gr = /* @__PURE__ */ new Set(["none", "hidden"]);
function xh(e, t) {
  return gr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function yh(e, t) {
  return (n) => ne(e, t, n);
}
function ys(e) {
  return typeof e == "number" ? yh : typeof e == "string" ? ps(e) ? ri : he.test(e) ? ko : wh : Array.isArray(e) ? dc : typeof e == "object" ? he.test(e) ? ko : bh : ri;
}
function dc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => ys(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function bh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ys(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function vh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const wh = (e, t) => {
  const n = De.createTransformer(t), i = hn(e), r = hn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? gr.has(e) && !r.values.length || gr.has(t) && !i.values.length ? xh(e, t) : Sn(dc(vh(i, r), r.values), n) : (St(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), ri(e, t));
}, No = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function kh(e, t) {
  const n = No.exec(e);
  if (!n)
    return;
  const i = No.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => zt(ne(o, s, a)) + r;
}
function bs(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return ne(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = kh(e, t);
    if (r)
      return r;
  }
  return ys(e)(e, t);
}
const Nh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ee.update(t, n),
    stop: () => tt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => fe.isProcessing ? fe.timestamp : be.now()
  };
}, fc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, vs = 2e4;
function ws(e, t = 50, n = vs, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function hc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ws(i), vs);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ee(r)
  };
}
const ae = {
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
function xr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Th = 12;
function Sh(e, t, n) {
  let i = n;
  for (let r = 1; r < Th; r++)
    i = i - e(i) / t(i);
  return i;
}
const $i = 1e-3;
function Ch({ duration: e = ae.duration, bounce: t = ae.bounce, velocity: n = ae.velocity, mass: i = ae.mass }) {
  let r, o;
  St(e <= /* @__PURE__ */ Me(ae.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = je(ae.minDamping, ae.maxDamping, s), e = je(ae.minDuration, ae.maxDuration, /* @__PURE__ */ Ee(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = xr(c, s), m = Math.exp(-f);
    return $i - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), x = xr(c * c, s);
    return (-r(c) + $i > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -$i + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = Sh(r, o, a);
  if (e = /* @__PURE__ */ Me(e), isNaN(l))
    return {
      stiffness: ae.stiffness,
      damping: ae.damping,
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
const mc = ["duration", "bounce"], pc = ["stiffness", "damping", "mass"];
function si(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Ah(e) {
  let t = {
    velocity: ae.velocity,
    stiffness: ae.stiffness,
    damping: ae.damping,
    mass: ae.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!si(e, pc) && si(e, mc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * je(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ae.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Ch({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ae.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function mn(e = ae.visualDuration, t = ae.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Ah({
    ...n,
    velocity: -/* @__PURE__ */ Ee(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Ee(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const T = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (T ? ae.restSpeed.granular : ae.restSpeed.default), x.restDelta = n.restDelta || (T ? ae.restDelta.granular : ae.restDelta.default);
  };
  y();
  let v, k, b;
  if (h < 1) {
    const T = xr(p, h), C = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    b = () => {
      C.A = (x.velocity + m * x.delta) / T, C.sinC = m * C.A + x.delta * T, C.cosC = m * x.delta - C.A * T;
    };
    const P = (w) => {
      w !== C.t && (C.t = w, C.env = Math.exp(-m * w), C.sin = Math.sin(T * w), C.cos = Math.cos(T * w));
    };
    v = (w) => (P(w), x.target - C.env * (C.A * C.sin + x.delta * C.cos)), k = (w) => (P(w), C.env * (C.sinC * C.sin + C.cosC * C.cos));
  } else if (h === 1) {
    v = (C) => x.target - Math.exp(-p * C) * (x.delta + (x.velocity + p * x.delta) * C);
    const T = { C: 0 };
    b = () => {
      T.C = x.velocity + p * x.delta;
    }, k = (C) => Math.exp(-p * C) * (p * T.C * C - x.velocity);
  } else {
    const T = p * Math.sqrt(h * h - 1);
    v = (P) => {
      const w = Math.exp(-m * P), _ = Math.min(T * P, 300);
      return x.target - w * ((x.velocity + m * x.delta) * Math.sinh(_) + T * x.delta * Math.cosh(_)) / T;
    };
    const C = { P: 0, sinh: 0, cosh: 0 };
    b = () => {
      C.P = (x.velocity + m * x.delta) / T, C.sinh = m * C.P - x.delta * T, C.cosh = m * x.delta - C.P * T;
    }, k = (P) => {
      const w = Math.exp(-m * P), _ = Math.min(T * P, 300);
      return w * (C.sinh * Math.sinh(_) + C.cosh * Math.cosh(_));
    };
  }
  b();
  const N = !si(n, pc) && si(n, mc), D = f && c || null, M = {
    calculatedDuration: D,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (T, C) => {
      x.target = T[T.length - 1], x.delta = x.target - T[0], x.velocity = N ? 0 : -/* @__PURE__ */ Ee(C), n.restSpeed && n.restDelta || y(), M.calculatedDuration = D, o.done = !1, b();
    },
    velocity: (T) => /* @__PURE__ */ Me(k(T)),
    next: (T) => {
      const C = v(T);
      if (f)
        o.done = T >= c;
      else {
        const P = /* @__PURE__ */ Me(k(T));
        o.done = Math.abs(P) <= x.restSpeed && Math.abs(x.target - C) <= x.restDelta;
      }
      return o.value = o.done ? x.target : C, o;
    },
    toString: () => {
      const T = Math.min(ws(M), vs), C = fc((P) => M.next(T * P).value, T, 30);
      return T + "ms " + C;
    },
    toTransition: () => {
    }
  };
  return M;
}
mn.applyToOptions = (e) => {
  const t = hc(e, 100, mn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Me(t.duration), e.type = "keyframes", e;
};
function yr({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (T) => T < a || T > l, m = (T) => a === void 0 ? l : l === void 0 || Math.abs(a - T) < Math.abs(l - T) ? a : l;
  let x = n * t;
  const y = f + x, v = s === void 0 ? y : s(y);
  v !== y && (x = v - f);
  const k = (T) => -x * Math.exp(-T / i), b = (T) => {
    const C = k(T);
    h.done = Math.abs(C) <= c, h.value = h.done ? v : v + C;
  };
  let N, D;
  const M = (T) => {
    p(h.value) && (N = T, D = mn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -k(T) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return M(0), {
    calculatedDuration: null,
    next: (T) => {
      let C = !1;
      return !D && N === void 0 && (C = !0, b(T), M(T)), N !== void 0 && T >= N ? D.next(T - N) : (!C && b(T), h);
    }
  };
}
function Mh(e, t, n) {
  const i = [], r = n || et.mix || bs, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || $e : t;
      a = Sn(l, a);
    }
    i.push(a);
  }
  return i;
}
function gc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Le(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Mh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Ht(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(je(e[0], e[o - 1], d)) : c;
}
function xc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ht(0, t, i);
    e.push(ne(n, 1, r));
  }
}
function yc(e) {
  const t = [0];
  return xc(t, e.length - 1), t;
}
function Ph(e, t) {
  return e.map((n) => n * t);
}
function Eh(e, t) {
  return e.map(() => t || Zl).splice(0, e.length - 1);
}
function It({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Jl(i) ? i.map(xo) : xo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (et.mix || bs)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? je(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Ph(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : yc(t),
    e
  ), a = gc(s, t, {
    ease: Array.isArray(r) ? r : Eh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Dh = 5;
function Lh(e, t, n) {
  const i = Math.max(t - Dh, 0);
  return /* @__PURE__ */ Wl(n - e(i), t - i);
}
function Rh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Lh((i) => e.next(i).value, t, e.next(t).value);
}
const Vh = (e) => e !== null;
function bi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Vh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Fh = {
  decay: yr,
  inertia: yr,
  tween: It,
  keyframes: It,
  spring: mn
};
function bc(e) {
  typeof e.type == "string" && (e.type = Fh[e.type]);
}
function vc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: be.now(),
    frameTimestamp: fe.timestamp,
    frameIsProcessing: fe.isProcessing
  };
}
function wc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...vc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Ih(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...vc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ks {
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
const Oh = (e) => e / 100;
class oi extends ks {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== be.now() && this.tick(be.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), wc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    bc(t);
    const { type: n = It, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || It;
    process.env.NODE_ENV !== "production" && l !== It && Le(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== It && typeof a[0] != "number" && (this.mixKeyframes = Sn(Oh, bs(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = ws(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const v = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), k = this.playbackSpeed >= 0 ? v < 0 : v > r;
    this.currentTime = Math.max(v, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let b = this.currentTime, N = i;
    if (f) {
      const C = Math.min(this.currentTime, r) / a;
      let P = Math.floor(C), w = C % 1;
      !w && C >= 1 && (w = 1), w === 1 && P--, P = Math.min(P, f + 1), P % 2 && (h === "reverse" ? (w = 1 - w, p && (w -= p / a)) : h === "mirror" && (N = s)), b = je(0, 1, w) * a;
    }
    let D;
    k ? (this.delayState.value = d[0], D = this.delayState) : D = N.next(b), o && !k && (D.value = o(D.value));
    let { done: M } = D;
    !k && l !== null && (M = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const T = this.holdTime === null && (this.state === "finished" || this.state === "running" && M);
    return T && m !== yr && (D.value = bi(d, this.options, y, this.speed)), x && x(D.value), T && this.finish(), D;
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
    return /* @__PURE__ */ Ee(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ee(t);
  }
  get time() {
    return /* @__PURE__ */ Ee(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Me(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Rh(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(be.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ee(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Nh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(be.now()), this.holdTime = this.currentTime;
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
const Bh = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function $h(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(gs) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Bh.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const jh = /\b([a-z-]*)\(.*?\)/gu, br = {
  ...De,
  getAnimatableNone: (e) => {
    const t = e.match(jh);
    return t ? t.map($h).join(" ") : e;
  }
}, vr = {
  ...De,
  getAnimatableNone: (e) => {
    const t = De.parse(e);
    return De.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, To = {
  ...Yt,
  transform: Math.round
}, wr = {
  rotate: Qe,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Qe,
  rotateX: Qe,
  rotateY: Qe,
  rotateZ: Qe,
  scale: Fn,
  scaleX: Fn,
  scaleY: Fn,
  scaleZ: Fn,
  skew: Qe,
  skewX: Qe,
  skewY: Qe,
  distance: z,
  translateX: z,
  translateY: z,
  translateZ: z,
  x: z,
  y: z,
  z,
  perspective: z,
  transformPerspective: z,
  opacity: fn,
  originX: bo,
  originY: bo,
  originZ: z
}, Ke = {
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
  ...wr,
  zIndex: To,
  // SVG
  fillOpacity: fn,
  strokeOpacity: fn,
  numOctaves: To
}, zh = {
  ...Ke,
  // Color props
  color: he,
  backgroundColor: he,
  outlineColor: he,
  fill: he,
  stroke: he,
  // Border props
  borderColor: he,
  borderTopColor: he,
  borderRightColor: he,
  borderBottomColor: he,
  borderLeftColor: he,
  filter: br,
  WebkitFilter: br,
  mask: vr,
  WebkitMask: vr
}, kc = (e) => zh[e], _h = /* @__PURE__ */ new Set([br, vr]);
function Ns(e, t) {
  let n = kc(e);
  return _h.has(n) || (n = De), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Uh(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const yt = (e) => e * 180 / Math.PI, kr = (e) => {
  const t = yt(Math.atan2(e[1], e[0]));
  return Nr(t);
}, Wh = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: kr,
  rotateZ: kr,
  skewX: (e) => yt(Math.atan(e[1])),
  skewY: (e) => yt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Nr = (e) => (e = e % 360, e < 0 && (e += 360), e), So = kr, Co = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Ao = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Hh = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Co,
  scaleY: Ao,
  scale: (e) => (Co(e) + Ao(e)) / 2,
  rotateX: (e) => Nr(yt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Nr(yt(Math.atan2(-e[2], e[0]))),
  rotateZ: So,
  rotate: So,
  skewX: (e) => yt(Math.atan(e[4])),
  skewY: (e) => yt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Tr(e) {
  return e.includes("scale") ? 1 : 0;
}
function Sr(e, t) {
  if (!e || e === "none")
    return Tr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Hh, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Wh, r = a;
  }
  if (!r)
    return Tr(t);
  const o = i[t], s = r[1].split(",").map(Gh);
  return typeof o == "function" ? o(s) : s[o];
}
const Nc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Sr(n, t);
};
function Gh(e) {
  return parseFloat(e.trim());
}
const ut = [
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
], rt = /* @__PURE__ */ new Set([...ut, "pathRotation"]), Mo = (e) => e === Yt || e === z, Kh = /* @__PURE__ */ new Set(["x", "y", "z"]), qh = ut.filter((e) => !Kh.has(e));
function Yh(e) {
  const t = [];
  return qh.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Xh = /* @__PURE__ */ new Set(["bottom", "right"]);
function Po(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const bt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Po(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Po(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Sr(e, "x"),
  y: ({ transform: e }) => Sr(e, "y")
};
bt.translateX = bt.x;
bt.translateY = bt.y;
const vt = /* @__PURE__ */ new Set();
let Cr = !1, Ar = !1, Mr = !1;
function Tc() {
  if (Ar) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    vt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Xh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Yh(r);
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
  Ar = !1, Cr = !1, vt.forEach((e) => e.complete(Mr)), vt.clear();
}
function Sc() {
  vt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ar = !0);
  });
}
function Qh() {
  Mr = !0, Sc(), Tc(), Mr = !1;
}
function Zh(e, t, n) {
  if (typeof e == "string") {
    if (cs(e) || ds(e))
      return parseFloat(e);
    if (!De.test(e) && De.test(n))
      return Ns(t, n);
  }
  return e ?? void 0;
}
class Ts {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (vt.add(this), Cr || (Cr = !0, ee.read(Sc), ee.resolveKeyframes(Tc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Zh(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Uh(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), vt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (vt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Ss = (e) => e.startsWith("--");
function Cc(e, t, n) {
  Ss(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Jh = {};
function Ac(e, t) {
  const n = /* @__PURE__ */ Ul(e);
  return () => Jh[t] ?? n();
}
const em = /* @__PURE__ */ Ac(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Mc = /* @__PURE__ */ Ac(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), rn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Eo = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ rn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ rn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ rn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ rn([0.33, 1.53, 0.69, 0.99])
};
function Pc(e, t) {
  if (e)
    return typeof e == "function" ? Mc() ? fc(e, t) : "ease-out" : /* @__PURE__ */ tc(e) ? rn(e) : Array.isArray(e) ? e.map((n) => Pc(n, t) || Eo.easeOut) : Eo[e];
}
function tm(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Pc(a, r);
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
function Cs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function nm({ type: e, ...t }) {
  return Cs(e) && Mc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Ec extends ks {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Le(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = nm(t);
    this.animation = tm(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = bi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Cc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, wc(this, t, c);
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
    return /* @__PURE__ */ Ee(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ee(t);
  }
  get time() {
    return /* @__PURE__ */ Ee(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Me(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && em() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), $e) : r(this);
  }
}
const Dc = {
  anticipate: Yl,
  backInOut: ql,
  circInOut: Ql
};
function im(e) {
  return e in Dc;
}
function rm(e) {
  typeof e.ease == "string" && im(e.ease) && (e.ease = Dc[e.ease]);
}
const ji = 10;
class sm extends Ec {
  constructor(t) {
    rm(t), bc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new oi({
      ...s,
      autoplay: !1
    }), l = Math.max(ji, be.now() - this.startTime), c = je(0, ji, l - ji), d = a.sample(l).value, { name: f } = this.options;
    o && f && Cc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const Do = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(De.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function om(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function am(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Do(r, t), a = Do(o, t);
  return !s || !a ? (s !== a && St(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : om(e) || (n === "spring" || Cs(n)) && i;
}
function Pr(e) {
  e.duration = 0, e.type = "keyframes";
}
const Er = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), lm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function cm(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && lm.test(e[t]))
      return !0;
  return !1;
}
const Lo = /* @__PURE__ */ new Set([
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
]), um = /* @__PURE__ */ Ul(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function dm(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Er.has(n) || Lo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return um() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Er.has(n) || Lo.has(n) && cm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const fm = 40;
class hm extends ks {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = be.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Ts;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = be.now();
    let f = !0;
    am(t, o, s, a) || (f = !1, (et.instantAnimations || !l) && d?.(bi(t, i, n)), t[0] = t[t.length - 1], Pr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > fm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && dm(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new sm(i);
      } catch {
        x = new oi(i);
      }
    } else
      x = new oi(i);
    this.pendingTimeline && (this.stopTimeline = x.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = x;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), Qh()), this._animation;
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
class mm {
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
    return Ro(this.animations, "duration");
  }
  get iterationDuration() {
    return Ro(this.animations, "iterationDuration");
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
function Ro(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class pm extends mm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Lc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Vo = 30, gm = (e) => !isNaN(parseFloat(e)), on = {
  current: void 0
};
class an {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = be.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = be.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = gm(this.current));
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
    return process.env.NODE_ENV !== "production" && yi(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new ii())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new ii(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ee.read(() => {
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
    return on.current && on.current.push(this), this.current;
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
    const t = be.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Vo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Vo);
    return /* @__PURE__ */ Wl(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function nt(e, t) {
  return new an(e, t);
}
function Rc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function As(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Rc(n, e) : n;
}
const xm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, ym = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), bm = {
  type: "keyframes",
  duration: 0.8
}, vm = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, wm = (e, { keyframes: t }) => t.length > 2 ? bm : rt.has(e) ? e.startsWith("scale") ? ym(t[1]) : xm : vm, km = /* @__PURE__ */ new Set([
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
function Nm(e) {
  for (const t in e)
    if (!km.has(t))
      return !0;
  return !1;
}
const vi = (e, t, n, i = {}, r, o) => (s) => {
  const a = As(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Me(l);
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
  Nm(a) || Object.assign(d, wm(e, d)), d.duration && (d.duration = /* @__PURE__ */ Me(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Me(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Pr(d), d.delay === 0 && (f = !0)), (et.instantAnimations || et.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Pr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = bi(d.keyframes, a);
    if (h !== void 0) {
      ee.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new oi(d) : new hm(d);
}, Tm = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Sm(e) {
  const t = Tm.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Cm = 4;
function Vc(e, t, n = 1) {
  Le(n <= Cm, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Sm(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return cs(s) ? parseFloat(s) : s;
  }
  return ps(r) ? Vc(r, t, n + 1) : r;
}
function Fo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ms(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Fo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Fo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function wt(e, t, n) {
  const i = e.getProps();
  return Ms(i, t, n !== void 0 ? n : i.custom, e);
}
const Ps = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ut
]), Dr = (e) => Array.isArray(e);
function Am(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, nt(n));
}
function Mm(e) {
  return Dr(e) ? e[e.length - 1] || 0 : e;
}
function Pm(e, t) {
  const n = wt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Mm(o[s]);
    Am(e, s, a);
  }
}
const pe = (e) => !!(e && e.getVelocity);
function Em(e) {
  return !!(pe(e) && e.add);
}
function Lr(e, t) {
  const n = e.getValue("willChange");
  if (Em(n))
    return n.add(t);
  if (!n && et.WillChange) {
    const i = new et.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Mn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Dm = "framerAppearId", Fc = "data-" + Mn(Dm);
function Ic(e) {
  return e.props[Fc];
}
const Lm = typeof window < "u";
function Rm({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Oc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Rc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), y = a[m];
    if (y === void 0 || h && Rm(h, m))
      continue;
    const v = {
      delay: n,
      ...As(o || {}, m)
    };
    d && (v.skipAnimations = !0);
    const k = x.get();
    if (k !== void 0 && !x.isAnimating() && !Array.isArray(y) && y === k && !v.velocity) {
      ee.update(() => x.set(y));
      continue;
    }
    let b = !1;
    if (Lm && window.MotionHandoffAnimation) {
      const M = Ic(e);
      if (M) {
        const T = window.MotionHandoffAnimation(M, m, ee);
        T !== null && (v.startTime = T, b = !0);
      }
    }
    Lr(e, m);
    const N = c ?? e.shouldReduceMotion;
    x.start(vi(m, x, y, N && Ps.has(m) ? { type: !1 } : v, e, b));
    const D = x.animation;
    D && f.push(D);
  }
  if (s) {
    const m = () => ee.update(() => {
      s && Pm(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function Rr(e, t, n = {}) {
  const i = wt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Oc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Vm(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Vm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Rr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Lc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Fm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Rr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Rr(e, t, n);
  else {
    const r = typeof t == "function" ? wt(e, t, n.custom) : t;
    i = Promise.all(Oc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Im = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Om = (e) => (t) => t.test(e), Bm = [Yt, z, Ge, Qe, nh, th, Im], Io = (e) => Bm.find(Om(e));
function $m(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ds(e) : !0;
}
const jm = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function zm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !jm.has(o) && lh(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Ns(n, r));
}
class Bc extends Ts {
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
      if (typeof f == "string" && (f = f.trim(), ps(f))) {
        const h = Vc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Ps.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Io(r), a = Io(o), l = yo(r), c = yo(o);
    if (l !== c && bt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Mo(s) && Mo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else bt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || $m(t[r])) && i.push(r);
    i.length && zm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return bt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Es = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ds = [];
function _m(e) {
  Le(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), $c(e), Ds.unshift(e);
}
function $c(e) {
  Nt(Ds, e);
}
function Um(e) {
  return Ds.find((t) => t.test(e));
}
function jc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ee.update(() => d.set(c));
      continue;
    }
    d.start(vi(l, d, c, s && Ps.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ee.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function zc(e, t, n, i, r) {
  return jc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Wm(l) ?? e.read(t, o, l), Le(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = nt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Wm(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function _t(e) {
  return us(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Xt(e) {
  return us(e) && "ownerSVGElement" in e;
}
const it = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Ls(e, t, n) {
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
class Hm {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = ee.render) {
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
function Rs(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Hm(t);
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
const Gm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Oo = {};
function Km(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Oo[s] || (Oo[s] = (Gm[s] || s) + "(")) + it(a, wr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + it(r, wr.pathRotation) + ")"), t || "none";
}
const qm = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), zi = (e, t) => it(e.get(t)?.get(), Ke[t]), Vs = (e, t, n, i) => {
  let r, o;
  if (rt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => ut.indexOf(a) - ut.indexOf(l)));
    }
    t.get("transform") || (!_t(e) && !t.get("transformBox") && Vs(e, t, "transformBox", new an("fill-box")), t.set("transform", new an("none"), () => {
      e.style.transform = Km(t);
    })), o = t.get("transform");
  } else qm.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new an(""), () => {
    const s = zi(t, "originX") ?? "50%", a = zi(t, "originY") ?? "50%", l = zi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Ss(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = it(i.get(), Ke[n]);
  };
  return t.set(n, i, r, o);
}, Ym = (e) => _t(e) || Xt(e), _c = (e, t) => {
  if (rt.has(t))
    return Nc(e, t);
  const n = getComputedStyle(e), i = Ss(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Xm = /* @__PURE__ */ Rs(Vs, {
  test: Ym,
  read: _c
}), Qm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Zm = ut.length;
function Jm(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Zm; s++) {
    const a = ut[s], l = e[a];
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
      const d = it(l, Ke[a]);
      if (!c) {
        r = !1;
        const f = Qm[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${it(o, Ke.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Fs(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (rt.has(l)) {
      s = !0;
      continue;
    } else if (rc(l)) {
      r[l] = c;
      continue;
    } else {
      const d = it(c, Ke[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Jm(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const ep = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, tp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function np(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? ep : tp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Is = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Uc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Fs(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Is)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && np(f, r, o, s, !1);
}
function ip(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Bo = (e, t, n, i, r = n) => {
  const o = ip(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Mn(r));
  const s = Ke[n] || Ke[r], a = o ? () => {
    e[r] = it(i.get(), Ke[n]);
  } : () => {
    const l = it(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function rp(e, t, n, i) {
  return ee.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new an("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const sp = (e, t, n, i) => n.startsWith("path") ? rp(e, t, n, i) : n.startsWith("attr") ? Bo(e, t, n, i, Wc(n)) : (n in e.style ? Vs : Bo)(e, t, n, i), op = (e, t) => rt.has(t) ? Ke[t]?.default || 0 : Is.includes(t) ? _c(e, t) : (t = Wc(t), e.getAttribute(Mn(t)) ?? e.getAttribute(t) ?? void 0), ap = /* @__PURE__ */ Rs(sp, {
  test: Xt,
  read: op
});
function Wc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Hc({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function lp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function cp(e, t) {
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
function _i(e) {
  return e === void 0 || e === 1;
}
function Vr({ scale: e, scaleX: t, scaleY: n }) {
  return !_i(e) || !_i(t) || !_i(n);
}
function pt(e) {
  return Vr(e) || Gc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Gc(e) {
  return $o(e.x) || $o(e.y);
}
function $o(e) {
  return e && e !== "0%";
}
function ai(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function jo(e, t, n, i, r) {
  return r !== void 0 && (e = ai(e, r, i)), ai(e, n, i) + t;
}
function Fr(e, t = 0, n = 1, i, r) {
  e.min = jo(e.min, t, n, i, r), e.max = jo(e.max, t, n, i, r);
}
function Kc(e, { x: t, y: n }) {
  Fr(e.x, t.translate, t.scale, t.originPoint), Fr(e.y, n.translate, n.scale, n.originPoint);
}
const zo = 0.999999999999, _o = 1.0000000000001;
function up(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (We(e.x, -o.scroll.offset.x), We(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, Kc(e, s)), i && pt(o.latestValues) && qn(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < _o && t.x > zo && (t.x = 1), t.y < _o && t.y > zo && (t.y = 1);
}
function We(e, t) {
  e.min += t, e.max += t;
}
function Uo(e, t, n, i, r = 0.5) {
  const o = ne(e.min, e.max, r);
  Fr(e, t, n, o, i);
}
function Wo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function qn(e, t, n) {
  const i = n ?? e;
  Uo(e.x, Wo(t.x, i.x), t.scaleX, t.scale, t.originX), Uo(e.y, Wo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Os(e, t) {
  return Hc(cp(e.getBoundingClientRect(), t));
}
function dp(e, t, n) {
  const i = Os(e, n), { scroll: r } = t;
  return r && (We(i.x, r.offset.x), We(i.y, r.offset.y)), i;
}
const fp = {}, hp = (e) => Xt(e) ? ap : Xm;
class mp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Bc;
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
    return Os(this.current);
  }
  getProps() {
    return fp;
  }
}
function pp(e, t, n, i) {
  if (i)
    return jc((o) => i.getValue(o, null), t, n, i);
  const r = hp(e);
  return zc(r, e, t, n, new mp(r, e));
}
const gp = /* @__PURE__ */ Rs((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => us(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Bs } = /* @__PURE__ */ nc(queueMicrotask, !1), Oe = {
  x: !1,
  y: !1
};
function qc() {
  return Oe.x || Oe.y;
}
function xp(e) {
  return e === "x" || e === "y" ? Oe[e] ? null : (Oe[e] = !0, () => {
    Oe[e] = !1;
  }) : Oe.x || Oe.y ? null : (Oe.x = Oe.y = !0, () => {
    Oe.x = Oe.y = !1;
  });
}
function Yc(e, t) {
  const n = Ls(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function yp(e) {
  return !(e.pointerType === "touch" || qc());
}
function bp(e, t, n = {}) {
  const [i, r, o] = Yc(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (y) => {
      c && (c(y), c = void 0), d();
    }, h = (y) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(y));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(y);
      }
    }, x = (y) => {
      if (!yp(y))
        return;
      l = !1;
      const v = t(s, y);
      typeof v == "function" && (c = v, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const Xc = (e, t) => t ? e === t ? !0 : Xc(e, t.parentElement) : !1, $s = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, vp = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function wp(e) {
  return vp.has(e.tagName) || e.isContentEditable === !0;
}
const kp = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Np(e) {
  return kp.has(e.tagName) || e.isContentEditable === !0;
}
const Yn = /* @__PURE__ */ new WeakSet();
function Ho(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Ui(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Tp = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Ho(() => {
    if (Yn.has(n))
      return;
    Ui(n, "down");
    const r = Ho(() => {
      Ui(n, "up");
    }), o = () => Ui(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Go(e) {
  return $s(e) && !qc();
}
const Ko = /* @__PURE__ */ new WeakSet();
function Sp(e, t, n = {}) {
  const [i, r, o] = Yc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Go(a) || Ko.has(a))
      return;
    Yn.add(l), n.stopPropagation && Ko.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), Yn.has(l) && Yn.delete(l), Go(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || Xc(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), _t(a) && (a.addEventListener("focus", (c) => Tp(c, r)), !wp(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Xn = /* @__PURE__ */ new WeakMap();
let Qn;
const Qc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Xt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Cp = /* @__PURE__ */ Qc("inline", "width", "offsetWidth"), Ap = /* @__PURE__ */ Qc("block", "height", "offsetHeight");
function Mp({ target: e, borderBoxSize: t }) {
  Xn.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Cp(e, t);
      },
      get height() {
        return Ap(e, t);
      }
    });
  });
}
function Pp(e) {
  e.forEach(Mp);
}
function Ep() {
  typeof ResizeObserver > "u" || (Qn = new ResizeObserver(Pp));
}
function Dp(e, t) {
  Qn || Ep();
  const n = Ls(e);
  return n.forEach((i) => {
    let r = Xn.get(i);
    r || (r = /* @__PURE__ */ new Set(), Xn.set(i, r)), r.add(t), Qn?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Xn.get(i);
      r?.delete(t), r?.size || Qn?.unobserve(i);
    });
  };
}
const Zn = /* @__PURE__ */ new Set();
let Ot;
function Lp() {
  Ot = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Zn.forEach((t) => t(e));
  }, window.addEventListener("resize", Ot);
}
function Rp(e) {
  return Zn.add(e), Ot || Lp(), () => {
    Zn.delete(e), !Zn.size && typeof Ot == "function" && (window.removeEventListener("resize", Ot), Ot = void 0);
  };
}
function qo(e, t) {
  return typeof e == "function" ? Rp(e) : Dp(e, t);
}
function Vp(e) {
  return Xt(e) && e.tagName === "svg";
}
function Fp(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = gc(r, o, s);
  return t ? a(i) : a;
}
const Yo = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Bt = () => ({
  x: Yo(),
  y: Yo()
}), Xo = () => ({ min: 0, max: 0 }), de = () => ({
  x: Xo(),
  y: Xo()
}), Zc = /* @__PURE__ */ new WeakMap();
function wi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function pn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const js = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], li = ["initial", ...js];
function ki(e) {
  if (wi(e.animate))
    return !0;
  for (let t = 0; t < li.length; t++)
    if (pn(e[li[t]]))
      return !0;
  return !1;
}
function Jc(e) {
  return !!(ki(e) || e.variants);
}
function Ip(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (pe(r))
      e.addValue(i, r);
    else if (pe(o))
      e.addValue(i, nt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, nt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const ci = { current: null }, zs = { current: !1 }, Op = typeof window < "u";
function eu() {
  if (zs.current = !0, !!Op)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => ci.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      ci.current = !1;
}
const Qo = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let ui = {};
function tu(e) {
  ui = e;
}
function Bp() {
  return ui;
}
class $p {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Ts, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = be.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ee.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = ki(n), this.isVariantNode = Jc(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && pe(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Zc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (zs.current || eu(), this.shouldReduceMotion = ci.current), process.env.NODE_ENV !== "production" && yi(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), tt(this.notifyUpdate), tt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Er.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Ec({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Me(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = rt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && ee.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in ui) {
      const n = ui[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : de();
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
    for (let i = 0; i < Qo.length; i++) {
      const r = Qo[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Ip(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = nt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (cs(i) || ds(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !De.test(i) && De.test(n) && (i = Ns(t, n))
    ), this.setBaseTarget(t, pe(i) ? i.get() : i)), pe(i) ? i.get() : i;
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
      const o = Ms(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !pe(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new ii()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Bs.render(this.render);
  }
}
class nu extends $p {
  constructor() {
    super(...arguments), this.KeyframeResolver = Bc;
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
    pe(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class dt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function iu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Zo(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Qt = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (z.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Zo(e, t.target.x), i = Zo(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, jp = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = De.parse(e);
    if (r.length > 5)
      return i;
    const o = De.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = ne(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Ir = {
  borderRadius: {
    ...Qt,
    applyTo: [...Es]
  },
  borderTopLeftRadius: Qt,
  borderTopRightRadius: Qt,
  borderBottomLeftRadius: Qt,
  borderBottomRightRadius: Qt,
  boxShadow: jp
};
function ru(e, { layout: t, layoutId: n }) {
  return rt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ir[e] || e === "opacity");
}
function _s(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (pe(i[s]) || r && pe(r[s]) || ru(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function zp(e) {
  return window.getComputedStyle(e);
}
class _p extends nu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = iu;
  }
  mount(t) {
    Le(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (rt.has(n))
      return this.projection?.isProjecting ? Tr(n) : Nc(t, n);
    {
      const i = zp(t), r = (rc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Os(t, n);
  }
  build(t, n, i) {
    Fs(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return _s(t, n, i);
  }
}
const su = /* @__PURE__ */ new Set([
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
]), ou = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Up(e, t, n, i) {
  iu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(su.has(r) ? r : Mn(r), t.attrs[r]);
}
function au(e, t, n) {
  const i = _s(e, t, n);
  for (const r in e)
    if (pe(e[r]) || pe(t[r])) {
      const o = ut.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Wp extends nu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = de;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (rt.has(n)) {
      const i = kc(n);
      return i && i.default || 0;
    }
    if (Is.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = su.has(n) ? n : Mn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return au(t, n, i);
  }
  build(t, n, i) {
    Uc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Up(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = ou(t.tagName), super.mount(t);
  }
}
const Hp = li.length;
function lu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? lu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Hp; n++) {
    const i = li[n], r = e.props[i];
    (pn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function cu(e, t) {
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
const Gp = [...js].reverse(), Kp = js.length;
function qp(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Fm(e, n, i)));
}
function Yp(e) {
  let t = qp(e), n = Jo(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = wt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      d = { ...d, ...x, ...m };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = lu(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let v = 0; v < Kp; v++) {
      const k = Gp[v], b = n[k], N = d[k] !== void 0 ? d[k] : f[k], D = pn(N), M = k === c ? b.isActive : null;
      M === !1 && (x = v);
      let T = N === f[k] && N !== d[k] && D;
      if (T && (i || r) && e.manuallyAnimateOnMount && (T = !1), b.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !b.isActive && M === null || // If we didn't and don't have any defined prop for this animation type
      !N && !b.prevProp || // Or if the prop doesn't define an animation
      wi(N) || typeof N == "boolean")
        continue;
      if (k === "exit" && b.isActive && M !== !0) {
        b.prevResolvedValues && (m = {
          ...m,
          ...b.prevResolvedValues
        });
        continue;
      }
      const C = Xp(b.prevProp, N);
      let P = C || // If we're making this variant active, we want to always make it active
      k === c && b.isActive && !T && D || // If we removed a higher-priority variant (i is in reverse order)
      v > x && D, w = !1;
      const _ = Array.isArray(N) ? N : [N];
      let G = _.reduce(o(k), {});
      M === !1 && (G = {});
      const { prevResolvedValues: $ = {} } = b, te = {
        ...$,
        ...G
      }, j = (K) => {
        P = !0, p.has(K) && (w = !0, p.delete(K)), b.needsAnimating[K] = !0;
        const F = e.getValue(K);
        F && (F.liveStyle = !1);
      };
      for (const K in te) {
        const F = G[K], W = $[K];
        if (m.hasOwnProperty(K))
          continue;
        let S = !1;
        Dr(F) && Dr(W) ? S = !cu(F, W) || C : S = F !== W, S ? F != null ? j(K) : p.add(K) : F !== void 0 && p.has(K) ? j(K) : b.protectedKeys[K] = !0;
      }
      b.prevProp = N, b.prevResolvedValues = G, b.isActive && (m = { ...m, ...G }), (i || r) && e.blockInitialAnimation && (P = !1);
      const J = T && C;
      P && (!J || w) && h.push(..._.map((K) => {
        const F = { type: k };
        if (typeof K == "string" && (i || r) && !J && e.manuallyAnimateOnMount && e.parent) {
          const { parent: W } = e, S = wt(W, K);
          if (W.enteringChildren && S) {
            const { delayChildren: E } = S.transition || {};
            F.delay = Lc(W.enteringChildren, e, E);
          }
        }
        return {
          animation: K,
          options: F
        };
      }));
    }
    if (p.size) {
      const v = {};
      if (typeof d.initial != "boolean") {
        const k = wt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        k && k.transition && (v.transition = k.transition);
      }
      p.forEach((k) => {
        const b = e.getBaseTarget(k), N = e.getValue(k);
        N && (N.liveStyle = !0), v[k] = b ?? null;
      }), h.push({ animation: v });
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
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = Jo(), r = !0;
    }
  };
}
function Xp(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !cu(t, e) : !1;
}
function ft(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Jo() {
  return {
    animate: ft(!0),
    whileInView: ft(),
    whileHover: ft(),
    whileTap: ft(),
    whileDrag: ft(),
    whileFocus: ft(),
    exit: ft()
  };
}
function Or(e, t) {
  e.min = t.min, e.max = t.max;
}
function Ie(e, t) {
  Or(e.x, t.x), Or(e.y, t.y);
}
function ea(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const uu = 1e-4, Qp = 1 - uu, Zp = 1 + uu, du = 0.01, Jp = 0 - du, eg = 0 + du;
function Ne(e) {
  return e.max - e.min;
}
function tg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ta(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ne(t.min, t.max, e.origin), e.scale = Ne(n) / Ne(t), e.translate = ne(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Qp && e.scale <= Zp || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Jp && e.translate <= eg || isNaN(e.translate)) && (e.translate = 0);
}
function ln(e, t, n, i) {
  ta(e.x, t.x, n.x, i ? i.originX : void 0), ta(e.y, t.y, n.y, i ? i.originY : void 0);
}
function na(e, t, n, i = 0) {
  const r = i ? ne(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ne(t);
}
function ng(e, t, n, i) {
  na(e.x, t.x, n.x, i?.x), na(e.y, t.y, n.y, i?.y);
}
function ia(e, t, n, i = 0) {
  const r = i ? ne(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ne(t);
}
function di(e, t, n, i) {
  ia(e.x, t.x, n.x, i?.x), ia(e.y, t.y, n.y, i?.y);
}
function ra(e, t, n, i, r) {
  return e -= t, e = ai(e, 1 / n, i), r !== void 0 && (e = ai(e, 1 / r, i)), e;
}
function ig(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Ge.test(t) && (t = parseFloat(t), t = ne(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = ne(o.min, o.max, i);
  e === o && (a -= t), e.min = ra(e.min, t, n, a, r), e.max = ra(e.max, t, n, a, r);
}
function sa(e, t, [n, i, r], o, s) {
  ig(e, t[n], t[i], t[r], t.scale, o, s);
}
const rg = ["x", "scaleX", "originX"], sg = ["y", "scaleY", "originY"];
function oa(e, t, n, i) {
  sa(e.x, t, rg, n ? n.x : void 0, i ? i.x : void 0), sa(e.y, t, sg, n ? n.y : void 0, i ? i.y : void 0);
}
function aa(e) {
  return e.translate === 0 && e.scale === 1;
}
function fu(e) {
  return aa(e.x) && aa(e.y);
}
function la(e, t) {
  return e.min === t.min && e.max === t.max;
}
function og(e, t) {
  return la(e.x, t.x) && la(e.y, t.y);
}
function ca(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function hu(e, t) {
  return ca(e.x, t.x) && ca(e.y, t.y);
}
function ua(e) {
  return Ne(e.x) / Ne(e.y);
}
function da(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Ue(e) {
  return [e("x"), e("y")];
}
function ag(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const lg = Es.length, fa = (e) => typeof e == "string" ? parseFloat(e) : e, ha = (e) => typeof e == "number" || z.test(e);
function cg(e, t, n, i, r, o) {
  r ? (e.opacity = ne(0, n.opacity ?? 1, ug(i)), e.opacityExit = ne(t.opacity ?? 1, 0, dg(i))) : o && (e.opacity = ne(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < lg; s++) {
    const a = Es[s];
    let l = ma(t, a), c = ma(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || ha(l) === ha(c) ? (e[a] = Math.max(ne(fa(l), fa(c), i), 0), (Ge.test(c) || Ge.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ne(t.rotate || 0, n.rotate || 0, i));
}
function ma(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const ug = /* @__PURE__ */ mu(0, 0.5, Xl), dg = /* @__PURE__ */ mu(0.5, 0.95, $e);
function mu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ht(e, t, i));
}
function pu(e, t, n) {
  const i = pe(e) ? e : nt(e);
  return i.start(vi("", i, t, n)), i.animation;
}
function gn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const fg = (e, t) => e.depth - t.depth;
class hg {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ls(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Nt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(fg), this.isDirty = !1, this.children.forEach(t);
  }
}
function mg(e, t) {
  const n = be.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (tt(i), e(o - t));
  };
  return ee.setup(i, !0), () => tt(i);
}
function Jn(e) {
  return pe(e) ? e.get() : e;
}
class pg {
  constructor() {
    this.members = [];
  }
  add(t) {
    ls(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Nt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Nt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const ei = {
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
}, Wi = ["", "X", "Y", "Z"], gg = 1e3;
let xg = 0;
function Hi(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function gu(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Ic(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ee, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && gu(i);
}
function xu({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = xg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(vg), this.nodes.forEach(Cg), this.nodes.forEach(Ag), this.nodes.forEach(wg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new hg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new ii()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = Xt(s) && !Vp(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ee.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = mg(h, 250), ei.hasAnimatedSinceResize && (ei.hasAnimatedSinceResize = !1, this.nodes.forEach(xa)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Lg, { onLayoutAnimationStart: x, onLayoutAnimationComplete: y } = c.getProps(), v = !this.targetLayout || !hu(this.targetLayout, p), k = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || k || f && (v || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const b = {
            ...As(m, "layout"),
            onPlay: x,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (b.delay = 0, b.type = !1), this.startAnimation(b), this.setAnimationOrigin(d, k, b.path);
        } else
          f || xa(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), tt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Mg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && gu(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Ng), this.nodes.forEach(pa);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(ga);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Tg), this.nodes.forEach(Sg), this.nodes.forEach(yg), this.nodes.forEach(bg)) : this.nodes.forEach(ga), this.clearAllSnapshots();
      const a = be.now();
      fe.delta = je(0, 1e3 / 60, a - fe.timestamp), fe.timestamp = a, fe.isProcessing = !0, Fi.update.process(fe), Fi.preRender.process(fe), Fi.render.process(fe), fe.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Bs.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(kg), this.sharedNodes.forEach(Pg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ee.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ee.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ne(this.snapshot.measuredBox.x) && !Ne(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = de()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !fu(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || pt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Rg(l), {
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
        return de();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Vg))) {
        const { scroll: c } = this.root;
        c && (We(a.x, c.offset.x), We(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = de();
      if (Ie(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Ie(a, s), We(a.x, d.offset.x), We(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || de();
      Ie(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (We(c.x, -f.scroll.offset.x), We(c.y, -f.scroll.offset.y)), pt(f.latestValues) && qn(c, f.latestValues, f.layout?.layoutBox);
      }
      return pt(this.latestValues) && qn(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = de();
      Ie(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!pt(c.latestValues))
          continue;
        let d;
        c.instance && (Vr(c.latestValues) && c.updateSnapshot(), d = de(), Ie(d, c.measurePageBox())), oa(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return pt(this.latestValues) && oa(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== fe.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = fe.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = de(), this.targetWithTransforms = de()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), ng(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ie(this.target, this.layout.layoutBox), Kc(this.target, this.targetDelta)) : Ie(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Vr(this.parent.latestValues) || Gc(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = de(), this.relativeTargetOrigin = de(), di(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Ie(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === fe.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      Ie(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      up(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = de());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (ea(this.prevProjectionDelta.x, this.projectionDelta.x), ea(this.prevProjectionDelta.y, this.projectionDelta.y)), ln(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !da(this.projectionDelta.x, this.prevProjectionDelta.x) || !da(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Bt(), this.projectionDelta = Bt(), this.projectionDeltaWithTransform = Bt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Bt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = de(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, y = m !== x, v = this.getStack(), k = !v || v.members.length <= 1, b = !!(y && !k && this.options.crossfade === !0 && !this.path.some(Dg));
      this.animationProgress = 0;
      let N;
      const D = l?.interpolateProjection(s);
      this.mixTargetDelta = (M) => {
        const T = M / 1e3, C = D?.(T);
        C ? (h.x.translate = C.x, h.x.scale = ne(s.x.scale, 1, T), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = C.y, h.y.scale = ne(s.y.scale, 1, T), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (ya(h.x, s.x, T), ya(h.y, s.y, T)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (di(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Eg(this.relativeTarget, this.relativeTargetOrigin, p, T), N && og(this.relativeTarget, N) && (this.isProjectionDirty = !1), N || (N = de()), Ie(N, this.relativeTarget)), y && (this.animationValues = f, cg(f, d, this.latestValues, T, b, k)), C && C.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = C.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = T;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (tt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ee.update(() => {
        ei.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = nt(0)), this.motionValue.jump(0, !1), this.currentAnimation = pu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Ih(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(gg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && yu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || de();
          const f = Ne(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Ne(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Ie(a, d), qn(a, c), ln(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new pg()), this.sharedNodes.get(s).add(a);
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
      l.z && Hi("z", s, c, this.animationValues);
      for (let d = 0; d < Wi.length; d++)
        Hi(`rotate${Wi[d]}`, s, c, this.animationValues), Hi(`skew${Wi[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Jn(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Jn(a?.pointerEvents) || ""), this.hasProjected && !pt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = ag(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Ir) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: y, isCSSVariable: v } = Ir[m], k = f === "none" ? d[m] : x(d[m], c);
        if (y) {
          const b = y.length;
          for (let N = 0; N < b; N++)
            s[y[N]] = k;
        } else
          v ? this.options.visualElement.renderState.vars[m] = k : s[m] = k;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Jn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(pa), this.root.sharedNodes.clear();
    }
  };
}
function yg(e) {
  e.updateLayout();
}
function bg(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Ue((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Ne(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Or(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else yu(r, t.layoutBox, n) && Ue((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Ne(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Bt();
    ln(s, n, t.layoutBox);
    const a = Bt();
    o ? ln(a, e.applyTransform(i, !0), t.measuredBox) : ln(a, n, t.layoutBox);
    const l = !fu(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = de();
          di(m, t.layoutBox, f.layoutBox, p);
          const x = de();
          di(x, n, h.layoutBox, p), hu(m, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function vg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function wg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function kg(e) {
  e.clearSnapshot();
}
function pa(e) {
  e.clearMeasurements();
}
function Ng(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function ga(e) {
  e.isLayoutDirty = !1;
}
function Tg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Sg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function xa(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Cg(e) {
  e.resolveTargetDelta();
}
function Ag(e) {
  e.calcProjection();
}
function Mg(e) {
  e.resetSkewAndRotation();
}
function Pg(e) {
  e.removeLeadSnapshot();
}
function ya(e, t, n) {
  e.translate = ne(t.translate, 0, n), e.scale = ne(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function ba(e, t, n, i) {
  e.min = ne(t.min, n.min, i), e.max = ne(t.max, n.max, i);
}
function Eg(e, t, n, i) {
  ba(e.x, t.x, n.x, i), ba(e.y, t.y, n.y, i);
}
function Dg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Lg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, va = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), wa = va("applewebkit/") && !va("chrome/") ? Math.round : $e;
function ka(e) {
  e.min = wa(e.min), e.max = wa(e.max);
}
function Rg(e) {
  ka(e.x), ka(e.y);
}
function yu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !tg(ua(t), ua(n), 0.2);
}
function Vg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Fg = xu({
  attachResizeListener: (e, t) => gn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Gi = {
  current: void 0
}, bu = xu({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Gi.current) {
      const e = new Fg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Gi.current = e;
    }
    return Gi.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Ni = Kt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Na(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Ig(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Na(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Na(e[r], null);
        }
      };
  };
}
function Og(...e) {
  return xi.useCallback(Ig(...e), e);
}
class Bg extends xi.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (_t(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = _t(i) && i.offsetWidth || 0, o = _t(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function $g({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Re(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = xe(Ni), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Og(a, d);
  return Xr(() => {
    const { width: h, height: p, top: m, left: x, right: y, bottom: v, direction: k } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const b = k === "rtl", N = n === "left" ? b ? `right: ${y}` : `left: ${x}` : b ? `left: ${x}` : `right: ${y}`, D = i === "bottom" ? `bottom: ${v}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const M = document.createElement("style");
    c && (M.nonce = c);
    const T = r ?? document.head;
    return T.appendChild(M), M.sheet && M.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${N}px !important;
            ${D}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), T.contains(M) && T.removeChild(M);
    };
  }, [t]), u(Bg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : xi.cloneElement(e, { ref: f }) });
}
const jg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = Nn(zg), f = Re(), h = I(n), p = I(i);
  dn(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = me(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (y) => {
      d.set(y, !0);
      for (const v of d.values())
        if (!v)
          return;
      i && i();
    },
    register: (y) => (d.set(y, !1), () => {
      d.delete(y), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (x = { ...x }), me(() => {
    d.forEach((y, v) => d.set(v, !1));
  }, [n]), xi.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u($g, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Tn.Provider, { value: x, children: e });
};
function zg() {
  return /* @__PURE__ */ new Map();
}
function vu(e = !0) {
  const t = xe(Tn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Re();
  U(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = se(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function _g() {
  return Ug(xe(Tn));
}
function Ug(e) {
  return e === null ? !0 : e.isPresent;
}
const In = (e) => e.key || "";
function Ta(e) {
  const t = [];
  return qd.forEach(e, (n) => {
    Yd(n) && t.push(n);
  }), t;
}
const ve = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = vu(s), h = me(() => Ta(e), [e]), p = s && !d ? [] : h.map(In), m = I(!0), x = I(h), y = Nn(() => /* @__PURE__ */ new Map()), v = I(/* @__PURE__ */ new Set()), [k, b] = V(h), [N, D] = V(h);
  dn(() => {
    s && !d && !N.length && f?.();
  }, [d, s, N.length, f]), dn(() => {
    m.current = !1, x.current = h;
    for (let C = 0; C < N.length; C++) {
      const P = In(N[C]);
      p.includes(P) ? (y.delete(P), v.current.delete(P)) : y.get(P) !== !0 && y.set(P, !1);
    }
  }, [N, p.length, p.join("-")]);
  const M = [];
  if (h !== k) {
    let C = [...h], P = 0;
    for (const w of N) {
      const _ = p.indexOf(In(w));
      _ === -1 ? (C.splice(P++, 0, w), M.push(w)) : P = _ + M.length + 1;
    }
    return o === "wait" && M.length && (C = M), D(Ta(C)), b(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && N.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: T } = xe(as);
  return u(Y, { children: N.map((C) => {
    const P = In(C), w = s && !d ? !1 : h === N || p.includes(P), _ = () => {
      if (v.current.has(P))
        return;
      if (y.has(P))
        v.current.add(P), y.set(P, !0);
      else
        return;
      let G = !0;
      y.forEach(($) => {
        $ || (G = !1);
      }), G && (T?.(), D(x.current), s && f?.(), i && i());
    };
    return u(jg, { isPresent: w, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: w ? void 0 : _, anchorX: a, anchorY: l, children: C }, P);
  }) });
}, wu = Kt({ strict: !1 }), Sa = {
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
let Ca = !1;
function Wg() {
  if (Ca)
    return;
  const e = {};
  for (const t in Sa)
    e[t] = {
      isEnabled: (n) => Sa[t].some((i) => !!n[i])
    };
  tu(e), Ca = !0;
}
function ku() {
  return Wg(), Bp();
}
function Hg(e) {
  const t = ku();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  tu(t);
}
const Ti = /* @__PURE__ */ Kt({});
function Gg(e, t) {
  if (ki(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || pn(n) ? n : void 0,
      animate: pn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Kg(e) {
  const { initial: t, animate: n } = Gg(e, xe(Ti));
  return me(() => ({ initial: t, animate: n }), [Aa(t), Aa(n)]);
}
function Aa(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Us = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Nu(e, t, n) {
  for (const i in t)
    !pe(t[i]) && !ru(i, n) && (e[i] = t[i]);
}
function qg({ transformTemplate: e }, t) {
  return me(() => {
    const n = Us();
    return Fs(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Yg(e, t) {
  const n = e.style || {}, i = {};
  return Nu(i, n, e), Object.assign(i, qg(e, t)), i;
}
function Xg(e, t) {
  const n = {}, i = Yg(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Tu = () => ({
  ...Us(),
  attrs: {}
});
function Qg(e, t, n, i) {
  const r = me(() => {
    const o = Tu();
    return Uc(o, t, ou(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Nu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Zg = /* @__PURE__ */ new Set([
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
function fi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Zg.has(e);
}
function Jg(e, t) {
  return e.startsWith("on") ? !fi(e) : t?.(e) ?? !fi(e);
}
function e0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || pe(e[o]) || (Jg(o, i) || n === !0 && fi(o) || !t && !fi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const t0 = [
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
function Ws(e) {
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
      !!(t0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function n0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Ws(e) ? Qg : Xg)(t, i, r, e), d = e0(t, typeof e == "string", o, a), f = e !== Qr ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = me(() => pe(h) ? h.get() : h, [h]);
  return Xd(e, {
    ...f,
    children: p
  });
}
function i0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: r0(n, i, r, e),
    renderState: t()
  };
}
function r0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Jn(o[h]);
  let { initial: s, animate: a } = e;
  const l = ki(e), c = Jc(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !wi(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = Ms(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: y, ...v } = m;
        for (const k in v) {
          let b = v[k];
          if (Array.isArray(b)) {
            const N = d ? b.length - 1 : 0;
            b = b[N];
          }
          b !== null && (r[k] = b);
        }
        for (const k in x)
          r[k] = x[k];
      }
    }
  }
  return r;
}
const Su = (e) => (t, n) => {
  const i = xe(Ti), r = xe(Tn), o = () => i0(e, t, i, r);
  return n ? o() : Nn(o);
}, s0 = /* @__PURE__ */ Su({
  scrapeMotionValuesFromProps: _s,
  createRenderState: Us
}), o0 = /* @__PURE__ */ Su({
  scrapeMotionValuesFromProps: au,
  createRenderState: Tu
}), a0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function l0(e, t, n) {
  const i = I(n);
  Xr(() => {
    i.current = n;
  });
  const r = I(null);
  return se((o) => {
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
const Cu = Kt({});
function Lt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function c0(e, t, n, i, r, o) {
  const { visualElement: s } = xe(Ti), a = xe(wu), l = xe(Tn), c = xe(Ni), d = c.reducedMotion, f = c.skipAnimations, h = I(null), p = I(!1);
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
  const m = h.current, x = xe(Cu);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && u0(h.current, n, r, x);
  const y = I(!1);
  Xr(() => {
    m && y.current && m.update(n, l);
  });
  const v = n[Fc], k = I(!!v && typeof window < "u" && !window.MotionHandoffIsComplete?.(v) && window.MotionHasOptimisedAnimation?.(v));
  return dn(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), k.current && m.animationState && m.animationState.animateChanges());
  }), U(() => {
    m && (!k.current && m.animationState && m.animationState.animateChanges(), k.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(v);
    }), k.current = !1), m.enteringChildren = void 0);
  }), m;
}
function u0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Au(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Lt(a),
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
function Au(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Au(e.parent);
}
function Ki(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Hg(i);
  const o = n ? n === "svg" : Ws(e), s = o ? o0 : s0;
  function a(c, d) {
    let f;
    const h = {
      ...xe(Ni),
      ...c,
      layoutId: d0(c)
    }, { isStatic: p, isValidProp: m } = h, x = Kg(c), y = s(c, p);
    if (!p && typeof window < "u") {
      f0(h, i);
      const v = h0(h);
      f = v.MeasureLayout, x.visualElement = c0(e, y, h, r, v.ProjectionNode, o);
    }
    return g(Ti.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, n0(e, c, l0(y, x.visualElement, d), y, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Zr(a);
  return l[a0] = e, l;
}
function d0({ layoutId: e }) {
  const t = xe(as).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function f0(e, t) {
  const n = xe(wu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? St(!1, i, "lazy-strict-mode") : Le(!1, i, "lazy-strict-mode");
  }
}
function h0(e) {
  const t = ku(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function m0(e, t) {
  if (typeof Proxy > "u")
    return Ki;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Ki(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && yi(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Ki(s, void 0, e, t)), n.get(s))
  });
}
const p0 = (e, t) => t.isSVG ?? Ws(e) ? new Wp(t) : new _p(t, {
  allowProjection: e !== Qr
});
class g0 extends dt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Yp(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    wi(t) && (this.unmountControls = t.subscribe(this.node));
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
let x0 = 0;
class y0 extends dt {
  constructor() {
    super(...arguments), this.id = x0++, this.isExitComplete = !1;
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
          const a = wt(this.node, o, s);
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
const b0 = {
  animation: {
    Feature: g0
  },
  exit: {
    Feature: y0
  }
};
function Pn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const v0 = (e) => (t) => $s(t) && e(t, Pn(t));
function cn(e, t, n, i) {
  return gn(e, t, v0(n), i);
}
const Mu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Ma = (e, t) => Math.abs(e - t);
function w0(e, t) {
  const n = Ma(e.x, t.x), i = Ma(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Pa = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Pu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = On(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = qi(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, y = w0(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !y)
        return;
      const { point: v } = m, { timestamp: k } = fe;
      this.history.push({ ...v, timestamp: k });
      const { onStart: b, onMove: N } = this.handlers;
      x || (b && b(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), N && N(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = On(x, this.transformPagePoint), ee.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: y, onSessionEnd: v, resumeAnimation: k } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && k && k(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const b = qi(m.type === "pointercancel" ? this.lastMoveEventInfo : On(x, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, b), v && v(m, b);
    }, !$s(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = Pn(t), c = On(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = fe;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, qi(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Sn(cn(this.contextWindow, "pointermove", this.handlePointerMove, p), cn(this.contextWindow, "pointerup", this.handlePointerUp, p), cn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Pa.has(i.overflowX) || Pa.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), ee.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), tt(this.updatePoint);
  }
}
function On(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Ea(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function qi({ point: e }, t) {
  return {
    point: e,
    delta: Ea(e, Eu(t)),
    offset: Ea(e, k0(t)),
    velocity: N0(t, 0.1)
  };
}
function k0(e) {
  return e[0];
}
function Eu(e) {
  return e[e.length - 1];
}
function N0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Eu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Me(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Me(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ee(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function T0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? ne(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? ne(n, e, i.max) : Math.min(e, n)), e;
}
function Da(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function S0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Da(e.x, n, r),
    y: Da(e.y, t, i)
  };
}
function La(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function C0(e, t) {
  return {
    x: La(e.x, t.x),
    y: La(e.y, t.y)
  };
}
function A0(e, t) {
  let n = 0.5;
  const i = Ne(e), r = Ne(t);
  return r > i ? n = /* @__PURE__ */ Ht(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ht(e.min, e.max - r, t.min)), je(0, 1, n);
}
function M0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Br = 0.35;
function P0(e = Br) {
  return e === !1 ? e = 0 : e === !0 && (e = Br), {
    x: Ra(e, "left", "right"),
    y: Ra(e, "top", "bottom")
  };
}
function Ra(e, t, n) {
  return {
    min: Va(e, t),
    max: Va(e, n)
  };
}
function Va(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const E0 = /* @__PURE__ */ new WeakMap();
class D0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = de(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(Pn(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = xp(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Ue((v) => {
        let k = this.getAxisMotionValue(v).get() || 0;
        if (Ge.test(k)) {
          const { projection: b } = this.visualElement;
          if (b && b.layout) {
            const N = b.layout.layoutBox[v];
            N && (k = Ne(N) * (parseFloat(k) / 100));
          }
        }
        this.originPoint[v] = k;
      }), x && ee.update(() => x(f, h), !1, !0), Lr(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: y } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: v } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = R0(v), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), y && ee.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Pu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Mu(this.visualElement),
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
    a && ee.postRender(() => a(i, r));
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
    if (!i || !Bn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = T0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Lt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = S0(i.layoutBox, t) : this.constraints = !1, this.elastic = P0(n), r !== this.constraints && !Lt(t) && i && this.constraints && !this.hasMutatedConstraints && Ue((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = M0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Lt(t))
      return !1;
    const i = t.current;
    Le(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = dp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = C0(r.layout.layoutBox, o);
    if (n) {
      const a = n(lp(s));
      this.hasMutatedConstraints = !!a, a && (s = Hc(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Ue((d) => {
      if (!Bn(d, n, this.currentDirection))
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
    return Lr(this.visualElement, t), i.start(vi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Ue((t) => this.getAxisMotionValue(t).stop());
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
    Ue((n) => {
      const { drag: i } = this.getProps();
      if (!Bn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - ne(s, a, 0.5) + l);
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
    if (!Lt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Ue((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = A0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Ue((s) => {
      if (!Bn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(ne(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    E0.set(this.visualElement, this);
    const t = this.visualElement.current, n = cn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && Np(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Lt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = L0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ee.read(r);
    const a = gn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Ue((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Br, dragMomentum: a = !0 } = t;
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
function Fa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function L0(e, t, n) {
  const i = qo(e, Fa(n)), r = qo(t, Fa(n));
  return () => {
    i(), r();
  };
}
function Bn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function R0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class V0 extends dt {
  constructor(t) {
    super(t), this.removeGroupControls = $e, this.removeListeners = $e, this.controls = new D0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || $e;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Yi = (e) => (t, n) => {
  e && ee.update(() => e(t, n), !1, !0);
};
class F0 extends dt {
  constructor() {
    super(...arguments), this.removePointerDownListener = $e;
  }
  onPointerDown(t) {
    this.session = new Pu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Mu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Yi(t),
      onStart: Yi(n),
      onMove: Yi(i),
      onEnd: (o, s) => {
        delete this.session, r && ee.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = cn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Xi = !1;
class I0 extends Qd {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Xi && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), ei.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Xi = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ee.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Bs.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Xi = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Du(e) {
  const [t, n] = vu(), i = xe(as);
  return u(I0, { ...e, layoutGroup: i, switchLayoutGroup: xe(Cu), isPresent: t, safeToRemove: n });
}
const O0 = {
  pan: {
    Feature: F0
  },
  drag: {
    Feature: V0,
    ProjectionNode: bu,
    MeasureLayout: Du
  }
};
function Ia(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ee.postRender(() => o(t, Pn(t)));
}
class B0 extends dt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = bp(t, (n, i) => (Ia(this.node, i, "Start"), (r) => Ia(this.node, r, "End"))));
  }
  unmount() {
  }
}
class $0 extends dt {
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
    this.unmount = Sn(gn(this.node.current, "focus", () => this.onFocus()), gn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Oa(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ee.postRender(() => o(t, Pn(t)));
}
class j0 extends dt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Sp(t, (r, o) => (Oa(this.node, o, "Start"), (s, { success: a }) => Oa(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const $r = /* @__PURE__ */ new WeakMap(), Qi = /* @__PURE__ */ new WeakMap(), z0 = (e) => {
  const t = $r.get(e.target);
  t && t(e);
}, _0 = (e) => {
  e.forEach(z0);
};
function U0({ root: e, ...t }) {
  const n = e || document;
  Qi.has(n) || Qi.set(n, {});
  const i = Qi.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(_0, { root: e, ...t })), i[r];
}
function W0(e, t, n) {
  const i = U0(t);
  return $r.set(e, n), i.observe(e), () => {
    $r.delete(e), i.unobserve(e);
  };
}
const H0 = {
  some: 0,
  all: 1
};
class G0 extends dt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : H0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = W0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(K0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function K0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const q0 = {
  inView: {
    Feature: G0
  },
  tap: {
    Feature: j0
  },
  focus: {
    Feature: $0
  },
  hover: {
    Feature: B0
  }
}, Y0 = {
  layout: {
    ProjectionNode: bu,
    MeasureLayout: Du
  }
}, X0 = {
  ...b0,
  ...q0,
  ...O0,
  ...Y0
}, Q0 = /* @__PURE__ */ m0(X0, p0);
function Lu(e) {
  const t = Nn(() => nt(e)), { isStatic: n } = xe(Ni);
  if (n) {
    const [, i] = V(e);
    U(() => t.on("change", i), []);
  }
  return t;
}
function Ru(e, t) {
  const n = Lu(t()), i = () => n.set(t());
  return i(), dn(() => {
    const r = () => ee.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), tt(i);
    };
  }), n;
}
function Z0(e) {
  on.current = [], e();
  const t = Ru(on.current, e);
  return on.current = void 0, t;
}
function J0(e, t, n, i) {
  if (typeof e == "function")
    return Z0(e);
  const o = typeof t == "function" ? t : Fp(t, n, i), s = Array.isArray(e) ? Ba(e, o) : Ba([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Ba(e, t) {
  const n = Nn(() => []);
  return Ru(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function le() {
  !zs.current && eu();
  const [e] = V(ci.current);
  return process.env.NODE_ENV !== "production" && yi(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Hs(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Vu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Hs(t) ? Ls(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function e1(e, t, n) {
  return e * (t + 1) + n * t;
}
function $a(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function t1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Nt(e, r), i--);
  }
}
function n1(e, t, n, i, r, o) {
  t1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: ne(r, o, i[s]),
      easing: /* @__PURE__ */ ec(n, s)
    });
}
function i1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function r1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const s1 = "easeInOut", Zi = 20;
function o1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, $a(f, m.at, d, c));
      continue;
    }
    let [x, y, v = {}] = m;
    v.at !== void 0 && (f = $a(f, v.at, d, c));
    let k = 0;
    const b = (N, D, M, T = 0, C = 0) => {
      const P = a1(N), { delay: w = 0, times: _ = yc(P), type: G = t.type || "keyframes", repeat: $, repeatType: te, repeatDelay: j = 0, ...J } = D;
      let { ease: Z = t.ease || "easeOut", duration: K } = D;
      const F = typeof w == "function" ? w(T, C) : w, W = P.length, S = Cs(G) ? G : r?.[G || "keyframes"];
      if (W <= 2 && S) {
        let B = 100;
        if (W === 2 && u1(P)) {
          const ce = P[1] - P[0];
          B = Math.abs(ce);
        }
        const X = {
          ...t,
          ...J
        };
        K !== void 0 && (X.duration = /* @__PURE__ */ Me(K));
        const L = hc(X, B, S);
        Z = L.ease, K = L.duration;
      }
      K ?? (K = o);
      const E = f + F;
      _.length === 1 && _[0] === 0 && (_[1] = 1);
      const R = _.length - P.length;
      if (R > 0 && xc(_, R), P.length === 1 && P.unshift(null), $ && St($ < Zi, `Sequence segments can't repeat ${$} times — ignoring repeat option. Use a value below ${Zi} or apply repeat at the sequence level instead.`), $ && $ < Zi) {
        const B = K > 0 ? j / K : 0;
        K = e1(K, $, j);
        const X = [...P], L = [..._];
        Z = Array.isArray(Z) ? [...Z] : [Z];
        const ce = [...Z], Fe = te === "reverse" || te === "mirror";
        let Xe = X, ot = ce;
        Fe && (Xe = [...X].reverse(), te === "reverse" && (ot = [...ce].reverse().map((Te) => typeof Te == "function" ? /* @__PURE__ */ fs(Te) : Te)));
        for (let Te = 0; Te < $; Te++) {
          const ze = Fe && Te % 2 === 0, ge = ze ? Xe : X, ie = ze ? ot : ce, Se = (Te + 1) * (1 + B);
          B > 0 && (P.push(P[P.length - 1]), _.push(Se), Z.push("linear")), P.push(...ge);
          for (let we = 0; we < ge.length; we++)
            _.push(L[we] + Se), Z.push(we === 0 ? "linear" : /* @__PURE__ */ ec(ie, we - 1));
        }
        i1(_, $, B);
      }
      const A = E + K;
      n1(M, P, Z, _, E, A), k = Math.max(F + K, k), h = Math.max(A, h);
    };
    if (pe(x)) {
      const N = ja(x, a);
      b(y, v, za("default", N));
    } else {
      const N = Vu(x, y, i, l), D = N.length;
      for (let M = 0; M < D; M++) {
        y = y, v = v;
        const T = N[M], C = ja(T, a);
        for (const P in y)
          b(y[P], l1(v, P), za(P, C), M, D);
      }
    }
    d = f, f += k;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const y = p[x];
      y.sort(r1);
      const v = [], k = [], b = [];
      for (let T = 0; T < y.length; T++) {
        const { at: C, value: P, easing: w } = y[T];
        v.push(P), k.push(/* @__PURE__ */ Ht(0, h, C)), b.push(w || "easeOut");
      }
      k[0] !== 0 && (k.unshift(0), v.unshift(v[0]), b.unshift(s1)), k[k.length - 1] !== 1 && (k.push(1), v.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const N = s.get(m);
      N.keyframes[x] = v;
      const { type: D, ...M } = t;
      N.transition[x] = {
        ...M,
        duration: h,
        ease: b,
        times: k,
        ...n
      };
    }
  }), s;
}
function ja(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function za(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function a1(e) {
  return Array.isArray(e) ? e : [e];
}
function l1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const c1 = (e) => typeof e == "number", u1 = (e) => e.every(c1);
function d1(e, t) {
  return pe(e) || typeof e == "number" || typeof e == "string" && !Hs(t);
}
function Fu(e, t, n, i) {
  const r = [];
  if (d1(e, t))
    r.push(pu(e, Hs(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Vu(e, t, i), s = o.length;
    Le(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...pp(l, t, c, Zc.get(l))) : r.push(...zc(Um(l) ?? gp, l, t, c));
    }
  }
  return r;
}
function f1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = nt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return o1(r, t, n, { spring: mn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Fu(l, s, a));
  }), i;
}
function h1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function m1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), h1(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = f1(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = Fu(o, s, { ...d, ...p }, t);
    }
    const f = new pm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Nt(t.animations, f);
    })), f;
  }
  return r;
}
const Ji = Object.assign(m1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: _m,
  removeEffect: $c
}), q = Q0;
function xn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function f2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Iu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function En(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Iu(t);
}
function Ou(e, t = Date.now()) {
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
function p1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function h2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Be(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const g1 = typeof window > "u" ? U : qt, x1 = oe.out;
function Gs(e) {
  const t = I(null), [n, i] = V(0), [r, o] = V(!1), [s, a] = V(e), l = I(e);
  l.current !== e && (l.current = e, s && a(!1)), g1(() => {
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
  const c = le();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: x1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const y1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function hi(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function b1({ startedAt: e, className: t }) {
  const [n, i] = V(() => Date.now());
  U(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: En(r) });
}
function Bu({ open: e }) {
  const t = le() === !0;
  return /* @__PURE__ */ u(
    q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: oe.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function $u({ open: e, id: t, className: n, children: i }) {
  const r = Gs(e);
  return /* @__PURE__ */ u(q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function v1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(hi(e, Date.now()))} seconds`;
  const n = hi(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function ju({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  U(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Re(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: O(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: y1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(b1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: En(hi(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Bu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: v1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g($u, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function w1(e) {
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
function k1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = V(!t), r = Re();
  U(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + hi(a, Date.now()), 0);
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(H, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            En(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Bu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u($u, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(ju, { step: s }, s.id)) })
  ] });
}
function N1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: w1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(k1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(ju, { step: n.step }, n.step.id)
  ) });
}
function T1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: O("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function S1({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return U(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(Y, { children: En(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function m2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? xn(e.revision) : null,
    n ? /* @__PURE__ */ u(S1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Iu(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(N1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(T1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function _a(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const yn = Ci(/[A-Za-z]/), Ks = Ci(/[\dA-Za-z]/);
function C1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function $t(e) {
  return e !== null && e < -2;
}
function Pe(e) {
  return e !== null && (e < 0 || e === 32);
}
function Ze(e) {
  return e === -2 || e === -1 || e === 32;
}
const Si = Ci(new RegExp("\\p{P}|\\p{S}", "u")), Tt = Ci(/\s/);
function Ci(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function A1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Ai = (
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
      return D1;
    if (typeof e == "function")
      return Mi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? M1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        P1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return E1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function M1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Ai(e[n]);
  return Mi(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function P1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Mi(n);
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
function E1(e) {
  return Mi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Mi(e) {
  return t;
  function t(n, i, r) {
    return !!(L1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function D1() {
  return !0;
}
function L1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const zu = [], R1 = !0, un = !1, jr = "skip";
function _u(e, t, n, i) {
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
  const c = Ai(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const x = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof x.type == "string") {
      const v = (
        // `hast`
        typeof x.tagName == "string" ? x.tagName : (
          // `xast`
          typeof x.name == "string" ? x.name : void 0
        )
      );
      Object.defineProperty(y, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const v = !o || c(h, p, m[m.length - 1] || void 0);
      let k = zu;
      if (a && v && (k = Ua(a(h, m, p)), k[0] === un))
        return k;
      if ("children" in h && h.children) {
        const b = (
          /** @type {UnistParent} */
          h
        );
        if (b.children && k[0] !== jr) {
          let N = (r ? -1 : b.children.length) + d;
          const D = [...m, b];
          for (; N > -1 && N < b.children.length; ) {
            const M = b.children[N], T = f(M, N, D)();
            if (T[0] === un)
              return T;
            N = typeof T[1] == "number" ? T[1] : N + d;
          }
        }
      }
      if (l && v) {
        const b = Ua(l(h, m, p));
        if (b[0] === jr)
          throw new Error(
            "Unexpected value `" + b[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (b[0] === un || typeof b[1] == "number")
          return b;
      }
      return k;
    }
  }
}
function Ua(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [R1, e] : e == null ? zu : [e];
}
function V1(e, t, n) {
  const r = Ai((n || {}).ignore || []), o = F1(t);
  let s = -1;
  for (; ++s < o.length; )
    _u(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return jr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, y = !1, v = [];
    p.lastIndex = 0;
    let k = p.exec(c.value);
    for (; k; ) {
      const N = k.index, D = {
        index: k.index,
        input: k.input,
        stack: [...d, c]
      };
      let M = m(...k, D);
      if (typeof M == "string" && (M = M.length > 0 ? { type: "text", value: M } : void 0), M === !1)
        p.lastIndex = N + 1;
      else {
        if (x !== N && b({ type: "text", value: c.value.slice(x, N) }), Array.isArray(M))
          for (const T of M) b(T);
        else M && b(M);
        x = N + k[0].length, y = !0;
      }
      if (!p.global)
        break;
      k = p.exec(c.value);
    }
    return y ? (x < c.value.length && b({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...v)) : v = [c], f + v.length;
    function b(N) {
      const D = v[v.length - 1];
      D && D.type === "text" && N.type === "text" ? D.value += N.value : v.push(N);
    }
  }
}
function F1(e) {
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
    t.push([I1(r[0]), O1(r[1])]);
  }
  return t;
}
function I1(e) {
  return typeof e == "string" ? new RegExp(A1(e), "g") : e;
}
function O1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const er = "phrasing", tr = ["autolink", "link", "image", "label"];
function B1() {
  return {
    transforms: [H1],
    enter: {
      literalAutolink: j1,
      literalAutolinkEmail: nr,
      literalAutolinkHttp: nr,
      literalAutolinkWww: nr
    },
    exit: {
      literalAutolink: W1,
      literalAutolinkEmail: U1,
      literalAutolinkHttp: z1,
      literalAutolinkWww: _1
    }
  };
}
function $1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: er,
        notInConstruct: tr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: er,
        notInConstruct: tr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: er,
        notInConstruct: tr
      }
    ]
  };
}
function j1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function nr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function z1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function _1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function U1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function W1(e) {
  this.exit(e);
}
function H1(e) {
  V1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, G1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, K1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function G1(e, t, n, i, r) {
  let o = "";
  if (!Uu(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !q1(n)))
    return !1;
  const s = Y1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function K1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Uu(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function q1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Y1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = _a(e, "(");
  let o = _a(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Uu(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Tt(n) || Si(n)) && (!t || n !== 47);
}
function Dn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Wu.peek = rx;
function X1() {
  this.buffer();
}
function Q1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Z1() {
  this.buffer();
}
function J1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function ex(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Dn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function tx(e) {
  this.exit(e);
}
function nx(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Dn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function ix(e) {
  this.exit(e);
}
function rx() {
  return "[";
}
function Wu(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function sx() {
  return {
    enter: {
      gfmFootnoteCallString: X1,
      gfmFootnoteCall: Q1,
      gfmFootnoteDefinitionLabelString: Z1,
      gfmFootnoteDefinition: J1
    },
    exit: {
      gfmFootnoteCallString: ex,
      gfmFootnoteCall: tx,
      gfmFootnoteDefinitionLabelString: nx,
      gfmFootnoteDefinition: ix
    }
  };
}
function ox(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Wu },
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
        t ? Hu : ax
      )
    )), c(), l;
  }
}
function ax(e, t, n) {
  return t === 0 ? e : Hu(e, t, n);
}
function Hu(e, t, n) {
  return (n ? "" : "    ") + e;
}
const lx = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
qs.attention = hx;
qs.peek = mx;
function cx() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: dx },
    exit: { strikethrough: fx }
  };
}
function ux() {
  return {
    handlers: { delete: qs },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: lx
      }
    ]
  };
}
function dx(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function fx(e) {
  this.exit(e);
}
function qs(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function hx() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function mx() {
  return "~";
}
function px(e) {
  return e.length;
}
function gx(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || px, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], y = [];
    let v = -1;
    for (e[d].length > c && (c = e[d].length); ++v < e[d].length; ) {
      const k = xx(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const b = r(k);
        y[v] = b, (l[v] === void 0 || b > l[v]) && (l[v] = b);
      }
      x.push(k);
    }
    s[d] = x, a[d] = y;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Wa(i[f]);
  else {
    const x = Wa(i);
    for (; ++f < c; )
      o[f] = x;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const x = o[f];
    let y = "", v = "";
    x === 99 ? (y = ":", v = ":") : x === 108 ? y = ":" : x === 114 && (v = ":");
    let k = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - y.length - v.length
    );
    const b = y + "-".repeat(k) + v;
    n.alignDelimiters !== !1 && (k = y.length + k + v.length, k > l[f] && (l[f] = k), p[f] = k), h[f] = b;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const x = s[d], y = a[d], v = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const k = [];
    for (; ++f < v; ) {
      const b = x[f] || "";
      let N = "", D = "";
      if (n.alignDelimiters !== !1) {
        const M = l[f] - (y[f] || 0), T = o[f];
        if (T === 114)
          N = " ".repeat(M);
        else if (T === 99) {
          const C = M / 2;
          M % 2 ? (N = " ".repeat(C + 0.5), D = " ".repeat(C - 0.5)) : (N = " ".repeat(C), D = N);
        } else
          D = " ".repeat(M);
      }
      n.delimiterStart !== !1 && !f && k.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && b === "") && (n.delimiterStart !== !1 || f) && k.push(" "), n.alignDelimiters !== !1 && k.push(N), k.push(b), n.alignDelimiters !== !1 && k.push(D), n.padding !== !1 && k.push(" "), (n.delimiterEnd !== !1 || f !== v - 1) && k.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? k.join("").replace(/ +$/, "") : k.join("")
    );
  }
  return m.join(`
`);
}
function xx(e) {
  return e == null ? "" : String(e);
}
function Wa(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function yx(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    bx
  );
  return r(), s;
}
function bx(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function vx(e, t) {
  return Ha(e, t.inConstruct, !0) && !Ha(e, t.notInConstruct, !1);
}
function Ha(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ga(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && vx(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function wx(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function kx(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function Nx(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Tx(e, t, n, i) {
  const r = Nx(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (kx(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, Sx);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(wx(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function Sx(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ys(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Cx(e, t, n, i) {
  const r = Ys(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function Ax(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function bn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function mi(e) {
  if (e === null || Pe(e) || Tt(e))
    return 1;
  if (Si(e))
    return 2;
}
function pi(e, t, n) {
  const i = mi(e), r = mi(t);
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
Gu.peek = Mx;
function Gu(e, t, n, i) {
  const r = Ax(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = pi(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = bn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = pi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + bn(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Mx(e, t, n) {
  return n.options.emphasis || "*";
}
function Ku(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), _u(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const Px = {};
function Xs(e, t) {
  const n = Px, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return qu(e, i, r);
}
function qu(e, t, n) {
  if (Ex(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Ka(e.children, t, n);
  }
  return Array.isArray(e) ? Ka(e, t, n) : "";
}
function Ka(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = qu(e[r], t, n);
  return i.join("");
}
function Ex(e) {
  return !!(e && typeof e == "object");
}
function Dx(e, t) {
  let n = !1;
  return Ku(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, un;
  }), !!((!e.depth || e.depth < 3) && Xs(e) && (t.options.setext || n));
}
function Lx(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Dx(e, n)) {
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
  return /^[\t ]/.test(c) && (c = bn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
Yu.peek = Rx;
function Yu(e) {
  return e.value || "";
}
function Rx() {
  return "<";
}
Xu.peek = Vx;
function Xu(e, t, n, i) {
  const r = Ys(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Vx() {
  return "!";
}
Qu.peek = Fx;
function Qu(e, t, n, i) {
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
function Fx() {
  return "!";
}
Zu.peek = Ix;
function Zu(e, t, n) {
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
function Ix() {
  return "`";
}
function Ju(e, t) {
  const n = Xs(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
ed.peek = Ox;
function ed(e, t, n, i) {
  const r = Ys(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Ju(e, n)) {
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
function Ox(e, t, n) {
  return Ju(e, n) ? "<" : "[";
}
td.peek = Bx;
function td(e, t, n, i) {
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
function Bx() {
  return "[";
}
function Qs(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function $x(e) {
  const t = Qs(e), n = e.options.bulletOther;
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
function jx(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function nd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function zx(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? jx(n) : Qs(n);
  const a = e.ordered ? s === "." ? ")" : "." : $x(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), nd(n) === s && d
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
function _x(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Ux(e, t, n, i) {
  const r = _x(n);
  let o = n.bulletCurrent || Qs(n);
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
function Wx(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Hx = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Ai([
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
function Gx(e, t, n, i) {
  return (e.children.some(function(s) {
    return Hx(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Kx(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
id.peek = qx;
function id(e, t, n, i) {
  const r = Kx(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = pi(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = bn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = pi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + bn(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function qx(e, t, n) {
  return n.options.strong || "*";
}
function Yx(e, t, n, i) {
  return n.safe(e.value, i);
}
function Xx(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Qx(e, t, n) {
  const i = (nd(n) + (n.options.ruleSpaces ? " " : "")).repeat(Xx(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const zr = {
  blockquote: yx,
  break: Ga,
  code: Tx,
  definition: Cx,
  emphasis: Gu,
  hardBreak: Ga,
  heading: Lx,
  html: Yu,
  image: Xu,
  imageReference: Qu,
  inlineCode: Zu,
  link: ed,
  linkReference: td,
  list: zx,
  listItem: Ux,
  paragraph: Wx,
  root: Gx,
  strong: id,
  text: Yx,
  thematicBreak: Qx
};
function Zx() {
  return {
    enter: {
      table: Jx,
      tableData: qa,
      tableHeader: qa,
      tableRow: ty
    },
    exit: {
      codeText: ny,
      table: ey,
      tableData: ir,
      tableHeader: ir,
      tableRow: ir
    }
  };
}
function Jx(e) {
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
function ey(e) {
  this.exit(e), this.data.inTable = void 0;
}
function ty(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function ir(e) {
  this.exit(e);
}
function qa(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function ny(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, iy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function iy(e, t) {
  return t === "|" ? t : e;
}
function ry(e) {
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
    join: [sy],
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
  function s(p, m, x, y) {
    const v = d(p, x, y), k = v[0];
    if (k) {
      let b = p.align ? p.align.length : 0, N = -1;
      if (!b)
        for (; ++N < v.length; )
          v[N].length > b && (b = v[N].length);
      for (; k.length < b; ) k.push("");
    }
    return c(v, p.align);
  }
  function a(p, m, x, y) {
    const v = f(p, x, y), k = c([v]);
    return k.slice(0, k.indexOf(`
`));
  }
  function l(p, m, x, y) {
    const v = x.enter("tableCell"), k = x.enter("phrasing"), b = x.containerPhrasing(p, {
      ...y,
      before: o,
      after: o
    });
    return k(), v(), b;
  }
  function c(p, m) {
    return gx(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, x) {
    const { children: y } = p;
    let v = -1;
    const k = [], b = m.enter("table");
    for (; ++v < y.length; )
      k[v] = f(y[v], m, x);
    return b(), k;
  }
  function f(p, m, x) {
    const { children: y } = p;
    let v = -1;
    const k = [], b = m.enter("tableRow");
    for (; ++v < y.length; )
      k[v] = l(y[v], p, m, x);
    return b(), k;
  }
  function h(p, m, x) {
    const y = zr.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return y;
    const v = [];
    let k = 0, b = y.indexOf("|");
    for (; b !== -1; ) {
      let N = b;
      for (; N > k && y.charCodeAt(N - 1) === 92; )
        N--;
      v.push(y.slice(k, b)), (b - N) % 2 === 0 && v.push("\\"), k = b, b = y.indexOf("|", b + 1);
    }
    return v.push(y.slice(k)), v.join("");
  }
}
function sy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && oy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function oy(e, t) {
  let n = !1;
  return Ku(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, un;
  }), !!((!e.depth || e.depth < 3) && Xs(e) && (t.options.setext || n));
}
function ay() {
  return {
    exit: {
      taskListCheckValueChecked: Ya,
      taskListCheckValueUnchecked: Ya,
      paragraph: cy
    }
  };
}
function ly() {
  return {
    handlers: { paragraph: uy },
    join: [dy]
  };
}
function Ya(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function cy(e) {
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
function uy(e, t, n, i) {
  if (!t || t.type !== "listItem" || rd(t) !== e)
    return zr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = zr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function dy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = rd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function rd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function fy() {
  return [
    B1(),
    sx(),
    cx(),
    Zx(),
    ay()
  ];
}
function hy(e) {
  return {
    extensions: [
      $1(),
      ox(e),
      ux(),
      ry(e),
      ly()
    ]
  };
}
function ti(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Xa = {}.hasOwnProperty;
function my(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    py(t, e[n]);
  return t;
}
function py(e, t) {
  let n;
  for (n in t) {
    const r = (Xa.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Xa.call(r, s) || (r[s] = []);
        const a = o[s];
        gy(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function gy(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ti(e, 0, 0, i);
}
const xy = {
  tokenize: Ny,
  partial: !0
}, sd = {
  tokenize: Ty,
  partial: !0
}, od = {
  tokenize: Sy,
  partial: !0
}, ad = {
  tokenize: Cy,
  partial: !0
}, yy = {
  tokenize: Ay,
  partial: !0
}, ld = {
  name: "wwwAutolink",
  tokenize: wy,
  previous: ud
}, cd = {
  name: "protocolAutolink",
  tokenize: ky,
  previous: dd
}, st = {
  name: "emailAutolink",
  tokenize: vy,
  previous: fd
}, Ye = {};
function by() {
  return {
    text: Ye
  };
}
let ht = 48;
for (; ht < 123; )
  Ye[ht] = st, ht++, ht === 58 ? ht = 65 : ht === 91 && (ht = 97);
Ye[43] = st;
Ye[45] = st;
Ye[46] = st;
Ye[95] = st;
Ye[72] = [st, cd];
Ye[104] = [st, cd];
Ye[87] = [st, ld];
Ye[119] = [st, ld];
function vy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !_r(f) || !fd.call(i, i.previous) || Zs(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return _r(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(yy, d, c)(f) : f === 45 || f === 95 || Ks(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && yn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function wy(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !ud.call(i, i.previous) || Zs(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(xy, e.attempt(sd, e.attempt(od, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function ky(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && dd.call(i, i.previous) && !Zs(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (yn(f) && r.length < 5)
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
    return f === null || C1(f) || Pe(f) || Tt(f) || Si(f) ? n(f) : e.attempt(sd, e.attempt(od, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function Ny(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function Ty(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(ad, l, a)(c) : c === null || Pe(c) || Tt(c) || c !== 45 && Si(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Sy(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(ad, t, o)(s) : s === null || Pe(s) || Tt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Cy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Pe(a) || Tt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Pe(a) || Tt(a) ? t(a) : i(a);
  }
  function o(a) {
    return yn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : yn(a) ? (e.consume(a), s) : n(a);
  }
}
function Ay(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Ks(o) ? n(o) : t(o);
  }
}
function ud(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Pe(e);
}
function dd(e) {
  return !yn(e);
}
function fd(e) {
  return !(e === 47 || _r(e));
}
function _r(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ks(e);
}
function Zs(e) {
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
function My(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Je(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Ze(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Ze(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Py = {
  partial: !0,
  tokenize: Ey
};
function Ey(e, t, n) {
  return i;
  function i(o) {
    return Ze(o) ? Je(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || $t(o) ? t(o) : n(o);
  }
}
const Dy = {
  tokenize: $y,
  partial: !0
};
function Ly() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Iy,
        continuation: {
          tokenize: Oy
        },
        exit: By
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Fy
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Ry,
        resolveTo: Vy
      }
    }
  };
}
function Ry(e, t, n) {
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
    const c = Dn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Vy(e, t) {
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
function Fy(e, t, n) {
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
      f === null || f === 91 || Pe(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Dn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Pe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Iy(e, t, n) {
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
      m === null || m === 91 || Pe(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Dn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Pe(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Je(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Oy(e, t, n) {
  return e.check(Py, t, e.attempt(Dy, t, n));
}
function By(e) {
  e.exit("gfmFootnoteDefinition");
}
function $y(e, t, n) {
  const i = this;
  return Je(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function jy(e) {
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
            p && ti(h, h.length, 0, My(p, s.slice(c + 1, l), a)), ti(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), ti(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const x = mi(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const y = s.exit("strikethroughSequenceTemporary"), v = mi(m);
      return y._open = !v || v === 2 && !!x, y._close = !x || x === 2 && !!v, a(m);
    }
  }
}
class zy {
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
    _y(this, t, n, i);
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
function _y(e, t, n, i) {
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
function Uy(e, t) {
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
function Wy() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Hy,
        resolveAll: Gy
      }
    }
  };
}
function Hy(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(w) {
    let _ = i.events.length - 1;
    for (; _ > -1; ) {
      const {
        type: te
      } = i.events[_][1];
      if (te === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      te === "linePrefix")
        _--;
      else
        break;
    }
    const G = _ > -1 ? i.events[_][1].type : null, $ = G === "tableHead" || G === "tableRow" ? M : l;
    return $ === M && i.parser.lazy[i.now().line] ? n(w) : $(w);
  }
  function l(w) {
    return e.enter("tableHead"), e.enter("tableRow"), c(w);
  }
  function c(w) {
    return w === 124 || (s = !0, o += 1), d(w);
  }
  function d(w) {
    return w === null ? n(w) : $t(w) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), p) : n(w) : Ze(w) ? Je(e, d, "whitespace")(w) : (o += 1, s && (s = !1, r += 1), w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(w)));
  }
  function f(w) {
    return w === null || w === 124 || Pe(w) ? (e.exit("data"), d(w)) : (e.consume(w), w === 92 ? h : f);
  }
  function h(w) {
    return w === 92 || w === 124 ? (e.consume(w), f) : f(w);
  }
  function p(w) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(w) : (e.enter("tableDelimiterRow"), s = !1, Ze(w) ? Je(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(w) : m(w));
  }
  function m(w) {
    return w === 45 || w === 58 ? y(w) : w === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), x) : D(w);
  }
  function x(w) {
    return Ze(w) ? Je(e, y, "whitespace")(w) : y(w);
  }
  function y(w) {
    return w === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), v) : w === 45 ? (o += 1, v(w)) : w === null || $t(w) ? N(w) : D(w);
  }
  function v(w) {
    return w === 45 ? (e.enter("tableDelimiterFiller"), k(w)) : D(w);
  }
  function k(w) {
    return w === 45 ? (e.consume(w), k) : w === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), b) : (e.exit("tableDelimiterFiller"), b(w));
  }
  function b(w) {
    return Ze(w) ? Je(e, N, "whitespace")(w) : N(w);
  }
  function N(w) {
    return w === 124 ? m(w) : w === null || $t(w) ? !s || r !== o ? D(w) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(w)) : D(w);
  }
  function D(w) {
    return n(w);
  }
  function M(w) {
    return e.enter("tableRow"), T(w);
  }
  function T(w) {
    return w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), T) : w === null || $t(w) ? (e.exit("tableRow"), t(w)) : Ze(w) ? Je(e, T, "whitespace")(w) : (e.enter("data"), C(w));
  }
  function C(w) {
    return w === null || w === 124 || Pe(w) ? (e.exit("data"), T(w)) : (e.consume(w), w === 92 ? P : C);
  }
  function P(w) {
    return w === 92 || w === 124 ? (e.consume(w), C) : C(w);
  }
}
function Gy(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new zy();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Qa(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = $n(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = $n(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = $n(h, t, o, r, n, f)) : s[1] !== 0 && (f = $n(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Qa(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Uy(t.events, n));
  }
  return e;
}
function $n(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Rt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Rt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = Rt(t.events, n[2]), d = Rt(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, x = n[3] - n[2] - 1;
        e.add(m, x, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, Rt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Qa(e, t, n, i, r) {
  const o = [], s = Rt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Rt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Ky = {
  name: "tasklistCheck",
  tokenize: Yy
};
function qy() {
  return {
    text: {
      91: Ky
    }
  };
}
function Yy(e, t, n) {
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
    return Pe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return $t(l) ? t(l) : Ze(l) ? e.check({
      tokenize: Xy
    }, t, n)(l) : n(l);
  }
}
function Xy(e, t, n) {
  return Je(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Qy(e) {
  return my([
    by(),
    Ly(),
    jy(e),
    Wy(),
    qy()
  ]);
}
const Zy = {};
function Jy(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Zy, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Qy(n)), o.push(fy()), s.push(hy(n));
}
const eb = ["img"], tb = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: O("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, nb = [Jy];
function p2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: O(t && "md-streaming"), children: /* @__PURE__ */ u(
    Zd,
    {
      skipHtml: !0,
      remarkPlugins: nb,
      disallowedElements: eb,
      components: tb,
      children: e
    }
  ) });
}
const ib = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function rb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Za({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function g2({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = rb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Be(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: ib[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Za, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Za, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Be(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function sb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function x2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = sb(e), c = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Be(e.name) }),
        l ? /* @__PURE__ */ g("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ g("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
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
const ob = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, ab = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ye = Zr(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: O(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        ob[t],
        ab[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(H, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(H, { name: r }) : null
      ]
    }
  );
});
function Pi({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: O(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(H, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const lb = oe.out;
function Ur({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Re(), s = le(), a = I([]), [l, c] = V(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const y = (x + e.length) % e.length;
    a.current[y]?.focus();
  }, m = (x) => {
    x !== n && (ct("toggle"), i(x));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || c(null);
      },
      className: O(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((x, y) => /* @__PURE__ */ g(
        "button",
        {
          ref: (v) => {
            a.current[y] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": y === f,
          tabIndex: y === h ? 0 : -1,
          onFocus: () => c(y),
          onClick: () => m(x.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") p(y + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") p(y - 1);
            else if (v.key === "Home") p(0);
            else if (v.key === "End") p(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") m(x.value);
            else return;
            v.preventDefault();
          },
          className: O(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            y === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            y === f ? /* @__PURE__ */ u(
              q.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Q.settle, ease: lb },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const cb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], ub = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function y2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function b2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = V(""), [s, a] = V(null), [l, c] = V(""), [d, f] = V(null), [h, p] = V(null), m = e.filter((M) => M.state !== "open"), x = e.find((M) => M.state === "open"), [y, v] = V(x?.id);
  if (x && y !== x.id && (v(x.id), o(""), f(null)), !x) return null;
  const k = s ?? x.unit, b = h === x.id || !!i, N = async (M) => {
    if (!(!t || b)) {
      p(x.id), f(null);
      try {
        await t(x, M);
      } catch (T) {
        f(T instanceof Error ? T.message : String(T));
      } finally {
        p(null);
      }
    }
  }, D = (M) => {
    M.preventDefault(), r.trim() && N({ size: r.trim(), unit: k, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Be(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((M) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Be(M.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        M.state === "guessed" ? "~" : "",
        M.value_mm,
        " mm"
      ] })
    ] }, M.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: D, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Be(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Be(x.name)}`,
              disabled: b,
              onClick: () => {
                N({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Be(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Be(x.name)} in ${k === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: k === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (M) => {
                    o(M.target.value), f(null);
                  },
                  className: O(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ur, { label: "Unit", options: cb, value: k, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Ur, { label: "Measured with", options: ub, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ye, { type: "submit", variant: "accent", size: "md", disabled: b || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(ye, { className: "grow whitespace-nowrap", disabled: b, onClick: () => {
                N({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ye, { className: "grow whitespace-nowrap", disabled: b, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
const ke = {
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
  // and an O-ring's black rubber. A bulb is warm glass, drawn see-through.
  brass: 10120994,
  steel: 4146252,
  rubber: 1842465,
  bulb: 15777109
}, Wr = () => zl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: ke.stage, gridMinor: ke.gridMinor, gridMajor: ke.gridMajor, gridBorder: ke.gridBorder }, db = { fail: 0.4, warn: 0.38 }, fb = 0.62, Ja = 25, hd = (e, t) => e === "fail" ? t.fail : t.warn;
function hb() {
  const e = new Jd(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new ef(16777215, ke.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const jn = (e, t) => {
  const n = new wn();
  return n.setAttribute("position", new kn(new Float32Array(e), 3)), new kt(n, t);
};
function mb([e, t], n = 10) {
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
  ], f = Wr(), h = new Ut();
  return h.add(
    jn(a, new He({ color: f.gridMinor })),
    jn(l, new He({ color: f.gridMajor })),
    jn(d, new He({ color: f.gridBorder })),
    jn(c, new He({ color: ke.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const zn = 1.2;
function pb(e) {
  const t = new qe(
    new uf(1, zn, zn),
    new lt({ color: ke.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + zn * 2, zn / 2), t;
}
const md = (e) => {
  const t = e.getSize(new re());
  return Math.max(t.x, t.y, t.z) || 10;
};
function gb(e, t, n) {
  const i = n.getCenter(new re()), r = md(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function pd(e, t, n) {
  const i = md(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function gd(e, t) {
  return e.updateMatrixWorld(), new sf().setFromProjectionMatrix(
    new of().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const xb = /^color-([0-9a-f]{6})-/, yb = /^piece-\d+-1$/, bb = /^hardware-(brass|steel|rubber|bulb)$/, Js = (e) => bb.test(e), vn = (e) => e === "context" || Js(e);
function vb(e) {
  const t = xb.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const wb = 0.4, el = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function kb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Ut();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Jr({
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
    const l = new qe(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), Js(l.name)) {
      const h = l.name === "hardware-bulb", p = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(p), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new kt(
          new cr(s, Ja),
          new He({ color: el(p), transparent: !0, opacity: Hr, clippingPlanes: [t] })
        )
      );
      const m = new qe(
        s,
        new lt({ color: p, transparent: !0, opacity: 0.35, depthFunc: rf, depthWrite: !1, clippingPlanes: [t] })
      );
      m.renderOrder = 2, l.add(m);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = vb(l.name);
      if (l.name === "text" && a.color.setHex(n.text), yb.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(wb), o.userData.sculpted) {
        r.add(l);
        continue;
      }
      const p = new kt(
        new cr(s, Ja),
        new He({
          color: h !== null ? el(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Hr,
          clippingPlanes: [t]
        })
      );
      l.add(p);
    }
    r.add(l);
  }
  return r;
}
const eo = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Nb(e) {
  return new Set(eo(e).map((t) => t.userData.piece.index)).size;
}
const Tb = 0.06, Sb = 0.25, _n = 1e-3;
function Cb(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new re();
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
const Ab = (e, t) => e.lo[0] < t.hi[0] - _n && t.lo[0] < e.hi[0] - _n && e.lo[1] < t.hi[1] - _n && t.lo[1] < e.hi[1] - _n, tl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function xd(e, t, n = [0, 0, 1]) {
  const i = eo(e), r = new re(...n).normalize(), o = new re().crossVectors(r, Math.abs(r.z) < 0.9 ? new re(0, 0, 1) : new re(1, 0, 0)).normalize(), s = [o, new re().crossVectors(r, o), r], a = Cb(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((y) => y.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((y) => y.hi[x]))), f = Tb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, y], [v, k]) => y.lo[2] - k.lo[2] || tl(k) - tl(y) || x - v
  ), p = /* @__PURE__ */ new Map();
  for (const [x, y] of h) {
    let v = 0;
    for (const [k, b] of p) {
      const N = a.get(k);
      Ab(y, N) && (v = Math.max(v, N.hi[2] + b + f - y.lo[2]));
    }
    p.set(x, v);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const y = x.userData.piece.index, v = a.get(y), k = [0, 1].map((b) => ((v.lo[b] + v.hi[b]) / 2 - m[b]) * Sb);
    x.position.copy(s[0]).multiplyScalar(k[0]).addScaledVector(s[1], k[1]).addScaledVector(r, p.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function nl(e, t, n, i) {
  return t.intersectObjects(to(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Mb = 5592405, Hr = 0.35, Pb = 1;
function Eb(e, t) {
  for (const n of eo(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Mb : 0);
    for (const r of n.children) r.material.opacity = i ? Pb : Hr;
  }
}
const to = (e) => e.children.filter((t) => t.isMesh && !vn(t.name) && t.name !== "target");
function Db(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new Wt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new Wt();
  for (const s of to(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new re()), r = new re(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new co()) : new co();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function yd(e) {
  const t = new Wt();
  for (const n of to(e)) t.expandByObject(n);
  return t;
}
const il = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: lf
};
function Lb(e, t) {
  const n = new lt({
    ...il,
    clippingPlanes: [t],
    side: af,
    stencilFail: Li,
    stencilZFail: Li,
    stencilZPass: Li
  }), i = new lt({
    ...il,
    clippingPlanes: [t],
    side: cf,
    stencilFail: Ri,
    stencilZFail: Ri,
    stencilZPass: Ri
  });
  return [n, i].map((r) => {
    const o = new qe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Rb() {
  const e = new qe(
    new tf(1, 1),
    new Jr({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: ke.cap,
      metalness: 0,
      roughness: 0.85,
      side: es,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: nf,
      stencilFail: Di,
      stencilZFail: Di,
      stencilZPass: Di
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Vb(e, t, n, i) {
  const r = new wn();
  r.setAttribute("position", new kn(new Float32Array(e), 3));
  const o = new lt({
    color: hd(t, i),
    transparent: !0,
    opacity: db[t],
    side: es,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new qe(r, o);
}
function Fb(e, t, n) {
  const i = new wn();
  i.setAttribute("position", new kn(new Float32Array(e), 3));
  const r = new kt(
    new cr(i, 1),
    new He({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Ib(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new wn();
  s.setAttribute("position", new kn(new Float32Array(o), 3));
  const a = new Ut(), l = new kt(s, new He({ color: r.sharp, clippingPlanes: [i] })), c = new kt(
    s,
    new He({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new qe(new ts(1, 12, 8), new lt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Ob(e, t, n, i) {
  const r = new Ut();
  if (e.length === 0) return r;
  const o = new ts(1, 12, 8), s = new lt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new qe(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new wn();
    c.setAttribute("position", new kn(new Float32Array([...a, ...l]), 3));
    const d = new kt(
      c,
      new He({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Bb(e, t, n, i) {
  const r = new lt({ color: hd(t, i), depthTest: !1, depthWrite: !1 }), o = new qe(new ts(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const $b = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ce(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), $b(n.material));
  });
}
const Gr = 1e6, jb = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, rl = 10, zb = 42, _b = 4e3, Ub = Math.PI / 12, sl = 1.8, Wb = 2, ol = 0.9, Hb = 320, no = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function bd(e, t) {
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
const al = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, ll = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Gb(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? al(t) : [], a = e ? al(e) : [];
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
    f = !1, ll(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), ll(s));
  };
}
const Kb = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), qb = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function vd(e, t, n) {
  if (!e.controls) return !1;
  const i = new re().fromArray(t.position), r = new re().fromArray(t.target);
  if (!pd(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new re()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), gd(e.camera, n);
}
function Yb(e, t) {
  return !e.controls || !pd(e.camera.position, e.controls.target, t) ? !1 : gd(e.camera, t);
}
function Xb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function Pt(e, t) {
  e.plate && (e.scene.remove(e.plate), Ce(e.plate), e.plate = null);
  const n = t ?? Qb(e);
  e.plateSize = n, n && (e.plate = mb(n, e.pitch), e.scene.add(e.plate));
}
function Qb(e) {
  if (!e.part) return null;
  const t = new Wt().setFromObject(e.part).getSize(new re()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function rr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && xd(e.part, e.explode, n), e.marks.visible = e.explode === 0, Nd(e), Jb(e);
}
const Zb = 1.1;
function wd(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new re(), added: 0 };
}
function Jb(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, wd(e), e.explode) {
    const t = yd(e.part), n = t.getCenter(new re()).sub(e.box.getCenter(new re())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new xf()).radius / Math.sin(r) * Zb, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function cl(e, t) {
  if (!e.part) return;
  wd(e), e.explode && xd(e.part, 0), e.box = Db(e.part), e.size = e.box.getSize(new re()).length(), e.quiet = !0, !(e.framed ? Yb(e, e.box) : t && vd(e, t, e.box)) && e.controls && gb(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function ul(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ce(t.group));
}
function ev(e) {
  const t = e.controls;
  if (!t || no()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Ub * bd(l, oe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function kd(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ce(e.purge), e.purge = null);
}
function tv(e) {
  if (!e.plate || !e.plateSize || no()) return !1;
  const [t, n] = e.plateSize, i = pb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * bd(a / sl, oe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - sl - Wb;
    if (r.opacity = c <= 0 ? ol : ol * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    kd(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function dl(e, t, n) {
  !t || n.current || (n.current = tv(e));
}
function sn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function nv(e) {
  if (sn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || vn(t.name) || t.name === "target"))
        for (const n of Lb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Zt(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Gr, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Gr, e.render();
    return;
  }
  e.writers.length || nv(e);
  const n = yd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = jb[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new re()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new re()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Jt(e, t, n, i, r) {
  for (const a of e.marks.children) Ce(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = Vb(a.face, a.severity, e.plane, ke);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = fb, d.add(Fb(a.face, e.plane, ke))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Bb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      ke
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Ib(a.line, a.at, s, e.plane, ke);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Ob(r, s, e.plane, ke);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function fl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Nd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) Js(n.name) && (n.visible = t);
}
function iv(e) {
  const t = new Wt();
  for (const n of e.children) {
    if (!n.isMesh || vn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const rv = 10;
function sv(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((N) => N !== s), l = t.min.toArray(), c = t.max.toArray(), d = (N) => {
    const D = e.localToWorld(new re(N[0], N[1], N[2])).project(i);
    return { x: (D.x + 1) / 2 * r, y: (1 - D.y) / 2 * o, z: D.z, world: e.localToWorld(new re(N[0], N[1], N[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const N of [l, c])
    for (const D of [l, c]) {
      const M = (_) => {
        const G = [0, 0, 0];
        return G[s] = _[s], G[a[0]] = N[a[0]], G[a[1]] = D[a[1]], G;
      }, T = d(M(l)), C = d(M(c)), P = d(M(l.map((_, G) => (_ + c[G]) / 2)));
      if (P.z > 1) continue;
      const w = n === "z" ? P.x : D === l ? -P.world.distanceTo(i.position) : -1 / 0;
      (!h || w > h.score) && (h = { a: T, b: C, mid: P, score: w });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const y = Math.hypot(m, x);
  if (!p || y < 1) return null;
  m /= y, x /= y, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let v = h.mid.x - f.x, k = h.mid.y - f.y;
  const b = Math.hypot(v, k) || 1;
  return v /= b, k /= b, {
    edge: [h.mid.x, h.mid.y],
    out: [v, k],
    dir: [m, x],
    pxPerMm: y / p
  };
}
function v2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [y, v] = V(!1), k = y || !!e.gridfinity, b = I(null), N = I(null), D = I(null), M = I(null), T = I(e);
  T.current = e;
  const C = I(!1), P = I([]), w = I([]), _ = I(null), G = e.anchors ?? [], $ = e.sizes ?? [], te = [...G.map((S) => `${S.key}@${S.point.join(",")}`), ...$.map((S) => `${S.key}@${S.axis}`)].join("|");
  U(() => {
    N.current?.render();
  }, [te]), U(() => {
    const S = b.current;
    if (!S) return;
    const E = new df();
    E.background = new uo(Wr().stage);
    const R = new ff(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const A = new Ut(), B = new Ut();
    A.add(B), E.add(A);
    for (const ie of hb()) E.add(ie);
    const X = Rb();
    E.add(X);
    const L = {
      renderer: null,
      scene: E,
      camera: R,
      controls: null,
      plane: new hf(new re(0, 0, -1), Gr),
      root: A,
      marks: B,
      cap: X,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: rl,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new re(), added: 0 },
      box: new Wt(),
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
      },
      localBox: null
    };
    N.current = L, S.__nurbViewer = L;
    const ce = document.createElement("canvas");
    ce.addEventListener("webglcontextrestored", (ie) => {
      L.renderer?.getContext().isContextLost() ? ie.stopImmediatePropagation() : L.render();
    });
    try {
      L.renderer = new mf({ canvas: ce, antialias: !0, stencil: !0 });
    } catch {
      S.setAttribute("data-nogl", "");
    }
    const Fe = L.renderer?.domElement ?? null;
    L.renderer && Fe && (L.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), L.renderer.localClippingEnabled = !0, Fe.className = "block h-full w-full", S.appendChild(Fe), L.controls = new yf(R, Fe), L.controls.enableDamping = !0, L.controls.dampingFactor = 0.0533);
    const Xe = () => {
      if (L.raf = 0, !L.renderer || !L.controls) return;
      const ie = L.controls.update();
      ie || Xb(L), L.renderer.render(E, R), L.place(), ie && L.render();
    };
    L.place = () => {
      const ie = L.part?.children.find((Se) => Se.isMesh && !vn(Se.name));
      for (const [Se, we] of (T.current.anchors ?? []).entries()) {
        const ue = P.current[Se];
        if (!ue) continue;
        const Ve = ie ? ie.localToWorld(new re(...we.point)).project(R) : null;
        if (!Ve || Ve.z > 1 || L.explode) {
          ue.style.visibility = "hidden";
          continue;
        }
        const At = (Ve.x + 1) / 2 * L.lastW, Mt = At > L.lastW - Hb;
        ue.toggleAttribute("data-flip", Mt), ue.style.visibility = "visible", ue.style.transform = `translate(${At}px, ${(1 - Ve.y) / 2 * L.lastH}px)${Mt ? " translateX(-100%)" : ""}`;
      }
      for (const [Se, we] of (T.current.sizes ?? []).entries()) {
        const ue = w.current[Se];
        if (!ue) continue;
        const Ve = ie && L.localBox && !L.explode ? sv(ie, L.localBox, we.axis, R, L.lastW, L.lastH) : null;
        if (!Ve) {
          ue.style.visibility = "hidden";
          continue;
        }
        ue.style.visibility = "visible", ue.dataset.dx = String(Ve.dir[0]), ue.dataset.dy = String(Ve.dir[1]), ue.dataset.pxMm = String(Ve.pxPerMm);
        const [At, Mt] = Ve.out, oo = ue.offsetWidth / 2, ao = ue.offsetHeight / 2, lo = rv + Math.min(At ? oo / Math.abs(At) : 1 / 0, Mt ? ao / Math.abs(Mt) : 1 / 0);
        ue.style.transform = `translate(${Ve.edge[0] + At * lo - oo}px, ${Ve.edge[1] + Mt * lo - ao}px)`;
      }
    }, L.render = () => {
      !L.renderer || L.raf || (L.raf = requestAnimationFrame(Xe));
    };
    const ot = (ie, Se) => {
      const we = Math.floor(ie), ue = Math.floor(Se);
      !we || !ue || we === L.lastW && ue === L.lastH || (L.lastW = we, L.lastH = ue, L.renderer?.setSize(we, ue, !1), R.aspect = we / ue, R.updateProjectionMatrix(), L.render());
    }, Te = new ResizeObserver((ie) => {
      const Se = ie[ie.length - 1].contentRect;
      ot(Se.width, Se.height);
    });
    Te.observe(S), ot(S.clientWidth, S.clientHeight);
    const ze = () => {
      L.render(), !L.quiet && (L.camTimer && clearTimeout(L.camTimer), L.camTimer = setTimeout(() => {
        const ie = T.current.onCamera;
        !ie || !L.controls || ie({
          position: L.camera.position.toArray(),
          target: L.controls.target.toArray()
        });
      }, 250));
    };
    L.controls?.addEventListener("change", ze);
    const ge = new MutationObserver(() => {
      E.background = new uo(Wr().stage), L.plateSize && Pt(L, L.plateSize), L.render();
    });
    return ge.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      ge.disconnect(), Te.disconnect(), L.raf && cancelAnimationFrame(L.raf), L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.camTimer && clearTimeout(L.camTimer), L.generation++, L.targetGeneration++, L.controls?.removeEventListener("change", ze), L.controls?.dispose(), sn(L), kd(L);
      for (const ie of B.children) Ce(ie);
      ul(L), L.part && Ce(L.part), L.ghost && (L.ghost.geometry.dispose(), L.ghost.material.dispose()), L.plate && Ce(L.plate), Ce(X), L.renderer?.setAnimationLoop(null), L.renderer?.forceContextLoss(), L.renderer?.dispose(), Fe?.remove(), delete S.__nurbViewer, N.current = null;
    };
  }, []), U(() => {
    const S = N.current;
    if (!S || !S.controls) return;
    const E = ++S.generation;
    ul(S);
    const R = () => {
      S.part && (S.root.remove(S.part), S.ghost && S.part.remove(S.ghost), Ce(S.part), S.part = null, S.localBox = null);
    };
    if (!t) {
      R(), W(S, null), S.pieces = 0, T.current.onPieces?.(0), Pt(S, T.current.bed), sn(S), Jt(S, [], null, null), Zt(S, T.current.section);
      return;
    }
    new fo().loadAsync(t).then((A) => {
      if (E !== S.generation) {
        Ce(A.scene);
        return;
      }
      const B = kb(A.scene, S.plane, ke);
      if (S.loaded = E, !B.children.length) {
        R(), Ce(B), sn(S), Jt(S, [], null, null), Zt(S, T.current.section);
        return;
      }
      const X = S.part;
      X && S.ghost && X.remove(S.ghost), S.ghost && B.add(S.ghost), fl(B, T.current.scenery ?? !0), S.hardware = T.current.hardware ?? !0, S.root.add(B), S.part = B, S.localBox = iv(B), W(S, null), S.pieces = Nb(B), cl(S, T.current.camera), rr(S, T.current.explode ?? 0, T.current.up), T.current.onPieces?.(S.pieces), Pt(S, T.current.bed), dl(S, T.current.purge, C), M.current = T.current.camera ?? null, sn(S), Zt(S, T.current.section), Jt(S, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges, T.current.measure), X && (T.current.instantSwap || no()) ? (S.root.remove(X), Ce(X)) : X && (S.fading = {
        group: X,
        cancel: Gb(X, B, {
          seconds: Q.settle,
          render: S.render,
          onDone: () => {
            S.fading = null, S.root.remove(X), Ce(X), S.render();
          }
        })
      }), S.render();
    }).catch((A) => {
      E === S.generation && console.warn(`ViewerIsland: could not load ${t}`, A);
    });
  }, [t]);
  const j = (i ?? [0, 0, 0]).join(",");
  U(() => {
    const S = N.current;
    if (!S || !S.controls) return;
    const E = ++S.targetGeneration;
    if (S.ghost && (S.ghost.parent?.remove(S.ghost), S.ghost.geometry.dispose(), S.ghost.material.dispose(), S.ghost = null), !n) {
      S.render();
      return;
    }
    new fo().loadAsync(n).then((R) => {
      if (E !== S.targetGeneration) {
        Ce(R.scene);
        return;
      }
      const A = qb(R.scene);
      if (!A) return;
      A.attributes.normal || A.computeVertexNormals();
      const B = new qe(
        A,
        new Jr({
          color: ke.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: es,
          clippingPlanes: [S.plane]
        })
      );
      B.name = "target";
      const X = j.split(",").map(Number);
      B.position.set(X[0], X[1], X[2]), S.ghost = B, S.part?.add(B), S.render();
    }).catch(() => {
    });
  }, [n, j]), U(() => {
    const S = N.current;
    !S || S.loaded !== S.generation || Jt(S, r ?? [], o, s, a);
  }, [r, o, s, a]), U(() => {
    const S = N.current;
    S && (fl(S.part, e.scenery ?? !0), S.render());
  }, [e.scenery]), U(() => {
    const S = N.current;
    S && (S.hardware = e.hardware ?? !0, Nd(S), S.render());
  }, [e.hardware]), U(() => {
    const S = N.current;
    S && (Pt(S, l), S.render());
  }, [l?.[0], l?.[1], !l]);
  const J = I(h);
  U(() => {
    const S = N.current, E = J.current;
    J.current = h, !(!S || h === void 0 || h === E) && ev(S);
  }, [h]), U(() => {
    const S = N.current;
    S && dl(S, p, C);
  }, [p, l?.[0], l?.[1]]), U(() => {
    let S = null;
    const E = () => {
      v(!0), S && clearTimeout(S), S = setTimeout(() => v(!1), _b);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), S && clearTimeout(S);
    };
  }, []), U(() => {
    const S = N.current;
    S && (S.pitch = k ? zb : rl, Pt(S, T.current.bed), S.render());
  }, [k]);
  const Z = (c ?? [0, 0, 1]).join(",");
  U(() => {
    const S = N.current;
    if (!S) return;
    const E = new re(...Z.split(",").map(Number)).normalize();
    S.root.quaternion.setFromUnitVectors(E, new re(0, 0, 1)), S.root.updateMatrixWorld(!0), S.part && (cl(S, T.current.camera), rr(S, S.explode, T.current.up), Pt(S, T.current.bed), Zt(S, T.current.section), Jt(S, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges, T.current.measure)), S.render();
  }, [Z]), U(() => {
    const S = N.current;
    S && Zt(S, d);
  }, [d]), U(() => {
    const S = N.current;
    S && rr(S, m ?? 0, T.current.up);
  }, [m]);
  const K = !!e.onPick;
  U(() => {
    const S = N.current;
    S && K && W(S, null);
  }, [K]), U(() => {
    const S = N.current;
    if (!S || !S.part || !f || Kb(f, M.current)) return;
    M.current = f, S.quiet = !0;
    const E = vd(S, f, S.box);
    S.quiet = !1, E && S.render();
  }, [f]);
  const F = (S, E) => {
    const R = b.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const A = new pf();
    return A.setFromCamera(
      new gf((S.clientX - R.left) / R.width * 2 - 1, -((S.clientY - R.top) / R.height) * 2 + 1),
      E.camera
    ), A;
  }, W = (S, E, R) => {
    const A = _.current, B = b.current?.getBoundingClientRect();
    A && B && E && R ? (A.textContent = `Open ${Be(E)}`, A.style.transform = `translate(${R.clientX - B.left + 14}px, ${R.clientY - B.top + 14}px)`, A.style.visibility = "visible") : A && (A.style.visibility = "hidden"), b.current && (b.current.style.cursor = E ? "pointer" : ""), !(E === S.lit || !S.part) && (S.lit = E, Eb(S.part, E), S.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: b,
      className: O("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onPointerDown: (S) => {
        D.current = [S.clientX, S.clientY];
      },
      onPointerMove: (S) => {
        const E = N.current, { onPiece: R, onPick: A } = T.current;
        if (!E?.part || !E.pieces || !R || A || S.buttons) return;
        const B = F(S, E);
        W(E, B ? nl(E.part, B, E.plane, E.cutting) : null, S);
      },
      onPointerLeave: () => {
        const S = N.current;
        S && W(S, null);
      },
      onPointerUp: (S) => {
        const E = D.current;
        D.current = null;
        const R = N.current, { onHighlight: A, onPick: B, onPiece: X } = T.current;
        if (!E || !R || !A && !B && !X || Math.hypot(S.clientX - E[0], S.clientY - E[1]) > 5) return;
        const L = F(S, R);
        if (!L) return;
        if (B) {
          const Xe = (R.part?.children ?? []).filter((ge) => ge.isMesh), ot = (ge) => !R.cutting || R.plane.distanceToPoint(ge.point) >= 0, Te = L.intersectObjects(Xe.filter((ge) => !vn(ge.name)), !1).find(ot), ze = Te ?? L.intersectObjects(Xe.filter((ge) => ge.name === "context" && ge.visible), !1).find(ot);
          if (ze?.face) {
            const ge = ze.object.worldToLocal(ze.point.clone()), ie = ze.face.normal;
            B({ point: [ge.x, ge.y, ge.z], normal: [ie.x, ie.y, ie.z], on: Te ? "part" : "object" });
          }
          return;
        }
        const ce = R.marks.visible ? L.intersectObjects(R.glows, !1).find((Xe) => !R.cutting || R.plane.distanceToPoint(Xe.point) >= 0) : void 0;
        if (ce) {
          A?.(ce.object.userData.finding);
          return;
        }
        const Fe = X && R.part ? nl(R.part, L, R.plane, R.cutting) : null;
        if (Fe && X) {
          W(R, null), X(Fe);
          return;
        }
        A?.(null);
      },
      children: [
        G.map((S, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              P.current[E] = R;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            children: S.node
          },
          S.key
        )),
        $.map((S, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              w.current[E] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            onWheel: (R) => b.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
            children: S.node
          },
          S.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: _,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        k && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const ov = oe.out, av = { duration: Q.settle, ease: ov }, lv = { duration: 0 };
function cv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = I("idle"), o = I(0), s = I(null), a = I(!0), l = I(e);
  l.current = e;
  const c = se(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = se(() => {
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
  return U(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function uv({ still: e }) {
  return /* @__PURE__ */ g(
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
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function hl({ d: e, extra: t }) {
  return /* @__PURE__ */ g(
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
function dv({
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
  const c = le(), { status: d, run: f, pending: h } = cv({ action: r, resetAfter: o }), p = c ? lv : av, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(uv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(hl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(hl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((y) => y.key === d) ?? m[0];
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u(
      ye,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (ct("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((y) => /* @__PURE__ */ g(
          q.span,
          {
            initial: !1,
            animate: y.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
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
function en(e) {
  return Math.round(e * 1e6) / 1e6;
}
function fv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = me(() => o.map((y) => typeof y == "number" ? { value: y } : y), [o]), l = s ?? (i - n) * 0.045, c = I(t);
  c.current = t;
  const d = me(() => a.findIndex((y) => en(y.value) === en(e)), [a, e]), f = I(d);
  f.current = d;
  const h = I(!1), p = se(
    (y) => {
      let v = -1, k = l;
      for (let b = 0; b < a.length; b += 1) {
        const N = Math.abs(y - a[b].value);
        N <= k && (k = N, v = b);
      }
      return v >= 0 ? a[v].value : n + Math.round((y - n) / r) * r;
    },
    [l, a, n, r]
  ), m = se(
    (y) => {
      const v = Number(y.target.value);
      if (!Number.isFinite(v)) return;
      const k = h.current;
      h.current = !1;
      const b = en(Math.min(i, Math.max(n, k ? v : p(v)))), N = a.findIndex((D) => en(D.value) === b);
      N >= 0 && N !== f.current && ct("tick"), b !== en(e) && c.current(b);
    },
    [a, i, n, p, e]
  ), x = se((y) => {
    (y.key.startsWith("Arrow") || y.key === "PageUp" || y.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function hv({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: O("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: O(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const mv = 9, sr = /* @__PURE__ */ new Set();
function Td(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Sd(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Td(e) };
}
function pv({ name: e, font: t, className: n, children: i }) {
  const r = I(null), [o, s] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return U(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? Sd(e, t) : void 0, children: i });
}
function gv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || sr.has(t.name) || (sr.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Td(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => sr.delete(t.name)));
}
function xv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), [d, f] = V(""), h = I(null), p = I(null), m = me(() => n.filter((C) => t.includes(C.name) || C.kind === "installed"), [n, t]), x = me(() => [...new Set(m.map((C) => C.kind))], [m]), y = m.length >= mv && x.length > 1, v = d.trim().toLowerCase(), k = m.filter((C) => (!y || !l || C.kind === l) && (!v || C.name.toLowerCase().includes(v))), b = n.find((C) => C.name === i), N = n.length > 0 && !b;
  U(() => gv(m), [m]), U(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const C = (P) => {
      h.current?.contains(P.target) || a(!1);
    };
    return document.addEventListener("pointerdown", C), () => document.removeEventListener("pointerdown", C);
  }, [s]);
  const D = (C) => r.trim() || C, M = (C) => {
    C.error || (o(C.name), a(!1), h.current?.querySelector("button")?.focus());
  }, T = (C) => {
    const P = [...p.current?.querySelectorAll('[role="option"]') ?? []], w = P.indexOf(document.activeElement);
    if (C.key === "ArrowDown" || C.key === "ArrowUp") {
      C.preventDefault();
      const _ = C.key === "ArrowDown" ? Math.min(w + 1, P.length - 1) : Math.max(w - 1, 0);
      P[_]?.focus();
    } else C.key === "Escape" && (C.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((C) => !C),
        className: O(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Sd(N ? "Standard" : i, b), children: D(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: N ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: T, children: [
      y ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (C) => f(C.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((C) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === C,
          onClick: () => c(C),
          className: O(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === C ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: C ? C[0].toUpperCase() + C.slice(1) : "All"
        },
        C ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        k.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        k.map((C, P) => {
          const w = C.name === i, _ = C.kind === "installed" && k[P - 1]?.kind !== "installed" && P > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            _ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": w,
                "aria-disabled": C.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => M(C),
                onKeyDown: (G) => {
                  (G.key === "Enter" || G.key === " ") && (G.preventDefault(), M(C));
                },
                className: O(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  C.error ? "cursor-default" : "cursor-pointer",
                  w ? "bg-raised" : !C.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(pv, { name: C.name, font: C, className: O("truncate text-xl leading-8", C.error ? "text-muted" : "text-ink"), children: D(C.name) }),
                    /* @__PURE__ */ u("span", { className: O("text-xs leading-4", w ? "font-medium text-ink-soft" : "text-muted"), children: C.error ? `${C.name} · can't be used: ${C.error}` : C.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: w ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, C.name);
        })
      ] })
    ] }) : null
  ] });
}
const Cd = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", io = 12;
function yv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Cd.includes(i)) ? null : Ln(n).every((i) => vv(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const bv = (e) => e.map((t) => t.join("")).join("/");
function Ln(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function vv(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Ad(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Ln(e);
  for (; ; ) {
    const r = i.filter((s) => s.col <= n.c1 && s.col + s.cols - 1 >= n.c0 && s.row <= n.r1 && s.row + s.rows - 1 >= n.r0), o = {
      c0: Math.min(n.c0, ...r.map((s) => s.col)),
      r0: Math.min(n.r0, ...r.map((s) => s.row)),
      c1: Math.max(n.c1, ...r.map((s) => s.col + s.cols - 1)),
      r1: Math.max(n.r1, ...r.map((s) => s.row + s.rows - 1))
    };
    if (o.c0 === n.c0 && o.r0 === n.r0 && o.c1 === n.c1 && o.r1 === n.r1) return n;
    n = o;
  }
}
function wv(e, t) {
  return Ln(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function kv(e, t) {
  const n = Ad(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function ro(e, t) {
  const n = new Set(e.flat()), i = [...Cd].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Nv(e, t) {
  const n = Ln(e).find((o) => o.name === t);
  if (!n) return e;
  const i = ro(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Tv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > io) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = ro(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Sv(e, t) {
  const n = e.length;
  if (t < 1 || t > io) return null;
  if (t <= n) return e.slice(0, t);
  const i = ro(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Cv = 256, Av = 220, _e = 4;
function Mv({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = me(() => yv(t), [t]), [l, c] = V(null), d = I(null), f = I(null);
  if (U(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], y = Math.min(Cv / m, Av / x), v = Math.round(m * y), k = Math.round(x * y), b = (v - _e) / h, N = (k - _e) / p, D = Ln(a), M = l ? Ad(a, l) : null, T = M ? wv(a, M) : [], C = T.length > 1, P = T.length === 1 && T[0].cols * T[0].rows > 1 ? T[0] : null, w = (F) => T.some((W) => W.name === F), _ = (F) => {
    const W = o?.[F];
    return W ? `${Math.round(W[0])} × ${Math.round(W[1])}` : null;
  }, G = T.length === 1 ? _(T[0].name) : null, $ = (F) => {
    if (!F) return;
    c(null);
    const W = bv(F);
    W !== t && s(W);
  }, te = (F) => {
    const W = f.current.getBoundingClientRect(), S = Math.min(h - 1, Math.max(0, Math.floor((F.clientX - W.left - _e / 2) / b))), E = Math.min(p - 1, Math.max(0, Math.floor((F.clientY - W.top - _e / 2) / N)));
    return { col: S, row: E };
  }, j = (F) => {
    if (F.button !== 0) return;
    const W = te(F), S = F.shiftKey && l ? { col: l.c0, row: l.r0 } : W;
    d.current = S, c({ c0: S.col, r0: S.row, c1: W.col, r1: W.row }), F.currentTarget.setPointerCapture?.(F.pointerId);
  }, J = (F) => {
    if (!d.current || !F.buttons) return;
    const W = te(F);
    c({ c0: d.current.col, r0: d.current.row, c1: W.col, r1: W.row });
  }, Z = () => {
    d.current = null;
  }, K = (F, W, S) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${F}`,
        disabled: W <= 1,
        onClick: () => $(S(W - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      W,
      " ",
      F
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${F}`,
        disabled: W >= io,
        onClick: () => $(S(W + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${D.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: O("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        D.length,
        " ",
        D.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: j,
          onPointerMove: J,
          onPointerUp: Z,
          onPointerCancel: Z,
          onKeyDown: (F) => {
            F.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: v + 3, height: k + 3 },
          children: D.map((F) => {
            const W = F.cols * b - _e, S = F.rows * N - _e, E = _(F.name), R = E && W >= E.length * 6 + 8 && S >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": w(F.name),
                "aria-label": E ? `Compartment ${E} mm` : `Compartment ${F.cols} by ${F.rows} ${F.cols * F.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (A) => {
                  if (A.key !== "Enter" && A.key !== " ") return;
                  A.preventDefault();
                  const B = { c0: F.col, r0: F.row, c1: F.col + F.cols - 1, r1: F.row + F.rows - 1 };
                  c(A.shiftKey && l ? { c0: Math.min(l.c0, B.c0), r0: Math.min(l.r0, B.r0), c1: Math.max(l.c1, B.c1), r1: Math.max(l.r1, B.r1) } : B);
                },
                className: O(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  w(F.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: _e / 2 + F.col * b + _e / 2,
                  top: _e / 2 + F.row * N + _e / 2,
                  width: W,
                  height: S
                },
                children: R ? E : null
              },
              F.name
            );
          })
        }
      ),
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !C,
          onClick: () => M && $(kv(a, M)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            C ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: C ? `Join ${T.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !P,
          onClick: () => P && $(Nv(a, P.name)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            P ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      K("across", h, (F) => Tv(a, F)),
      K("deep", p, (F) => Sv(a, F))
    ] }),
    G ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    M ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Md = oe.out, Pd = 2.5, Un = 20, Pv = 10;
function Ev({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [o, s] = V("idle"), a = I("idle"), l = I(!1), c = I(0), d = I(0), f = I(0), h = I(null), p = I(e);
  p.current = e;
  const m = se((b) => {
    a.current = b, s(b);
  }, []), x = se(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), y = se(
    (b) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = b ?? null, l.current = !0, m("holding"), ct("press"), f.current)) return;
      d.current = performance.now();
      const N = (D) => {
        const M = Math.min(64, D - d.current);
        if (d.current = D, c.current += l.current ? M : -M * Pd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Un), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const T = Math.min(Un, Math.floor(c.current / t * Un));
        r((C) => C === T ? C : T), f.current = requestAnimationFrame(N);
      };
      f.current = requestAnimationFrame(N);
    },
    [n, t, m]
  ), v = se(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return U(() => {
    const b = () => v(), N = () => {
      document.hidden && v();
    };
    return window.addEventListener("blur", b), document.addEventListener("visibilitychange", N), () => {
      window.removeEventListener("blur", b), document.removeEventListener("visibilitychange", N), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [v]), { bind: {
    onPointerDown: (b) => {
      b.pointerType === "mouse" && b.button !== 0 || (b.currentTarget.setPointerCapture?.(b.pointerId), y({ x: b.clientX, y: b.clientY }));
    },
    onPointerMove: (b) => {
      const N = h.current;
      a.current !== "holding" || !N || Math.hypot(b.clientX - N.x, b.clientY - N.y) > Pv && v();
    },
    onPointerUp: v,
    onPointerCancel: v,
    onPointerLeave: v,
    onKeyDown: (b) => {
      if (b.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (b.preventDefault(), x());
        return;
      }
      b.repeat || (b.key === " " || b.key === "Enter") && (b.preventDefault(), y());
    },
    onKeyUp: (b) => {
      (b.key === " " || b.key === "Enter") && v();
    },
    onBlur: v,
    onClick: (b) => b.preventDefault(),
    onContextMenu: (b) => b.preventDefault()
  }, phase: o, progress: i / Un, reset: x };
}
function Dv({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = Ev({ onConfirm: i, holdMs: n, disabled: o }), d = le(), f = Re(), h = l === "committed", p = Math.round(n / 100) / 10, m = Lu(0), x = J0(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return U(() => {
    if (!h) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [h, c]), U(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const k = Ji(m, 1, { duration: Q.tick, ease: "linear" });
      return () => k.stop();
    }
    const y = m.get();
    if (l === "holding") {
      const k = Ji(m, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => k.stop();
    }
    const v = Ji(m, 0, { duration: n * y / Pd / 1e3, ease: Md });
    return () => v.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    ye,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(ml, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(ml, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function ml({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: Md };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      q.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      q.span,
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
const Lv = oe.out;
function Rv({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = I(null), a = I(null);
  return U(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    q.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Q.settle, ease: Lv },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ye, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(Dv, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(ye, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const Vv = oe.out;
function so({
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
  const [p, m] = V(!1), [x, y] = V(""), [v, k] = V(), b = I(null), N = I(null), D = I(null), M = Re(), T = I(f);
  T.current = f, U(() => {
    T.current?.(p), p || y("");
  }, [p]);
  const C = x.trim().toLowerCase(), P = C ? t.filter((w) => typeof w.label == "string" && w.label.toLowerCase().includes(C)) : t;
  return qt(() => {
    if (!p || !l) return;
    const w = D.current?.getBoundingClientRect();
    w && k({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - w.top + 4 } : { top: w.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - w.right } : { left: w.left }
    });
  }, [p, l, n, i]), U(() => {
    if (!p) return;
    const w = (G) => {
      const $ = G.target;
      !b.current?.contains($) && !N.current?.contains($) && m(!1);
    }, _ = (G) => {
      G.key === "Escape" && (m(!1), D.current?.focus());
    };
    return document.addEventListener("pointerdown", w), document.addEventListener("keydown", _), () => {
      document.removeEventListener("pointerdown", w), document.removeEventListener("keydown", _);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: b, className: O("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: D,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": M,
        disabled: c,
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), m((_) => !_);
        },
        onKeyDown: (w) => w.stopPropagation(),
        className: O(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    Rd(
      l,
      /* @__PURE__ */ u(ve, { children: p ? /* @__PURE__ */ g(
        Ld,
        {
          id: M,
          ref: N,
          style: l ? v ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: O(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ g("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Fv,
                  value: x,
                  onChange: (w) => y(w.target.value),
                  onKeyDown: (w) => {
                    w.key === "Enter" && P[0] && (P[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && P.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Dd,
              {
                items: P,
                onPick: (w) => {
                  w.onSelect(), w.keepOpen || m(!1);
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
function Ed() {
  const [e, t] = V(null), [n, i] = V(), r = I(null), o = Re();
  qt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), U(() => {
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
  }, a = Rd(
    !0,
    /* @__PURE__ */ u(ve, { children: e ? /* @__PURE__ */ u(
      Ld,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Dd,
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
function Dd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(Y, { children: e.map((i, r) => /* @__PURE__ */ g(Qr, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(Y, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
    ] }) : null,
    /* @__PURE__ */ g(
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
        className: O(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(H, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(H, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Ld({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = _g();
  return /* @__PURE__ */ u(
    q.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: Vv },
      style: n,
      className: i,
      children: r
    }
  );
}
function Fv(e) {
  e?.focus({ preventScroll: !0 });
}
function Rd(e, t) {
  return e && typeof document < "u" ? Ol(t, document.body) : t;
}
function w2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = V(null);
  if (e.length === 0) return null;
  const a = t?.name ?? (n ? "Not saved" : "Defaults"), l = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((c) => ({
      label: c.name,
      checked: t?.name === c.name,
      title: c.dropped.length ? `Saved with ${c.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(c)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => s(t.name) }] : []
  ];
  return /* @__PURE__ */ g(Y, { children: [
    o ? /* @__PURE__ */ u(
      Rv,
      {
        title: `Delete ${o}?`,
        onCancel: () => s(null),
        onConfirm: () => {
          r(o), s(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(
      so,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ u("span", { className: O("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function Iv({ variants: e, onSave: t, onDone: n }) {
  const [i, r] = V(""), [o, s] = V(!1), [a, l] = V(null), c = i.trim(), d = e.some((h) => h.name === c), f = async (h) => {
    if (h.preventDefault(), !(!c || o)) {
      s(!0), l(null);
      try {
        await t(c), n();
      } catch (p) {
        l(p instanceof Error ? p.message : "That variant did not save."), s(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { className: "flex flex-col gap-1.5", onSubmit: (h) => {
    f(h);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "mono-caption text-accent-ink [letter-spacing:0.12em]", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "input",
        {
          id: "variant-name",
          autoFocus: !0,
          value: i,
          maxLength: 40,
          placeholder: "0.6 nozzle, Large, PETG",
          onChange: (h) => r(h.target.value),
          onKeyDown: (h) => {
            h.key === "Escape" && n();
          },
          className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-ground px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "submit",
          disabled: !c || o,
          className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: o ? "Saving" : d ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { className: O("flex-1 text-xs leading-4", a ? "text-fail" : "text-ink-soft"), children: a ?? (d ? `${c} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function Ov(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Fd(e));
  return { lo: Gt(Math.floor(n / r) * r, r), hi: Gt(Math.ceil(i / r) * r, r), step: r };
}
function Vd(e, t) {
  const n = Ov(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Fd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Gt(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Bv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function gi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Bv.has(e.kind);
}
const or = 200;
function $v(e, t) {
  const n = {};
  for (const i of e) {
    if (!gi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function k2(e, t, n, i) {
  const r = e.filter(gi), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const jv = /wall|thickness|lip|rim|shell/;
function zv(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Vd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (jv.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Gt(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Gt(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const pl = "More";
function _v(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(pl, [...t.get(pl) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const Kr = oe.out, gl = "mm", xl = 4, Uv = 60, yl = 6;
function Et(e, t, n) {
  return String(t ? Math.round(e) : Gt(e, n));
}
function Wv(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ae(e) {
  return e.replace(/_/g, " ");
}
function Wn({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Hv({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = le(), s = Re();
  return /* @__PURE__ */ g("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        "aria-expanded": t,
        "aria-controls": s,
        onClick: i,
        className: "chrome flex h-9 w-full items-center gap-2 px-4 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { className: "mono-caption min-w-0 truncate text-ink-soft [letter-spacing:0.12em]", children: e.name }),
          n && !t ? /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent", children: /* @__PURE__ */ u("span", { className: "sr-only", children: ", has changes" }) }) : null,
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-caption text-faint tabular-nums", children: e.params.length }),
          /* @__PURE__ */ u("span", { className: O("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(ve, { initial: !1, children: t ? /* @__PURE__ */ u(
      q.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Q.settle, ease: Kr },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Ct({ param: e, onReset: t }) {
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
function bl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Vd(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -Fd(n)), [p, m] = V(() => Et(n, l, h)), x = I(!1);
  if (!x.current) {
    const E = Et(n, l, h);
    E !== p && m(E);
  }
  const y = le(), v = me(
    () => zv(t, r, o, s),
    [t, r, o, s]
  ), k = fv({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: v,
    pull: (f - d) * 0.045
  }), [b, N] = V(null), [D, M] = V(0);
  U(() => {
    if (!b) return;
    M(b.end === "max" ? 3 : -3);
    const E = setTimeout(() => M(0), y ? 0 : Q.tick * 1e3), R = setTimeout(() => N(null), 1200);
    return () => {
      clearTimeout(E), clearTimeout(R);
    };
  }, [b, y]);
  const T = (E) => N({ end: E }), C = (E) => {
    if (l) {
      a(Math.round(Number(E.target.value)));
      return;
    }
    k.onChange(E);
  }, P = I(!1), w = I(!1), _ = (E) => {
    E.button === 0 && (P.current = !0, w.current = !1);
  }, G = (E) => {
    if (!P.current) return;
    const R = E.currentTarget.getBoundingClientRect(), A = E.clientX > R.right + yl ? "max" : E.clientX < R.left - yl ? "min" : null;
    if (!A) {
      w.current = !1;
      return;
    }
    w.current || (A === "max" && n >= f ? (w.current = !0, T("max")) : A === "min" && n <= d && (w.current = !0, T("min")));
  }, $ = () => {
    P.current = !1, w.current = !1;
  }, te = (E) => {
    const R = E.key === "ArrowRight" || E.key === "ArrowUp" || E.key === "PageUp", A = E.key === "ArrowLeft" || E.key === "ArrowDown" || E.key === "PageDown";
    R && n >= f ? T("max") : A && n <= d && T("min"), k.onKeyDown(E);
  }, j = () => {
    x.current = !1;
    const E = Number(p), R = l ? Math.round(E) : E;
    if (p.trim() === "" || !Number.isFinite(E) || R === n) {
      m(Et(n, l, h));
      return;
    }
    a(R);
  }, J = (E, R, A) => {
    const B = l ? Math.round(E + R * A) : Gt(E + R * A, A);
    return B !== n && a(B), B;
  }, Z = I(null), K = I(0), F = (E) => {
    E.button === 0 && (Z.current = { x: E.clientX, from: n, step: h, scrubbing: !1 });
  }, W = (E) => {
    const R = Z.current;
    if (!R) return;
    const A = E.clientX - R.x;
    if (!R.scrubbing) {
      if (Math.abs(A) < xl) return;
      R.scrubbing = !0, E.currentTarget.setPointerCapture?.(E.pointerId);
    }
    const B = n;
    if (J(R.from, Math.round(A / xl), R.step) === B) return;
    const L = Date.now();
    L - K.current >= Uv && (K.current = L, ct("tick"));
  }, S = (E) => {
    const R = Z.current;
    Z.current = null, R?.scrubbing && E.currentTarget.hasPointerCapture?.(E.pointerId) && E.currentTarget.releasePointerCapture(E.pointerId);
  };
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Ct, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        k.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: k.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: p,
            onChange: (E) => {
              x.current = !0, m(E.target.value);
            },
            onBlur: j,
            onPointerDown: F,
            onPointerMove: W,
            onPointerUp: S,
            onPointerCancel: S,
            onKeyDown: (E) => {
              if (E.key === "Enter" && j(), E.key === "Escape") {
                const R = Z.current;
                Z.current = null, x.current = !1, R?.scrubbing ? a(R.from) : m(Et(n, l, h));
              }
              (E.key === "ArrowUp" || E.key === "ArrowDown") && (E.preventDefault(), J(n, (E.key === "ArrowUp" ? 1 : -1) * (E.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: O(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ g(
      q.div,
      {
        className: "relative",
        animate: { x: D },
        transition: { duration: y ? 0 : Q.tick, ease: Kr },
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
              onKeyDown: te,
              onPointerDown: _,
              onPointerMove: G,
              onPointerUp: $,
              onPointerCancel: $,
              onLostPointerCapture: $,
              "aria-label": Ae(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(hv, { detents: k.detents, min: d, max: f, activeDetent: k.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(ve, { children: b ? /* @__PURE__ */ u(
      q.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: y ? 0 : Q.settle, ease: Kr },
        className: "mono-caption text-accent-ink",
        children: b.end === "max" ? `${Et(f, l, h)} ${gl} · widest this will go` : `${Et(d, l, h)} ${gl} · thinnest this will go`
      }
    ) : null })
  ] });
}
function vl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Ae(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(Ct, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Ae(t.name),
        onClick: () => r(!n),
        className: O(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: O(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function wl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = I(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Ct, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > or * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        or
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: or,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: O(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function kl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Ae(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(Ct, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(xv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((d, f) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": d === n,
            onClick: () => r(d),
            className: O(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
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
const Nl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Tl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Nl.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Ct, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Nl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: O(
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
          className: O(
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
              "aria-label": `${Ae(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function Sl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), d = r?.kept ?? [], f = I(o);
  f.current = o;
  const h = I(!0);
  U(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const y = x.target.files?.[0];
    if (x.target.value = "", !(!y || !r)) {
      a(!0), c(null);
      try {
        const v = await r.onAdd(y);
        h.current && f.current(v);
      } catch (v) {
        h.current && c(`${y.name} was not added: ${v instanceof Error ? v.message : String(v)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ae(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Ct, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Ae(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Ae(x.name),
          title: Ae(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: O(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            x.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: x.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        x.name
      )),
      r ? /* @__PURE__ */ g(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: O(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(H, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: s,
                onChange: (x) => {
                  p(x);
                },
                "aria-label": `${Ae(t.name)}, add a logo or drawing`,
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
const Gv = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function N2({
  params: e,
  measurements: t,
  nozzle: n,
  values: i,
  onChange: r,
  onRelease: o,
  onApply: s,
  building: a,
  applying: l,
  stats: c,
  error: d,
  note: f,
  artwork: h,
  onSuggestColors: p,
  onChooseJoint: m,
  variants: x = [],
  onSaveVariant: y,
  fonts: v
}) {
  const k = me(() => e.filter(gi), [e]), b = me(() => e.filter((A) => !gi(A)), [e]), { lead: N, folds: D } = me(() => _v(k), [k]), M = N.filter((A) => A.kind === "bool"), T = N.filter((A) => A.kind === "int" || A.kind === "float"), C = [
    ...N.filter((A) => A.kind === "layout"),
    ...N.filter((A) => A.kind === "artwork"),
    ...N.filter((A) => A.kind === "str"),
    ...N.filter((A) => A.kind === "choice")
  ], P = N.filter((A) => A.kind === "color"), [w, _] = V({}), G = (A) => w[A] ?? N.length === 0, $ = k.find((A) => A.kind === "str" && A.name === "text") ?? k.find((A) => A.kind === "str"), te = $ ? String(i[$.name] ?? $.default) : "", j = me(() => $v(e, i), [e, i]), J = Object.keys(j).length, [Z, K] = V(!1);
  Z && J === 0 && K(!1);
  const F = Re(), W = (A, B) => {
    r({ ...i, [A]: B });
  }, S = c?.size_mm ? [c.size_mm[0], c.size_mm[1]] : null, E = (A, B) => {
    const X = String(i[A.name] ?? A.default);
    return /* @__PURE__ */ u(
      Mv,
      {
        param: A,
        value: X,
        dirty: B,
        footprint: S,
        sizes: c?.compartments?.find((L) => L.layout === X)?.cells ?? null,
        reset: B ? /* @__PURE__ */ u(Ct, { param: A, onReset: () => W(A.name, A.default) }) : null,
        onValue: (L) => W(A.name, L)
      },
      A.name
    );
  }, R = (A) => {
    const B = { id: `${F}${A.name}`, param: A, dirty: A.name in j }, X = i[A.name] ?? A.default;
    if (A.kind === "bool") return /* @__PURE__ */ u(vl, { ...B, value: X, onValue: (ce) => W(A.name, ce) }, A.name);
    if (A.kind === "int" || A.kind === "float")
      return /* @__PURE__ */ u(
        bl,
        {
          ...B,
          value: X,
          measurements: t,
          nozzle: n,
          onValue: (ce) => W(A.name, ce)
        },
        A.name
      );
    if (A.kind === "choice")
      return /* @__PURE__ */ u(kl, { ...B, value: String(X), onValue: (ce) => W(A.name, ce), fonts: v, sample: te }, A.name);
    if (A.kind === "artwork")
      return /* @__PURE__ */ u(Sl, { ...B, value: String(X), source: h, onValue: (ce) => W(A.name, ce) }, A.name);
    if (A.kind === "layout") return E(A, B.dirty);
    const L = A.kind === "str" ? wl : Tl;
    return /* @__PURE__ */ u(L, { ...B, value: String(X), onValue: (ce) => W(A.name, ce) }, A.name);
  };
  return k.length === 0 && !p ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    d ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: d }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3",
        onPointerUp: (A) => {
          A.target instanceof HTMLInputElement && A.target.type === "range" && o?.();
        },
        children: [
          b.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(Wn, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: b.map((A) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: A.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ae(A.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[A.name] ?? A.default) })
            ] }, A.name)) })
          ] }) : null,
          C.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(Wn, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: C.map((A) => {
              const B = {
                id: `${F}${A.name}`,
                param: A,
                value: String(i[A.name] ?? A.default),
                dirty: A.name in j,
                onValue: (X) => W(A.name, X)
              };
              return A.kind === "artwork" ? /* @__PURE__ */ u(Sl, { ...B, source: h }, A.name) : A.kind === "layout" ? E(A, B.dirty) : A.kind === "str" ? /* @__PURE__ */ u(wl, { ...B }, A.name) : /* @__PURE__ */ u(kl, { ...B, fonts: v, sample: te }, A.name);
            }) })
          ] }) : null,
          P.length > 0 || p ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(Wn, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              P.map((A) => /* @__PURE__ */ u(
                Tl,
                {
                  id: `${F}${A.name}`,
                  param: A,
                  value: String(i[A.name] ?? A.default),
                  dirty: A.name in j,
                  onValue: (B) => W(A.name, B)
                },
                A.name
              )),
              p ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => p(P.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(H, { name: "chat" }),
                    P.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          M.length + T.length > 0 ? /* @__PURE__ */ u(Wn, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            M.map((A) => /* @__PURE__ */ u(
              vl,
              {
                id: `${F}${A.name}`,
                param: A,
                value: i[A.name] ?? A.default,
                dirty: A.name in j,
                onValue: (B) => W(A.name, B)
              },
              A.name
            )),
            T.map((A) => /* @__PURE__ */ u(
              bl,
              {
                id: `${F}${A.name}`,
                param: A,
                value: i[A.name] ?? A.default,
                dirty: A.name in j,
                measurements: t,
                nozzle: n,
                onValue: (B) => W(A.name, B)
              },
              A.name
            ))
          ] }),
          D.length > 0 ? /* @__PURE__ */ u("div", { className: O(N.length > 0 || b.length > 0 ? "mt-4" : "mt-1"), children: D.map((A) => /* @__PURE__ */ u(
            Hv,
            {
              fold: A,
              open: G(A.name),
              changed: A.params.some((B) => B.name in j),
              onToggle: () => _((B) => ({ ...B, [A.name]: !G(A.name) })),
              children: A.params.map(R)
            },
            A.name
          )) }) : null
        ]
      }
    ),
    c?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        c.size_mm.map((A) => Math.round(A * 10) / 10).join(" × "),
        " mm",
        c.pieces && c.pieces > 1 ? ` · prints in ${c.pieces} pieces` : null,
        c.pieces && c.pieces > 1 && c.joint ? `, ${Gv[c.joint]}` : null,
        a ? " · rebuilding" : null
      ] }),
      c.pieces && c.pieces > 1 && c.joint && m && !e.some((A) => A.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: m,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(H, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      c.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          Wv(c.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        role: "status",
        className: f ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: f
      }
    ),
    J > 0 && Z && y ? /* @__PURE__ */ u("div", { className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      Iv,
      {
        variants: x,
        onSave: y,
        onDone: () => K(!1)
      }
    ) }) : J > 0 ? /* @__PURE__ */ g("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          J,
          " ",
          J === 1 ? "change" : "changes"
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
        dv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: l,
          onAction: () => s(j)
        }
      ) }),
      y ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => K(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const Id = Zr(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = V(null), f = se(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return qt(f, [f]), U(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Ol(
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
}), Od = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function Kv(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Bd = "nurb.exportFormat";
function qv() {
  try {
    const e = localStorage.getItem(Bd);
    if (Od.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function T2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = V(qv), [l, c] = V(!1), [d, f] = V(null), [h, p] = V(null), m = I(null), x = I(null), y = I(null), v = I(null), k = I(0), b = I({ partId: e, revision: i, runId: r });
  U(() => {
    const T = b.current;
    T.partId === e && Object.is(T.revision, i) && Object.is(T.runId, r) || (b.current = { partId: e, revision: i, runId: r }, k.current += 1, f(null), p(null));
  }, [e, i, r]), U(() => {
    if (!l) return;
    const T = (P) => {
      const w = P.target;
      m.current?.contains(w) || v.current?.contains(w) || c(!1);
    }, C = (P) => {
      if (P.key === "Escape") {
        c(!1), x.current?.focus();
        return;
      }
      if (P.key !== "ArrowDown" && P.key !== "ArrowUp") return;
      const w = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (w.length === 0) return;
      P.preventDefault();
      const _ = P.key === "ArrowDown" ? 1 : -1, G = w.indexOf(document.activeElement), $ = G === -1 ? _ === 1 ? 0 : w.length - 1 : (G + _ + w.length) % w.length;
      w[$].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", C);
    };
  }, [l]);
  const N = async (T, C) => {
    const P = ++k.current;
    f(T), p(null);
    try {
      await C(), P === k.current && c(!1);
    } catch (w) {
      if (P !== k.current) return;
      p(w instanceof Error ? w.message : "The export did not finish."), c(!0);
    } finally {
      P === k.current && f(null);
    }
  }, D = (T) => N(T, () => t(T)), M = (T) => {
    a(T);
    try {
      localStorage.setItem(Bd, T);
    } catch {
    }
    D(T);
  };
  return /* @__PURE__ */ g("div", { ref: m, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            D(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(H, { name: "download" }),
            d ? "Preparing…" : `Download ${s.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: x,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": l,
          "aria-label": "Choose file type",
          title: "Choose file type",
          onClick: () => c((T) => !T),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ g(
      Id,
      {
        ref: v,
        anchor: x,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: xn(i) }) : null
          ] }),
          h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: y,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Od.map((T) => {
                  const C = d === T.format, P = s === T.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": P || void 0,
                      onClick: () => M(T.format),
                      className: O(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        P && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: T.format }),
                          P ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          C ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      N("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        d === "slicer" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ g(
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
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Kv(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function S2({
  folder: e,
  printers: t,
  current: n,
  defaultName: i,
  onPick: r,
  onAdd: o,
  onManage: s,
  triggerRef: a,
  onClose: l
}) {
  const c = I(null);
  return U(() => {
    const d = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ g(
    Id,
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
        /* @__PURE__ */ g("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((d) => {
          const f = d.name === n;
          return /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": f,
              onClick: () => r(d.name),
              className: O(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            d.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        s ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(H, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Ei({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ g(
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
const qr = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Dt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Hn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function C2({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = V("catalog"), [c, d] = V(""), [f, h] = V(null), [p, m] = V(""), [x, y] = V("256"), [v, k] = V("256"), [b, N] = V("256"), [D, M] = V(""), [T, C] = V(""), [P, w] = V(null);
  U(() => {
    const j = (J) => {
      J.key === "Escape" && s();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [s]);
  const _ = me(() => {
    const j = c.trim().toLowerCase(), J = j ? e.filter(
      (F) => F.label.toLowerCase().includes(j) || F.brand.toLowerCase().includes(j) || qr(F.bed).toLowerCase().includes(j)
    ) : e, Z = [], K = /* @__PURE__ */ new Map();
    for (const F of J)
      K.has(F.brand) || (K.set(F.brand, []), Z.push(F.brand)), K.get(F.brand).push(F);
    return Z.map((F) => ({ brand: F, rows: K.get(F) }));
  }, [e, c]), G = (j) => {
    j && !p.trim() && m(j.trim()), w(null), l("custom");
  }, $ = () => {
    if (!o) return;
    const j = p.trim();
    if (!j) {
      w("Give this printer a name.");
      return;
    }
    const J = [Number(x), Number(v), Number(b)];
    if (J.some((Z) => !Number.isFinite(Z) || Z < 10 || Z > 2e3)) {
      w("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    w(null), o({
      label: j,
      bed: [J[0], J[1], J[2]],
      ...D.trim() ? { slicer: D.trim() } : {},
      ...T ? { slicer_app: T } : {}
    });
  }, te = P || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (j) => j.target === j.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Ei,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Pi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  Ur,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (j) => {
                      w(null), l(j);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS OR BED SIZE",
                    value: c,
                    onChange: (j) => d(j.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(Y, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: _.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => G(c),
                    className: "chrome mono-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : _.map((j) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: j.brand }),
                j.rows.map((J) => {
                  const Z = f === J.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Z,
                      onClick: () => h(J.name),
                      className: O(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Z ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Z ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: J.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: qr(J.bed) })
                      ]
                    },
                    J.name
                  );
                })
              ] }, j.brand)) }),
              te ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => G(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(ye, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  ye,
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
            ] }) : /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (j) => {
                  j.preventDefault(), $();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Hn, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Dt,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (j) => m(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Hn, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Dt} font-mono tabular-nums`,
                              value: x,
                              onChange: (j) => y(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${Dt} font-mono tabular-nums`,
                              value: v,
                              onChange: (j) => k(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${Dt} font-mono tabular-nums`,
                              value: b,
                              onChange: (j) => N(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Hn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: Dt,
                          value: T,
                          onChange: (j) => C(j.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((j) => /* @__PURE__ */ u("option", { value: j.name, children: j.label }, j.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Hn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Dt,
                          placeholder: "e.g. Voron 2.4 300",
                          value: D,
                          onChange: (j) => M(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  te ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ye, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(ye, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const mt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", tn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function A2({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = V(l), [f, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [x, y] = V(String(e.bed[1] ?? 256)), [v, k] = V(String(e.bed[2] ?? 256)), [b, N] = V(e.slicer ?? ""), [D, M] = V(e.slicer_app ?? ""), [T, C] = V(null), [P, w] = V(l);
  U(() => {
    const $ = (te) => {
      te.key === "Escape" && a();
    };
    return window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [a]);
  const _ = () => {
    const $ = c.trim();
    if (!$) {
      C("Give this printer a name.");
      return;
    }
    const te = [Number(p), Number(x), Number(v)];
    if (te.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      C("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    C(null), w(c), o({
      ...e.id ? { name: $, nozzle: f } : { label: $ },
      bed: [te[0], te[1], te[2]],
      slicer: b.trim(),
      slicer_app: D
    });
  }, G = T || (P === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: ($) => $.target === $.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Ei,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Pi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: ($) => {
                  $.preventDefault(), _();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: tn, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: mt,
                            value: c,
                            maxLength: 80,
                            onChange: ($) => {
                              d($.target.value), C(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: tn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: mt, value: f, onChange: ($) => h($.target.value), children: e.nozzles.map(($) => /* @__PURE__ */ g("option", { value: $, children: [
                          $,
                          " mm"
                        ] }, $)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: tn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          qr(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${mt} font-mono tabular-nums`,
                              value: p,
                              onChange: ($) => m($.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${mt} font-mono tabular-nums`,
                              value: x,
                              onChange: ($) => y($.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${mt} font-mono tabular-nums`,
                              value: v,
                              onChange: ($) => k($.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: tn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: mt,
                          value: D,
                          onChange: ($) => M($.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map(($) => /* @__PURE__ */ u("option", { value: $.name, children: $.label }, $.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: tn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: mt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: b,
                          onChange: ($) => N($.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  G ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: G }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && s ? /* @__PURE__ */ u(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: s,
                        className: "chrome mono-label text-muted transition-colors hover:text-ink disabled:opacity-50",
                        children: "Reset model settings"
                      }
                    ) : null,
                    /* @__PURE__ */ u("div", { className: "flex-1" }),
                    /* @__PURE__ */ u(ye, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(ye, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const Yv = "" + new URL("nurb-lockup.svg", import.meta.url).href, Xv = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Qv = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Zv = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Jv = "" + new URL("favicon.svg", import.meta.url).href, ew = "" + new URL("auth-plane.svg", import.meta.url).href, tw = "" + new URL("ghost-bracket.svg", import.meta.url).href, nw = "" + new URL("404-squiggle.svg", import.meta.url).href, $d = { lockup: Yv, mark: Xv, markOutline: Qv, markSmall: Zv, favicon: Jv, authPlane: ew, ghostBracket: tw, squiggle: nw }, jd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), nn = 240, Gn = 148;
function at(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function zd({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((w) => w > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((w) => w / o), c = [
    at(0, 0, 0),
    at(s, 0, 0),
    at(s, a, 0),
    at(0, a, 0),
    at(0, 0, l),
    at(s, 0, l),
    at(s, a, l),
    at(0, a, l)
  ], d = c.map((w) => w[0]), f = c.map((w) => w[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), y = Math.min((nn - 60) / (p - h), (Gn - 40) / (x - m)), v = nn / 2 - (h + p) / 2 * y, k = Gn / 2 - (m + x) / 2 * y, b = (w) => `${(c[w][0] * y + v).toFixed(1)},${(c[w][1] * y + k).toFixed(1)}`, N = `${b(4)} ${b(5)} ${b(6)} ${b(7)}`, D = `${b(3)} ${b(2)} ${b(6)} ${b(7)}`, M = `${b(1)} ${b(2)} ${b(6)} ${b(5)}`, T = nn / 2, C = Math.max(...c.map((w) => w[1])) * y + k + 6, P = (p - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${nn} ${Gn}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: N }),
    /* @__PURE__ */ u("polygon", { points: D }),
    /* @__PURE__ */ u("polygon", { points: M })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${nn} ${Gn}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: T, cy: C, rx: P, ry: P * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: N, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const iw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', rw = iw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function M2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: rw }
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
const sw = oe.out, ow = { duration: 0 }, aw = typeof window > "u" ? U : qt;
function lw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, o] = V({ status: "loading", instant: !1 }), s = I(t);
  s.current = t;
  const a = I(n);
  return a.current = n, aw(() => {
    const l = i.current, c = (m, x) => o((y) => y.status === m && y.instant === x ? y : { status: m, instant: x });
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
function cw({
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
  const f = le() === !0, { ref: h, status: p, instant: m } = lw({ src: e, onReady: l, onError: c }), x = p === "ready", y = f || m, v = y ? ow : { duration: Q.arrive, ease: sw };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: O("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          q.img,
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
              y ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: v
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const Cl = 3e4;
function uw(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return U(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Cl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Cl : !1;
}
function P2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = p1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Ou(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = uw(c, e.buildingSince), h = Ed(), p = _l(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      onContextMenu: (x) => h.open(x, i ? void 0 : n),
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
                cw,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(zd, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          so,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(dw, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : xn(e.revision)) })
        ] })
      ]
    }
  );
}
function dw({ name: e, onDone: t }) {
  const [n, i] = V(e), r = I(!1), o = (s) => {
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
function E2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Ed(), r = _l(), o = Ou(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ g("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ g("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          className: O(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(H, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(zd, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        so,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ g("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function D2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: jd($d.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ye, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ye, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function L2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: jd($d.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function R2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: O("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function fw({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: O("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function V2({ children: e, className: t }) {
  return /* @__PURE__ */ u(fw, { className: O("items-center justify-center", t), children: e });
}
const Al = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, hw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function mw(e, t) {
  return hw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function F2({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !mw(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${Al.oring}` } : { backgroundColor: Al[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ g("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function I2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function O2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function B2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function pw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center px-4", t), children: e });
}
function $2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(pw, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function j2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center gap-1 px-3", t), children: e });
}
function z2({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Ei,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function gw(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ar({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function xw({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function _2({
  count: e,
  variantPicker: t,
  pinned: n,
  params: i,
  readouts: r,
  warnCount: o = 0,
  failCount: s = 0,
  disclosures: a,
  actions: l
}) {
  const c = s > 0 ? s : o;
  return /* @__PURE__ */ g("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Ei, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(Y, { children: [
        /* @__PURE__ */ u(xw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Be(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(ar, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(ar, { value: r.seconds == null ? "-" : gw(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(ar, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      c > 0 && !a ? /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: s > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(H, { name: s > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ g("span", { className: "mono-label text-ink", children: [
          c,
          " ",
          s > 0 ? c === 1 ? "fail" : "fails" : c === 1 ? "warn" : "warns"
        ] })
      ] }) : null,
      a,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: l })
    ] })
  ] });
}
const yw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, bw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function U2({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = yw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: O("shrink-0", bw[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: O("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const Ml = oe.out;
function _d(e, t = 900) {
  const [n, i] = V({ direction: null, from: e, changeId: 0, flashing: !1 }), r = I(e), o = I(null);
  return U(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), U(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function W2({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = _d(e, i), l = le(), c = t ? t(e) : String(e), [d, f] = V(c);
  U(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Q.settle, ease: Ml }, p = { duration: l ? 0 : Q.tick * 2, ease: Ml };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: O(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          q.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: O(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(ve, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          q.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(ve, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          q.svg,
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
const vw = oe.out;
function H2({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = le(), o = e.length, { direction: s, flashing: a } = _d(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: O(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ g(Y, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        q.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Q.settle, ease: vw, delay: r ? 0 : p * 0.06 },
          children: /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              "aria-pressed": n === p,
              onMouseEnter: () => i?.(p),
              onClick: () => i?.(n === p ? null : p),
              className: O(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === p && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: O("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
                /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-col gap-1", children: [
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
function G2({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: O(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: O("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(H, { name: "eye" }) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ g("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ u("span", { className: "flex-1" }),
            /* @__PURE__ */ u("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
          ] }),
          /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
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
const ww = oe.out;
function K2({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = le();
  return /* @__PURE__ */ u(ve, { children: e ? /* @__PURE__ */ g(
    q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Q.settle, ease: ww },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "mono-label text-fail", children: [
            xn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            xn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function q2({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const kw = oe.out;
function Y2({ open: e, expected: t }) {
  return /* @__PURE__ */ u(ve, { children: e ? /* @__PURE__ */ u(Nw, { expected: t ?? null }, "building") : null });
}
function Nw({ expected: e }) {
  const t = le(), [n] = V(() => performance.now()), [i, r] = V(0), [o, s] = V(!1);
  return U(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ g(
    q.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: Q.settle, ease: kw },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: En(i) }),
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
const Tw = oe.out;
function X2({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = le() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    q.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: Tw },
      className: O("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(ye, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ye, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Sw = oe.out, Pl = [100, 93, 97, 88, 95, 91];
function Cw(e, t) {
  return t > 1 && e === t - 1 ? 62 : Pl[(e * 7 + 3) % Pl.length];
}
function Aw({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = V(!1), o = I(0);
  return U(() => {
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
function Q2({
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
  const { showSkeleton: c } = Aw({ loading: e, delay: o, minVisible: s }), d = le(), f = I(null), h = I(null), [p, m] = V(!1), x = r ?? n * i, y = { duration: d ? 0 : Q.settle, ease: Sw };
  return U(() => {
    const v = f.current;
    if (!v || typeof ResizeObserver > "u") return;
    const k = () => m(v.scrollHeight - v.clientHeight > 1);
    k();
    const b = new ResizeObserver(k);
    return b.observe(v), h.current && b.observe(h.current), () => b.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: x },
      className: O("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          q.div,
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
        /* @__PURE__ */ u(ve, { initial: !1, children: c ? /* @__PURE__ */ u(
          q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (v, k) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Cw(k, n)}%` } }) }, k))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const El = oe.out, Dl = 0.35, Mw = 2200;
function Z2({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = le(), l = Re(), [c, d] = V(0), f = e === null;
  U(() => {
    if (!f || a) return;
    const b = performance.now();
    let N = requestAnimationFrame(function D() {
      const M = Dl * (1 - Math.exp(-(performance.now() - b) / Mw));
      d((T) => Math.max(T, M)), Dl - M > 2e-3 && (N = requestAnimationFrame(D));
    });
    return () => cancelAnimationFrame(N);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), y = !f && m >= 1, v = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, k = { duration: a ? 0 : Q.settle, ease: El };
  return /* @__PURE__ */ g("div", { className: O("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          q.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: k,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          q.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: k,
            children: [
              x,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (b, N) => /* @__PURE__ */ u(
          q.span,
          {
            "data-lit": N < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: N < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: El }
          },
          N
        )) }) : /* @__PURE__ */ u(
          q.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: k
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: y ? o : f ? r : "" })
  ] });
}
const lr = oe.out, Ll = { duration: 0 }, Rl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Pw({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = V(t), s = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = se((m) => {
    o(m), a.current?.(m);
  }, []), d = se(() => c("folded"), [c]), f = se(() => c("open"), [c]), h = se(() => c(s === "open" ? "folded" : "open"), [c, s]), p = se(() => {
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
function J2({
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
  const h = le() === !0, p = Re(), m = `${p}-body`, x = `${p}-title`, { state: y, open: v, dismissed: k, toggle: b, fold: N, dismiss: D } = Pw({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), M = !!(t || n || i), T = { duration: h ? 0 : Q.settle, ease: lr };
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u(
      q.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: k ? 0 : "auto", opacity: k ? 0 : 1 },
        transition: T,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: O("rounded-[12px] border", Rl[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0", Rl[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                M ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: b,
                    onKeyDown: (C) => {
                      C.key !== "Escape" || !v || (C.stopPropagation(), N());
                    },
                    "aria-expanded": v,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        q.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: v ? 180 : 0 },
                          transition: h ? Ll : { duration: Q.tick, ease: lr },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Pi, { icon: "xmark", label: d, onClick: D }) : null
              ] }),
              M ? /* @__PURE__ */ u(
                q.div,
                {
                  id: m,
                  inert: !v,
                  initial: !1,
                  animate: { height: v ? "auto" : 0, opacity: v ? 1 : 0 },
                  transition: h ? Ll : { height: T, opacity: { duration: Q.tick, ease: lr, delay: v ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ g("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
const Ew = oe.out, Yr = { duration: 0 }, Dw = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function ek({ linger: e = 2e3 } = {}) {
  const [t, n] = V(null), i = I(0), r = I(null), o = se(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = se(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = se((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = se(() => {
    o(), n(null);
  }, [o]), c = se(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = se(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return U(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function tk({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = le() === !0, [o, s] = V(""), a = I(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return U(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: O("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(ve, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      q.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: Yr } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? Yr : { duration: Q.settle, ease: Ew },
        style: { transformOrigin: "50% 0%" },
        className: O(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(Lw, { tone: l, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: O(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(Pi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function Lw({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Yr : Dw,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const Rw = oe.out, Vl = { duration: 0 }, Vw = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function nk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = Vw,
  className: r
}) {
  const o = le() === !0, [s, a] = V(0);
  U(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ g(
    "div",
    {
      className: O(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(ve, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Vl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Vl : { duration: Q.settle, ease: Rw },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Ud = oe.out, Vt = { duration: 0 };
function Fw({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Iw({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    q.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: Ud }
    }
  ) });
}
function Ow() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function Bw({ reduced: e }) {
  return /* @__PURE__ */ g(
    q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Vt : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const $w = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function ik({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = Fw({ steps: e, current: t, failed: n }), l = le() === !0, [c, d] = V("");
  U(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Q.settle, ease: Ud };
  return /* @__PURE__ */ g("div", { className: O("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ve, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vt },
              transition: f,
              children: /* @__PURE__ */ u(Iw, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vt },
              transition: f,
              children: /* @__PURE__ */ u(Ow, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vt },
              transition: f,
              children: /* @__PURE__ */ u(Bw, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vt },
              transition: Vt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: O("mono-id min-w-0 flex-1 truncate transition-colors", $w[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: O(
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
const jw = oe.out, Wd = /-?\d*\.?\d+/g, zw = "12", _w = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function Uw(e) {
  const t = e.match(Wd);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Ww(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Wd, zw);
    return { key: o, d: l, visible: !Uw(l) };
  });
}
function rk({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = _w[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = me(() => Ww(s, a), [s, a]), d = le() ? { duration: 0 } : { duration: Q.settle, ease: jw };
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
        q.path,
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
const Hd = oe.out;
function Hw({ value: e }) {
  const t = le() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ve, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: Hd },
      children: e
    },
    e
  ) }) });
}
function sk({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = V(0), o = I(!1), s = e.length;
  U(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, ct("scan"));
  }, [s]);
  const a = Gs(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: O("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(Hw, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ve, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: Hd },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ye, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const Gw = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function Kw(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Fl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(Gw);
  if (!n) return t;
  for (const i of Kw(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function qw(e, t) {
  const n = Fl(e), i = Fl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function Yw(e, t) {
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
function Xw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Il = 12;
function ok({ input: e, className: t }) {
  const [n, i] = V(null), [r, o] = V(!1), s = Gs(n !== null), a = Xw(e), l = a?.before !== void 0 ? qw(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = Yw(a.before ?? "", a.after), f = r ? d : d.slice(0, Il);
  return /* @__PURE__ */ g("div", { className: O("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: O(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(q.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ g(
        "span",
        {
          className: O(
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
      !r && d.length > Il ? /* @__PURE__ */ u(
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
const Gd = oe.out;
function ak({ active: e, label: t = "Drop the photo here" }) {
  const n = le() === !0;
  return /* @__PURE__ */ u(ve, { initial: !1, children: e ? /* @__PURE__ */ u(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: Gd },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function lk({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = V(0), s = le() === !0;
  return U(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ve, { initial: !1, children: /* @__PURE__ */ u(
    q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: Gd },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  eb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  C2 as AddPrinterDialog,
  sk as ApprovalCard,
  p2 as AssistantMarkdown,
  cw as BlurUpImage,
  m2 as BuildCard,
  K2 as BuildFailedBanner,
  ye as Button,
  z2 as ChatPanel,
  J2 as CollapsibleBanner,
  Rv as ConfirmDialog,
  lk as CyclingPlaceholder,
  hv as DetentMarks,
  ak as DropHint,
  ok as EditChips,
  A2 as EditPrinterDialog,
  L2 as EmptyProject,
  D2 as EmptyShelf,
  T2 as ExportMenu,
  H2 as FindingsList,
  Id as Floating,
  O2 as FloatingHeader,
  F2 as HardwareList,
  pw as HeaderCell,
  B2 as HeaderDivider,
  j2 as HeaderIcons,
  $2 as HeaderStack,
  Dv as HoldToConfirm,
  H as Icon,
  Pi as IconButton,
  rk as IconMorph,
  zd as IsoBox,
  tk as LiveActivity,
  dv as LoadingButton,
  M2 as Lockup,
  x2 as MeasurementCard,
  so as Menu,
  nk as NewItemsPill,
  Ei as PanelStrip,
  _2 as ParamRail,
  bl as ParamSlider,
  N2 as ParamsPanel,
  P2 as PartCard,
  S2 as PrinterMenu,
  Z2 as ProgressBar,
  E2 as ProjectCard,
  U2 as RailDisclosure,
  Ur as SegmentedControl,
  G2 as SharpEdges,
  b2 as SizeCard,
  Q2 as SkeletonSwap,
  g2 as SpecCard,
  R2 as Stage,
  Y2 as StageBuilding,
  fw as StageColumn,
  V2 as StageEmpty,
  q2 as StageNotice,
  ik as TaskSteps,
  ju as ToolStepCard,
  N1 as ToolStepGroup,
  X2 as UpdateCard,
  W2 as ValueFlash,
  w2 as VariantPicker,
  v2 as ViewerIsland,
  gi as adjustable,
  y2 as askedSizes,
  qr as bedLine,
  $d as brand,
  Yw as changedLines,
  sb as changedSize,
  Iu as clock,
  ct as cue,
  k2 as currentVariant,
  Fd as decimals,
  qw as diffDefaults,
  rb as dimensionSource,
  $v as dirtyValues,
  Q as duration,
  oe as ease,
  En as elapsedLabel,
  p1 as formatBbox,
  h2 as initials,
  zl as isDark,
  Fl as keywordDefaults,
  Vd as rangeFor,
  s2 as readSoundPrefs,
  Vf as readThemeChoice,
  Ou as relativeTime,
  xn as rev,
  o2 as setSoundEnabled,
  a2 as setSoundVolume,
  l2 as setThemeChoice,
  Ov as sliderRange,
  Xw as sourceEdit,
  f2 as stackLabel,
  c2 as startTheme,
  Gt as tidy,
  I2 as totalHardware,
  cv as useAsyncAction,
  Gs as useAutoHeight,
  lw as useBlurUpImage,
  Pw as useCollapsibleBanner,
  Ed as useContextMenu,
  u2 as useCopyToClipboard,
  Ev as useHoldToConfirm,
  _l as useIsDark,
  ek as useLiveActivity,
  Aw as useSkeletonSwap,
  fv as useSliderDetents,
  Fw as useTaskSteps,
  _d as useValueFlash,
  Be as words
};
