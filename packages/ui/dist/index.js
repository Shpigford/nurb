import * as Di from "react";
import { useSyncExternalStore as gf, useState as I, useRef as V, useEffect as W, useCallback as ue, createContext as an, useLayoutEffect as qe, useId as Ue, useContext as Te, useInsertionEffect as ms, useMemo as we, Children as xf, isValidElement as yf, Fragment as gs, createElement as bf, forwardRef as xs, Component as vf } from "react";
import { jsx as u, jsxs as g, Fragment as Q } from "react/jsx-runtime";
import O from "clsx";
import wf from "react-markdown";
import { Vector3 as ee, Vector2 as yn, Matrix4 as ic, Mesh as Ye, RingGeometry as kf, MeshBasicMaterial as dt, DoubleSide as Ri, DirectionalLight as Nf, HemisphereLight as Tf, PlaneGeometry as Sf, MeshStandardMaterial as ys, ReplaceStencilOp as qi, NotEqualStencilFunc as Cf, Group as Dt, LineSegments as Ft, EdgesGeometry as Cr, LineBasicMaterial as tt, GreaterDepth as Af, BufferGeometry as Ln, BufferAttribute as Vn, SphereGeometry as bs, Box3 as rn, Quaternion as Ao, Frustum as Mf, IncrementWrapStencilOp as Ki, BackSide as Pf, AlwaysStencilFunc as Ef, DecrementWrapStencilOp as Yi, FrontSide as Df, BoxGeometry as Rf, Scene as Lf, Color as Mo, PerspectiveCamera as Vf, Plane as Ff, WebGLRenderer as If, Raycaster as Of, Sphere as $f } from "three";
import { OrbitControls as Bf } from "three/addons/controls/OrbitControls.js";
import { createPortal as rc } from "react-dom";
import { GLTFLoader as Po } from "three/addons/loaders/GLTFLoader.js";
const sc = {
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
function jf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(sc, e);
}
const vs = 0.05, zf = 0.05, _f = 1e-3, Uf = 4;
function Wf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + vs);
}
function Hf(e, t, n, i) {
  const r = n.attack + n.decay + vs, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function Gf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function qf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + vs));
}
function Kf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(_f) / Math.log(e.feedback)));
}
let Xi = null;
function Yf(e) {
  if (Xi)
    return Xi;
  const t = e.createGain();
  t.gain.value = Uf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Xi = t, t;
}
function Eo(e, t, n) {
  const i = e.currentTime, r = Yf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Gf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Wf(e, o, l, c) : Hf(e, o, l, c);
  }
  const a = (qf(t) + Kf(t.shimmer) + zf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let qn = null, Ar = !0, Mr = 1;
function oc(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Xf(e) {
  typeof e == "boolean" && (Ar = e);
}
function Qf(e) {
  Mr = oc(e, Mr);
}
function Zf() {
  if (qn)
    return qn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    qn = new e();
  } catch {
    return null;
  }
  return qn;
}
function Jf(e = "chime", t) {
  if (!Ar || !jf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Mr * oc(t?.volume, 1);
  if (n === 0)
    return;
  const i = Zf();
  if (!i)
    return;
  const r = sc[e];
  if (i.state === "running")
    Eo(i, r, n);
  else
    try {
      i.resume().then(() => {
        Ar && i.state === "running" && Eo(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Jt = "nurb-sound-enabled", ws = "nurb-sound-volume", Do = "nurb-completion-sound", ks = 0.6;
function Mt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function gi(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Ns(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ks;
}
function L2() {
  const e = Mt(Do);
  e !== null && (e === "off" && Mt(Jt) === null && gi(Jt, "off"), gi(Do, null));
  const t = Mt(Jt) !== "off", n = Mt(ws), i = n === null ? ks : Ns(Number(n));
  return Ts(t, i), { enabled: t, volume: i };
}
function V2(e) {
  gi(Jt, e ? null : "off"), Ts(e, eh());
}
function F2(e) {
  const t = Ns(e);
  gi(ws, String(t)), Ts(Mt(Jt) !== "off", t);
}
function eh() {
  const e = Mt(ws);
  return e === null ? ks : Ns(Number(e));
}
function Ts(e, t) {
  try {
    Xf(e), Qf(t);
  } catch {
  }
}
function vt(e, t) {
  if (!(typeof window > "u") && Mt(Jt) !== "off")
    try {
      Jf(e, t);
    } catch {
    }
}
const Pr = "nurb-theme", ac = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function th() {
  let e = null;
  try {
    e = localStorage.getItem(Pr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Er() {
  const e = th(), t = e === "dark" || e === "system" && !!ac?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function I2(e) {
  try {
    e === "system" ? localStorage.removeItem(Pr) : localStorage.setItem(Pr, e);
  } catch {
  }
  Er();
}
function O2() {
  Er(), ac?.addEventListener("change", Er);
}
const lc = () => document.documentElement.dataset.theme === "dark", nh = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, cc = () => gf(nh, lc, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function $2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = I("idle"), o = V(null);
  W(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = ue(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ue(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!ih(l)) throw new Error("clipboard unavailable");
        vt("success"), t?.(l), s("copied");
      } catch (c) {
        vt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function ih(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const rh = {
  microphone: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(Q, { children: [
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
  loader: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(Q, { children: [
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
  user: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function G({ name: e, className: t, ...n }) {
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
      children: rh[e]
    }
  );
}
const Ss = an({});
function Fn(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const sh = typeof window < "u", Tn = sh ? qe : W, In = /* @__PURE__ */ an(null);
function Cs(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function It(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Xe = (e, t, n) => n > t ? t : n < e ? e : n;
function Dr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let $t = () => {
}, _e = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && ($t = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Dr(t, n));
}, _e = (e, t, n) => {
  if (!e)
    throw new Error(Dr(t, n));
});
const ft = {}, As = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Ms = (e) => typeof e == "object" && e !== null, Ps = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function uc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Ke = /* @__NO_SIDE_EFFECTS__ */ (e) => e, On = (...e) => e.reduce((t, n) => (i) => n(t(i))), sn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class xi {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Cs(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    It(this.subscriptions, t);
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
const Ie = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, dc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Ro = /* @__PURE__ */ new Set();
function Li(e, t, n) {
  e || Ro.has(t) || (console.warn(Dr(t, n)), Ro.add(t));
}
const oh = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, fc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, ah = 1e-7, lh = 12;
function ch(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = fc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > ah && ++a < lh);
  return s;
}
// @__NO_SIDE_EFFECTS__
function $n(e, t, n, i) {
  if (e === t && n === i)
    return Ke;
  const r = (o) => ch(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : fc(r(o), t, i);
}
const hc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Es = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), pc = /* @__PURE__ */ $n(0.33, 1.53, 0.69, 0.99), Ds = /* @__PURE__ */ Es(pc), mc = /* @__PURE__ */ hc(Ds), gc = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Ds(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Rs = (e) => 1 - Math.sin(Math.acos(e)), xc = /* @__PURE__ */ Es(Rs), yc = /* @__PURE__ */ hc(Rs), uh = /* @__PURE__ */ $n(0.42, 0, 1, 1), dh = /* @__PURE__ */ $n(0, 0, 0.58, 1), bc = /* @__PURE__ */ $n(0.42, 0, 0.58, 1), vc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function wc(e, t) {
  return /* @__PURE__ */ vc(e) ? e[oh(0, e.length, t)] : e;
}
const kc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Lo = {
  linear: Ke,
  easeIn: uh,
  easeInOut: bc,
  easeOut: dh,
  circIn: Rs,
  circInOut: yc,
  circOut: xc,
  backIn: Ds,
  backInOut: mc,
  backOut: pc,
  anticipate: gc
}, fh = (e) => typeof e == "string", Vo = (e) => {
  if (/* @__PURE__ */ kc(e)) {
    _e(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ $n(t, n, i, r);
  } else if (fh(e))
    return _e(Lo[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Lo[e];
  return e;
}, Kn = [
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
function hh(e) {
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
const ph = 40;
function Nc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Kn.reduce((k, T) => (k[T] = hh(o), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = ft.useManualTiming, T = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, ph), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, v = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Kn.reduce((k, T) => {
    const M = s[T];
    return k[T] = (P, C = !1, S = !1) => (n || v(), M.schedule(P, C, S)), k;
  }, {}), cancel: (k) => {
    for (let T = 0; T < Kn.length; T++)
      s[Kn[T]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: ie, cancel: ht, state: be, steps: Qi } = /* @__PURE__ */ Nc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Ke, !0);
let ai;
function mh() {
  ai = void 0;
}
const Pe = {
  now: () => (ai === void 0 && Pe.set(be.isProcessing || ft.useManualTiming ? be.timestamp : performance.now()), ai),
  set: (e) => {
    ai = e, queueMicrotask(mh);
  }
}, en = (e) => Math.round(e * 1e5) / 1e5, Tc = (e) => (t) => typeof t == "string" && t.startsWith(e), Sc = /* @__PURE__ */ Tc("--"), gh = /* @__PURE__ */ Tc("var(--"), Ls = (e) => gh(e) ? xh.test(e.split("/*")[0].trim()) : !1, xh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Fo(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ln = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Sn = {
  ...ln,
  transform: (e) => Xe(0, 1, e)
}, Yn = {
  ...ln,
  default: 1
}, Vs = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function yh(e) {
  return e == null;
}
const bh = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Fs = (e, t) => (n) => !!(typeof n == "string" && bh.test(n) && n.startsWith(e) || t && !yh(n) && Object.prototype.hasOwnProperty.call(n, t)), Cc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Vs);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, vh = (e) => Xe(0, 255, e), Zi = {
  ...ln,
  transform: (e) => Math.round(vh(e))
}, Pt = {
  test: /* @__PURE__ */ Fs("rgb", "red"),
  parse: /* @__PURE__ */ Cc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Zi.transform(e) + ", " + Zi.transform(t) + ", " + Zi.transform(n) + ", " + en(Sn.transform(i)) + ")"
};
function wh(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Rr = {
  test: /* @__PURE__ */ Fs("#"),
  parse: wh,
  transform: Pt.transform
}, Bn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), lt = /* @__PURE__ */ Bn("deg"), nt = /* @__PURE__ */ Bn("%"), U = /* @__PURE__ */ Bn("px"), kh = /* @__PURE__ */ Bn("vh"), Nh = /* @__PURE__ */ Bn("vw"), Io = {
  ...nt,
  parse: (e) => nt.parse(e) / 100,
  transform: (e) => nt.transform(e * 100)
}, Kt = {
  test: /* @__PURE__ */ Fs("hsl", "hue"),
  parse: /* @__PURE__ */ Cc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + nt.transform(en(t)) + ", " + nt.transform(en(n)) + ", " + en(Sn.transform(i)) + ")"
}, ve = {
  test: (e) => Pt.test(e) || Rr.test(e) || Kt.test(e),
  parse: (e) => Pt.test(e) ? Pt.parse(e) : Kt.test(e) ? Kt.parse(e) : Rr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Pt.transform(e) : Kt.transform(e),
  getAnimatableNone: (e) => {
    const t = ve.parse(e);
    return t.alpha = 0, ve.transform(t);
  }
}, Th = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Ac = /* @__PURE__ */ new RegExp(Vs.source), Mc = /* @__PURE__ */ new RegExp(Th.source, "i");
function Sh(e) {
  return isNaN(e) && typeof e == "string" && (Ac.test(e) || Mc.test(e));
}
const Pc = "number", Ec = "color", Ch = "var", Ah = "var(", Oo = "${}", Mh = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Ph(e) {
  const t = e.toString();
  return Ac.test(t) || Mc.test(t);
}
function Cn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Mh, (l) => (ve.test(l) ? (i.color.push(o), r.push(Ec), n.push(ve.parse(l))) : l.startsWith(Ah) ? (i.var.push(o), r.push(Ch), n.push(l)) : (i.number.push(o), r.push(Pc), n.push(parseFloat(l))), ++o, Oo)).split(Oo);
  return { values: n, split: a, indexes: i, types: r };
}
function Eh(e) {
  return Cn(e).values;
}
function Dc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Pc ? r += en(i[o]) : s === Ec ? r += ve.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Dh(e) {
  return Dc(Cn(e));
}
const Rh = (e) => typeof e == "number" ? 0 : ve.test(e) ? ve.getAnimatableNone(e) : e, Lh = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Rh(e);
function Vh(e) {
  const t = Cn(e);
  return Dc(t)(t.values.map((i, r) => Lh(i, t.split[r])));
}
const ze = {
  test: Sh,
  parse: Eh,
  createTransformer: Dh,
  getAnimatableNone: Vh
};
function Ji(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Fh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Ji(l, a, e + 1 / 3), o = Ji(l, a, e), s = Ji(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function yi(e, t) {
  return (n) => n > 0 ? t : e;
}
const le = (e, t, n) => e + (t - e) * n, er = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Ih = [Rr, Pt, Kt], Oh = (e) => Ih.find((t) => t.test(e));
function $o(e) {
  const t = Oh(e);
  if (!t)
    return $t(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Kt && (n = Fh(n)), n;
}
const Bo = (e, t) => {
  const n = $o(e), i = $o(t);
  if (!n || !i)
    return yi(e, t);
  const r = { ...n };
  return (o) => (r.red = er(n.red, i.red, o), r.green = er(n.green, i.green, o), r.blue = er(n.blue, i.blue, o), r.alpha = le(n.alpha, i.alpha, o), Pt.transform(r));
}, Lr = /* @__PURE__ */ new Set(["none", "hidden"]);
function $h(e, t) {
  return Lr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Bh(e, t) {
  return (n) => le(e, t, n);
}
function Is(e) {
  return typeof e == "number" ? Bh : typeof e == "string" ? Ls(e) ? yi : ve.test(e) ? Bo : _h : Array.isArray(e) ? Rc : typeof e == "object" ? ve.test(e) ? Bo : jh : yi;
}
function Rc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Is(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function jh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Is(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function zh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const _h = (e, t) => {
  const n = ze.createTransformer(t), i = Cn(e), r = Cn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Lr.has(e) && !r.values.length || Lr.has(t) && !i.values.length ? $h(e, t) : On(Rc(zh(i, r), r.values), n) : ($t(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), yi(e, t));
}, jo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Uh(e, t) {
  const n = jo.exec(e);
  if (!n)
    return;
  const i = jo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => en(le(o, s, a)) + r;
}
function Os(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return le(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Uh(e, t);
    if (r)
      return r;
  }
  return Is(e)(e, t);
}
const Wh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => ht(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => be.isProcessing ? be.timestamp : Pe.now()
  };
}, Lc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, $s = 2e4;
function Bs(e, t = 50, n = $s, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Vc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Bs(i), $s);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ je(r)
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
function Vr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Hh = 12;
function Gh(e, t, n) {
  let i = n;
  for (let r = 1; r < Hh; r++)
    i = i - e(i) / t(i);
  return i;
}
const tr = 1e-3;
function qh({ duration: e = fe.duration, bounce: t = fe.bounce, velocity: n = fe.velocity, mass: i = fe.mass }) {
  let r, o;
  $t(e <= /* @__PURE__ */ Ie(fe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Xe(fe.minDamping, fe.maxDamping, s), e = Xe(fe.minDuration, fe.maxDuration, /* @__PURE__ */ je(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = Vr(c, s), m = Math.exp(-f);
    return tr - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), x = Vr(c * c, s);
    return (-r(c) + tr > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -tr + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = Gh(r, o, a);
  if (e = /* @__PURE__ */ Ie(e), isNaN(l))
    return {
      stiffness: fe.stiffness,
      damping: fe.damping,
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
const Fc = ["duration", "bounce"], Ic = ["stiffness", "damping", "mass"];
function bi(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Kh(e) {
  let t = {
    velocity: fe.velocity,
    stiffness: fe.stiffness,
    damping: fe.damping,
    mass: fe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!bi(e, Ic) && bi(e, Fc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Xe(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: fe.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = qh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: fe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function An(e = fe.visualDuration, t = fe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Kh({
    ...n,
    velocity: -/* @__PURE__ */ je(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ je(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, v = () => {
    const C = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (C ? fe.restSpeed.granular : fe.restSpeed.default), x.restDelta = n.restDelta || (C ? fe.restDelta.granular : fe.restDelta.default);
  };
  v();
  let w, N, k;
  if (h < 1) {
    const C = Vr(p, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      S.A = (x.velocity + m * x.delta) / C, S.sinC = m * S.A + x.delta * C, S.cosC = m * x.delta - S.A * C;
    };
    const D = (b) => {
      b !== S.t && (S.t = b, S.env = Math.exp(-m * b), S.sin = Math.sin(C * b), S.cos = Math.cos(C * b));
    };
    w = (b) => (D(b), x.target - S.env * (S.A * S.sin + x.delta * S.cos)), N = (b) => (D(b), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    w = (S) => x.target - Math.exp(-p * S) * (x.delta + (x.velocity + p * x.delta) * S);
    const C = { C: 0 };
    k = () => {
      C.C = x.velocity + p * x.delta;
    }, N = (S) => Math.exp(-p * S) * (p * C.C * S - x.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    w = (D) => {
      const b = Math.exp(-m * D), j = Math.min(C * D, 300);
      return x.target - b * ((x.velocity + m * x.delta) * Math.sinh(j) + C * x.delta * Math.cosh(j)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      S.P = (x.velocity + m * x.delta) / C, S.sinh = m * S.P - x.delta * C, S.cosh = m * x.delta - S.P * C;
    }, N = (D) => {
      const b = Math.exp(-m * D), j = Math.min(C * D, 300);
      return b * (S.sinh * Math.sinh(j) + S.cosh * Math.cosh(j));
    };
  }
  k();
  const T = !bi(n, Ic) && bi(n, Fc), M = f && c || null, P = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      x.target = C[C.length - 1], x.delta = x.target - C[0], x.velocity = T ? 0 : -/* @__PURE__ */ je(S), n.restSpeed && n.restDelta || v(), P.calculatedDuration = M, o.done = !1, k();
    },
    velocity: (C) => /* @__PURE__ */ Ie(N(C)),
    next: (C) => {
      const S = w(C);
      if (f)
        o.done = C >= c;
      else {
        const D = /* @__PURE__ */ Ie(N(C));
        o.done = Math.abs(D) <= x.restSpeed && Math.abs(x.target - S) <= x.restDelta;
      }
      return o.value = o.done ? x.target : S, o;
    },
    toString: () => {
      const C = Math.min(Bs(P), $s), S = Lc((D) => P.next(C * D).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
An.applyToOptions = (e) => {
  const t = Vc(e, 100, An);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ie(t.duration), e.type = "keyframes", e;
};
function Fr({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let x = n * t;
  const v = f + x, w = s === void 0 ? v : s(v);
  w !== v && (x = w - f);
  const N = (C) => -x * Math.exp(-C / i), k = (C) => {
    const S = N(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? w : w + S;
  };
  let T, M;
  const P = (C) => {
    p(h.value) && (T = C, M = An({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(C) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (C) => {
      let S = !1;
      return !M && T === void 0 && (S = !0, k(C), P(C)), T !== void 0 && C >= T ? M.next(C - T) : (!S && k(C), h);
    }
  };
}
function Yh(e, t, n) {
  const i = [], r = n || ft.mix || Os, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Ke : t;
      a = On(l, a);
    }
    i.push(a);
  }
  return i;
}
function Oc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (_e(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Yh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ sn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Xe(e[0], e[o - 1], d)) : c;
}
function $c(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ sn(0, t, i);
    e.push(le(n, 1, r));
  }
}
function Bc(e) {
  const t = [0];
  return $c(t, e.length - 1), t;
}
function Xh(e, t) {
  return e.map((n) => n * t);
}
function Qh(e, t) {
  return e.map(() => t || bc).splice(0, e.length - 1);
}
function Yt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ vc(i) ? i.map(Vo) : Vo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (ft.mix || Os)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? Xe(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Xh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Bc(t),
    e
  ), a = Oc(s, t, {
    ease: Array.isArray(r) ? r : Qh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Zh = 5;
function Jh(e, t, n) {
  const i = Math.max(t - Zh, 0);
  return /* @__PURE__ */ dc(n - e(i), t - i);
}
function ep(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Jh((i) => e.next(i).value, t, e.next(t).value);
}
const tp = (e) => e !== null;
function Vi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(tp), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const np = {
  decay: Fr,
  inertia: Fr,
  tween: Yt,
  keyframes: Yt,
  spring: An
};
function jc(e) {
  typeof e.type == "string" && (e.type = np[e.type]);
}
function zc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Pe.now(),
    frameTimestamp: be.timestamp,
    frameIsProcessing: be.isProcessing
  };
}
function _c(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...zc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function ip(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...zc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class js {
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
const rp = (e) => e / 100;
class vi extends js {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Pe.now() && this.tick(Pe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), _c(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    jc(t);
    const { type: n = Yt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Yt;
    process.env.NODE_ENV !== "production" && l !== Yt && _e(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Yt && typeof a[0] != "number" && (this.mixKeyframes = On(rp, Os(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Bs(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: v } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, T = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let D = Math.floor(S), b = S % 1;
      !b && S >= 1 && (b = 1), b === 1 && D--, D = Math.min(D, f + 1), D % 2 && (h === "reverse" ? (b = 1 - b, p && (b -= p / a)) : h === "mirror" && (T = s)), k = Xe(0, 1, b) * a;
    }
    let M;
    N ? (this.delayState.value = d[0], M = this.delayState) : M = T.next(k), o && !N && (M.value = o(M.value));
    let { done: P } = M;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== Fr && (M.value = Vi(d, this.options, v, this.speed)), x && x(M.value), C && this.finish(), M;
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
    return /* @__PURE__ */ je(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ je(t);
  }
  get time() {
    return /* @__PURE__ */ je(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ie(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return ep(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Pe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ je(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Wh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Pe.now()), this.holdTime = this.currentTime;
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
const sp = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function op(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Vs) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = sp.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const ap = /\b([a-z-]*)\(.*?\)/gu, Ir = {
  ...ze,
  getAnimatableNone: (e) => {
    const t = e.match(ap);
    return t ? t.map(op).join(" ") : e;
  }
}, Or = {
  ...ze,
  getAnimatableNone: (e) => {
    const t = ze.parse(e);
    return ze.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, zo = {
  ...ln,
  transform: Math.round
}, $r = {
  rotate: lt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: lt,
  rotateX: lt,
  rotateY: lt,
  rotateZ: lt,
  scale: Yn,
  scaleX: Yn,
  scaleY: Yn,
  scaleZ: Yn,
  skew: lt,
  skewX: lt,
  skewY: lt,
  distance: U,
  translateX: U,
  translateY: U,
  translateZ: U,
  x: U,
  y: U,
  z: U,
  perspective: U,
  transformPerspective: U,
  opacity: Sn,
  originX: Io,
  originY: Io,
  originZ: U
}, it = {
  // Border props
  borderWidth: U,
  borderTopWidth: U,
  borderRightWidth: U,
  borderBottomWidth: U,
  borderLeftWidth: U,
  borderRadius: U,
  borderTopLeftRadius: U,
  borderTopRightRadius: U,
  borderBottomRightRadius: U,
  borderBottomLeftRadius: U,
  // Positioning props
  width: U,
  maxWidth: U,
  height: U,
  maxHeight: U,
  top: U,
  right: U,
  bottom: U,
  left: U,
  inset: U,
  insetBlock: U,
  insetBlockStart: U,
  insetBlockEnd: U,
  insetInline: U,
  insetInlineStart: U,
  insetInlineEnd: U,
  // Spacing props
  padding: U,
  paddingTop: U,
  paddingRight: U,
  paddingBottom: U,
  paddingLeft: U,
  paddingBlock: U,
  paddingBlockStart: U,
  paddingBlockEnd: U,
  paddingInline: U,
  paddingInlineStart: U,
  paddingInlineEnd: U,
  margin: U,
  marginTop: U,
  marginRight: U,
  marginBottom: U,
  marginLeft: U,
  marginBlock: U,
  marginBlockStart: U,
  marginBlockEnd: U,
  marginInline: U,
  marginInlineStart: U,
  marginInlineEnd: U,
  // Typography
  fontSize: U,
  // Misc
  backgroundPositionX: U,
  backgroundPositionY: U,
  ...$r,
  zIndex: zo,
  // SVG
  fillOpacity: Sn,
  strokeOpacity: Sn,
  numOctaves: zo
}, lp = {
  ...it,
  // Color props
  color: ve,
  backgroundColor: ve,
  outlineColor: ve,
  fill: ve,
  stroke: ve,
  // Border props
  borderColor: ve,
  borderTopColor: ve,
  borderRightColor: ve,
  borderBottomColor: ve,
  borderLeftColor: ve,
  filter: Ir,
  WebkitFilter: Ir,
  mask: Or,
  WebkitMask: Or
}, Uc = (e) => lp[e], cp = /* @__PURE__ */ new Set([Ir, Or]);
function zs(e, t) {
  let n = Uc(e);
  return cp.has(n) || (n = ze), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function up(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Et = (e) => e * 180 / Math.PI, Br = (e) => {
  const t = Et(Math.atan2(e[1], e[0]));
  return jr(t);
}, dp = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Br,
  rotateZ: Br,
  skewX: (e) => Et(Math.atan(e[1])),
  skewY: (e) => Et(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, jr = (e) => (e = e % 360, e < 0 && (e += 360), e), _o = Br, Uo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Wo = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), fp = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Uo,
  scaleY: Wo,
  scale: (e) => (Uo(e) + Wo(e)) / 2,
  rotateX: (e) => jr(Et(Math.atan2(e[6], e[5]))),
  rotateY: (e) => jr(Et(Math.atan2(-e[2], e[0]))),
  rotateZ: _o,
  rotate: _o,
  skewX: (e) => Et(Math.atan(e[4])),
  skewY: (e) => Et(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function zr(e) {
  return e.includes("scale") ? 1 : 0;
}
function _r(e, t) {
  if (!e || e === "none")
    return zr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = fp, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = dp, r = a;
  }
  if (!r)
    return zr(t);
  const o = i[t], s = r[1].split(",").map(hp);
  return typeof o == "function" ? o(s) : s[o];
}
const Wc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return _r(n, t);
};
function hp(e) {
  return parseFloat(e.trim());
}
const wt = [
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
], gt = /* @__PURE__ */ new Set([...wt, "pathRotation"]), Ho = (e) => e === ln || e === U, pp = /* @__PURE__ */ new Set(["x", "y", "z"]), mp = wt.filter((e) => !pp.has(e));
function gp(e) {
  const t = [];
  return mp.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const xp = /* @__PURE__ */ new Set(["bottom", "right"]);
function Go(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Rt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Go(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Go(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => _r(e, "x"),
  y: ({ transform: e }) => _r(e, "y")
};
Rt.translateX = Rt.x;
Rt.translateY = Rt.y;
const Lt = /* @__PURE__ */ new Set();
let Ur = !1, Wr = !1, Hr = !1;
function Hc() {
  if (Wr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Lt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), xp.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = gp(r);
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
  Wr = !1, Ur = !1, Lt.forEach((e) => e.complete(Hr)), Lt.clear();
}
function Gc() {
  Lt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Wr = !0);
  });
}
function yp() {
  Hr = !0, Gc(), Hc(), Hr = !1;
}
function bp(e, t, n) {
  if (typeof e == "string") {
    if (As(e) || Ps(e))
      return parseFloat(e);
    if (!ze.test(e) && ze.test(n))
      return zs(t, n);
  }
  return e ?? void 0;
}
class _s {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Lt.add(this), Ur || (Ur = !0, ie.read(Gc), ie.resolveKeyframes(Hc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = bp(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    up(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Lt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Lt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Us = (e) => e.startsWith("--");
function qc(e, t, n) {
  Us(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const vp = {};
function Kc(e, t) {
  const n = /* @__PURE__ */ uc(e);
  return () => vp[t] ?? n();
}
const wp = /* @__PURE__ */ Kc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Yc = /* @__PURE__ */ Kc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), gn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, qo = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ gn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ gn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ gn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ gn([0.33, 1.53, 0.69, 0.99])
};
function Xc(e, t) {
  if (e)
    return typeof e == "function" ? Yc() ? Lc(e, t) : "ease-out" : /* @__PURE__ */ kc(e) ? gn(e) : Array.isArray(e) ? e.map((n) => Xc(n, t) || qo.easeOut) : qo[e];
}
function kp(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Xc(a, r);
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
function Ws(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Np({ type: e, ...t }) {
  return Ws(e) && Yc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Qc extends js {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, _e(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Np(t);
    this.animation = kp(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = Vi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), qc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, _c(this, t, c);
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
    return /* @__PURE__ */ je(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ je(t);
  }
  get time() {
    return /* @__PURE__ */ je(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ie(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && wp() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Ke) : r(this);
  }
}
const Zc = {
  anticipate: gc,
  backInOut: mc,
  circInOut: yc
};
function Tp(e) {
  return e in Zc;
}
function Sp(e) {
  typeof e.ease == "string" && Tp(e.ease) && (e.ease = Zc[e.ease]);
}
const nr = 10;
class Cp extends Qc {
  constructor(t) {
    Sp(t), jc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new vi({
      ...s,
      autoplay: !1
    }), l = Math.max(nr, Pe.now() - this.startTime), c = Xe(0, nr, l - nr), d = a.sample(l).value, { name: f } = this.options;
    o && f && qc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const Ko = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(ze.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Ap(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Mp(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Ko(r, t), a = Ko(o, t);
  return !s || !a ? (s !== a && $t(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Ap(e) || (n === "spring" || Ws(n)) && i;
}
function Gr(e) {
  e.duration = 0, e.type = "keyframes";
}
const qr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Pp = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Ep(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Pp.test(e[t]))
      return !0;
  return !1;
}
const Yo = /* @__PURE__ */ new Set([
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
]), Dp = /* @__PURE__ */ uc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Rp(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(qr.has(n) || Yo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Dp() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (qr.has(n) || Yo.has(n) && Ep(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Lp = 40;
class Vp extends js {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Pe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || _s;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = Pe.now();
    let f = !0;
    Mp(t, o, s, a) || (f = !1, (ft.instantAnimations || !l) && d?.(Vi(t, i, n)), t[0] = t[t.length - 1], Gr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Lp ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Rp(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new Cp(i);
      } catch {
        x = new vi(i);
      }
    } else
      x = new vi(i);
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
    return this._animation || (this.keyframeResolver?.resume(), yp()), this._animation;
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
class Fp {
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
    return Xo(this.animations, "duration");
  }
  get iterationDuration() {
    return Xo(this.animations, "iterationDuration");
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
function Xo(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Ip extends Fp {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Jc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Qo = 30, Op = (e) => !isNaN(parseFloat(e)), bn = {
  current: void 0
};
class vn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Pe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Pe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Op(this.current));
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
    return process.env.NODE_ENV !== "production" && Li(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new xi())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new xi(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return bn.current && bn.current.push(this), this.current;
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
    const t = Pe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Qo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Qo);
    return /* @__PURE__ */ dc(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function pt(e, t) {
  return new vn(e, t);
}
function eu(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Hs(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? eu(n, e) : n;
}
const $p = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Bp = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), jp = {
  type: "keyframes",
  duration: 0.8
}, zp = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, _p = (e, { keyframes: t }) => t.length > 2 ? jp : gt.has(e) ? e.startsWith("scale") ? Bp(t[1]) : $p : zp, Up = /* @__PURE__ */ new Set([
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
function Wp(e) {
  for (const t in e)
    if (!Up.has(t))
      return !0;
  return !1;
}
const Fi = (e, t, n, i = {}, r, o) => (s) => {
  const a = Hs(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ie(l);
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
  Wp(a) || Object.assign(d, _p(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ie(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ie(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Gr(d), d.delay === 0 && (f = !0)), (ft.instantAnimations || ft.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Gr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = Vi(d.keyframes, a);
    if (h !== void 0) {
      ie.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new vi(d) : new Vp(d);
}, Hp = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Gp(e) {
  const t = Hp.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const qp = 4;
function tu(e, t, n = 1) {
  _e(n <= qp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Gp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return As(s) ? parseFloat(s) : s;
  }
  return Ls(r) ? tu(r, t, n + 1) : r;
}
function Zo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Gs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Zo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Zo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Vt(e, t, n) {
  const i = e.getProps();
  return Gs(i, t, n !== void 0 ? n : i.custom, e);
}
const qs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...wt
]), Kr = (e) => Array.isArray(e);
function Kp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, pt(n));
}
function Yp(e) {
  return Kr(e) ? e[e.length - 1] || 0 : e;
}
function Xp(e, t) {
  const n = Vt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Yp(o[s]);
    Kp(e, s, a);
  }
}
const ke = (e) => !!(e && e.getVelocity);
function Qp(e) {
  return !!(ke(e) && e.add);
}
function Yr(e, t) {
  const n = e.getValue("willChange");
  if (Qp(n))
    return n.add(t);
  if (!n && ft.WillChange) {
    const i = new ft.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function jn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Zp = "framerAppearId", nu = "data-" + jn(Zp);
function iu(e) {
  return e.props[nu];
}
const Jp = typeof window < "u";
function em({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function ru(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? eu(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), v = a[m];
    if (v === void 0 || h && em(h, m))
      continue;
    const w = {
      delay: n,
      ...Hs(o || {}, m)
    };
    d && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(v) && v === N && !w.velocity) {
      ie.update(() => x.set(v));
      continue;
    }
    let k = !1;
    if (Jp && window.MotionHandoffAnimation) {
      const P = iu(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, ie);
        C !== null && (w.startTime = C, k = !0);
      }
    }
    Yr(e, m);
    const T = c ?? e.shouldReduceMotion;
    x.start(Fi(m, x, v, T && qs.has(m) ? { type: !1 } : w, e, k));
    const M = x.animation;
    M && f.push(M);
  }
  if (s) {
    const m = () => ie.update(() => {
      s && Xp(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function Xr(e, t, n = {}) {
  const i = Vt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(ru(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return tm(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function tm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Xr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Jc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function nm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Xr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Xr(e, t, n);
  else {
    const r = typeof t == "function" ? Vt(e, t, n.custom) : t;
    i = Promise.all(ru(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const im = {
  test: (e) => e === "auto",
  parse: (e) => e
}, rm = (e) => (t) => t.test(e), sm = [ln, U, nt, lt, Nh, kh, im], Jo = (e) => sm.find(rm(e));
function om(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Ps(e) : !0;
}
const am = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function lm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !am.has(o) && Ph(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = zs(n, r));
}
class su extends _s {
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
      if (typeof f == "string" && (f = f.trim(), Ls(f))) {
        const h = tu(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !qs.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Jo(r), a = Jo(o), l = Fo(r), c = Fo(o);
    if (l !== c && Rt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Ho(s) && Ho(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Rt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || om(t[r])) && i.push(r);
    i.length && lm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Rt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Ks = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ys = [];
function cm(e) {
  _e(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), ou(e), Ys.unshift(e);
}
function ou(e) {
  It(Ys, e);
}
function um(e) {
  return Ys.find((t) => t.test(e));
}
function au(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ie.update(() => d.set(c));
      continue;
    }
    d.start(Fi(l, d, c, s && qs.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function lu(e, t, n, i, r) {
  return au((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = dm(l) ?? e.read(t, o, l), _e(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = pt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function dm(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function tn(e) {
  return Ms(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function cn(e) {
  return Ms(e) && "ownerSVGElement" in e;
}
const mt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Xs(e, t, n) {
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
class fm {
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
function Qs(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new fm(t);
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
const hm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ea = {};
function pm(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (ea[s] || (ea[s] = (hm[s] || s) + "(")) + mt(a, $r[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + mt(r, $r.pathRotation) + ")"), t || "none";
}
const mm = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), ir = (e, t) => mt(e.get(t)?.get(), it[t]), Zs = (e, t, n, i) => {
  let r, o;
  if (gt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => wt.indexOf(a) - wt.indexOf(l)));
    }
    t.get("transform") || (!tn(e) && !t.get("transformBox") && Zs(e, t, "transformBox", new vn("fill-box")), t.set("transform", new vn("none"), () => {
      e.style.transform = pm(t);
    })), o = t.get("transform");
  } else mm.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new vn(""), () => {
    const s = ir(t, "originX") ?? "50%", a = ir(t, "originY") ?? "50%", l = ir(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Us(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = mt(i.get(), it[n]);
  };
  return t.set(n, i, r, o);
}, gm = (e) => tn(e) || cn(e), cu = (e, t) => {
  if (gt.has(t))
    return Wc(e, t);
  const n = getComputedStyle(e), i = Us(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, xm = /* @__PURE__ */ Qs(Zs, {
  test: gm,
  read: cu
}), ym = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, bm = wt.length;
function vm(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < bm; s++) {
    const a = wt[s], l = e[a];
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
      const d = mt(l, it[a]);
      if (!c) {
        r = !1;
        const f = ym[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${mt(o, it.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Js(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (gt.has(l)) {
      s = !0;
      continue;
    } else if (Sc(l)) {
      r[l] = c;
      continue;
    } else {
      const d = mt(c, it[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = vm(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const wm = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, km = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Nm(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? wm : km;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const eo = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function uu(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Js(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of eo)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Nm(f, r, o, s, !1);
}
function Tm(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const ta = (e, t, n, i, r = n) => {
  const o = Tm(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = jn(r));
  const s = it[n] || it[r], a = o ? () => {
    e[r] = mt(i.get(), it[n]);
  } : () => {
    const l = mt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Sm(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new vn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Cm = (e, t, n, i) => n.startsWith("path") ? Sm(e, t, n, i) : n.startsWith("attr") ? ta(e, t, n, i, du(n)) : (n in e.style ? Zs : ta)(e, t, n, i), Am = (e, t) => gt.has(t) ? it[t]?.default || 0 : eo.includes(t) ? cu(e, t) : (t = du(t), e.getAttribute(jn(t)) ?? e.getAttribute(t) ?? void 0), Mm = /* @__PURE__ */ Qs(Cm, {
  test: cn,
  read: Am
});
function du(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function fu({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Pm({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Em(e, t) {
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
function rr(e) {
  return e === void 0 || e === 1;
}
function Qr({ scale: e, scaleX: t, scaleY: n }) {
  return !rr(e) || !rr(t) || !rr(n);
}
function At(e) {
  return Qr(e) || hu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function hu(e) {
  return na(e.x) || na(e.y);
}
function na(e) {
  return e && e !== "0%";
}
function wi(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function ia(e, t, n, i, r) {
  return r !== void 0 && (e = wi(e, r, i)), wi(e, n, i) + t;
}
function Zr(e, t = 0, n = 1, i, r) {
  e.min = ia(e.min, t, n, i, r), e.max = ia(e.max, t, n, i, r);
}
function pu(e, { x: t, y: n }) {
  Zr(e.x, t.translate, t.scale, t.originPoint), Zr(e.y, n.translate, n.scale, n.originPoint);
}
const ra = 0.999999999999, sa = 1.0000000000001;
function Dm(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (et(e.x, -o.scroll.offset.x), et(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, pu(e, s)), i && At(o.latestValues) && li(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < sa && t.x > ra && (t.x = 1), t.y < sa && t.y > ra && (t.y = 1);
}
function et(e, t) {
  e.min += t, e.max += t;
}
function oa(e, t, n, i, r = 0.5) {
  const o = le(e.min, e.max, r);
  Zr(e, t, n, o, i);
}
function aa(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function li(e, t, n) {
  const i = n ?? e;
  oa(e.x, aa(t.x, i.x), t.scaleX, t.scale, t.originX), oa(e.y, aa(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function to(e, t) {
  return fu(Em(e.getBoundingClientRect(), t));
}
function Rm(e, t, n) {
  const i = to(e, n), { scroll: r } = t;
  return r && (et(i.x, r.offset.x), et(i.y, r.offset.y)), i;
}
const Lm = {}, Vm = (e) => cn(e) ? Mm : xm;
class Fm {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = su;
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
    return to(this.current);
  }
  getProps() {
    return Lm;
  }
}
function Im(e, t, n, i) {
  if (i)
    return au((o) => i.getValue(o, null), t, n, i);
  const r = Vm(e);
  return lu(r, e, t, n, new Fm(r, e));
}
const Om = /* @__PURE__ */ Qs((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Ms(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: no } = /* @__PURE__ */ Nc(queueMicrotask, !1), Ge = {
  x: !1,
  y: !1
};
function mu() {
  return Ge.x || Ge.y;
}
function $m(e) {
  return e === "x" || e === "y" ? Ge[e] ? null : (Ge[e] = !0, () => {
    Ge[e] = !1;
  }) : Ge.x || Ge.y ? null : (Ge.x = Ge.y = !0, () => {
    Ge.x = Ge.y = !1;
  });
}
function gu(e, t) {
  const n = Xs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Bm(e) {
  return !(e.pointerType === "touch" || mu());
}
function jm(e, t, n = {}) {
  const [i, r, o] = gu(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (v) => {
      c && (c(v), c = void 0), d();
    }, h = (v) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(v));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (v) => {
      if (v.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(v);
      }
    }, x = (v) => {
      if (!Bm(v))
        return;
      l = !1;
      const w = t(s, v);
      typeof w == "function" && (c = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const xu = (e, t) => t ? e === t ? !0 : xu(e, t.parentElement) : !1, io = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, zm = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function _m(e) {
  return zm.has(e.tagName) || e.isContentEditable === !0;
}
const Um = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Wm(e) {
  return Um.has(e.tagName) || e.isContentEditable === !0;
}
const ci = /* @__PURE__ */ new WeakSet();
function la(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function sr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Hm = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = la(() => {
    if (ci.has(n))
      return;
    sr(n, "down");
    const r = la(() => {
      sr(n, "up");
    }), o = () => sr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ca(e) {
  return io(e) && !mu();
}
const ua = /* @__PURE__ */ new WeakSet();
function Gm(e, t, n = {}) {
  const [i, r, o] = gu(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!ca(a) || ua.has(a))
      return;
    ci.add(l), n.stopPropagation && ua.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), ci.has(l) && ci.delete(l), ca(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || xu(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), tn(a) && (a.addEventListener("focus", (c) => Hm(c, r)), !_m(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const ui = /* @__PURE__ */ new WeakMap();
let di;
const yu = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : cn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], qm = /* @__PURE__ */ yu("inline", "width", "offsetWidth"), Km = /* @__PURE__ */ yu("block", "height", "offsetHeight");
function Ym({ target: e, borderBoxSize: t }) {
  ui.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return qm(e, t);
      },
      get height() {
        return Km(e, t);
      }
    });
  });
}
function Xm(e) {
  e.forEach(Ym);
}
function Qm() {
  typeof ResizeObserver > "u" || (di = new ResizeObserver(Xm));
}
function Zm(e, t) {
  di || Qm();
  const n = Xs(e);
  return n.forEach((i) => {
    let r = ui.get(i);
    r || (r = /* @__PURE__ */ new Set(), ui.set(i, r)), r.add(t), di?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = ui.get(i);
      r?.delete(t), r?.size || di?.unobserve(i);
    });
  };
}
const fi = /* @__PURE__ */ new Set();
let Xt;
function Jm() {
  Xt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    fi.forEach((t) => t(e));
  }, window.addEventListener("resize", Xt);
}
function eg(e) {
  return fi.add(e), Xt || Jm(), () => {
    fi.delete(e), !fi.size && typeof Xt == "function" && (window.removeEventListener("resize", Xt), Xt = void 0);
  };
}
function da(e, t) {
  return typeof e == "function" ? eg(e) : Zm(e, t);
}
function tg(e) {
  return cn(e) && e.tagName === "svg";
}
function ng(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Oc(r, o, s);
  return t ? a(i) : a;
}
const fa = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Qt = () => ({
  x: fa(),
  y: fa()
}), ha = () => ({ min: 0, max: 0 }), ye = () => ({
  x: ha(),
  y: ha()
}), bu = /* @__PURE__ */ new WeakMap();
function Ii(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Mn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const ro = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], ki = ["initial", ...ro];
function Oi(e) {
  if (Ii(e.animate))
    return !0;
  for (let t = 0; t < ki.length; t++)
    if (Mn(e[ki[t]]))
      return !0;
  return !1;
}
function vu(e) {
  return !!(Oi(e) || e.variants);
}
function ig(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ke(r))
      e.addValue(i, r);
    else if (ke(o))
      e.addValue(i, pt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, pt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Ni = { current: null }, so = { current: !1 }, rg = typeof window < "u";
function wu() {
  if (so.current = !0, !!rg)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Ni.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Ni.current = !1;
}
const pa = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Ti = {};
function ku(e) {
  Ti = e;
}
function sg() {
  return Ti;
}
class og {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = _s, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Pe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Oi(n), this.isVariantNode = vu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && ke(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, bu.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (so.current || wu(), this.shouldReduceMotion = Ni.current), process.env.NODE_ENV !== "production" && Li(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), ht(this.notifyUpdate), ht(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && qr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Qc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ie(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = gt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && ie.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Ti) {
      const n = Ti[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ye();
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
    for (let i = 0; i < pa.length; i++) {
      const r = pa[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = ig(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = pt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (As(i) || Ps(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !ze.test(i) && ze.test(n) && (i = zs(t, n))
    ), this.setBaseTarget(t, ke(i) ? i.get() : i)), ke(i) ? i.get() : i;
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
      const o = Gs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ke(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new xi()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    no.render(this.render);
  }
}
class Nu extends og {
  constructor() {
    super(...arguments), this.KeyframeResolver = su;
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
    ke(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class kt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Tu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function ma(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const un = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (U.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = ma(e, t.target.x), i = ma(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, ag = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = ze.parse(e);
    if (r.length > 5)
      return i;
    const o = ze.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = le(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Jr = {
  borderRadius: {
    ...un,
    applyTo: [...Ks]
  },
  borderTopLeftRadius: un,
  borderTopRightRadius: un,
  borderBottomLeftRadius: un,
  borderBottomRightRadius: un,
  boxShadow: ag
};
function Su(e, { layout: t, layoutId: n }) {
  return gt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Jr[e] || e === "opacity");
}
function oo(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ke(i[s]) || r && ke(r[s]) || Su(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function lg(e) {
  return window.getComputedStyle(e);
}
class cg extends Nu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Tu;
  }
  mount(t) {
    _e(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (gt.has(n))
      return this.projection?.isProjecting ? zr(n) : Wc(t, n);
    {
      const i = lg(t), r = (Sc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return to(t, n);
  }
  build(t, n, i) {
    Js(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return oo(t, n, i);
  }
}
const Cu = /* @__PURE__ */ new Set([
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
]), Au = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function ug(e, t, n, i) {
  Tu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Cu.has(r) ? r : jn(r), t.attrs[r]);
}
function Mu(e, t, n) {
  const i = oo(e, t, n);
  for (const r in e)
    if (ke(e[r]) || ke(t[r])) {
      const o = wt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class dg extends Nu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ye;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (gt.has(n)) {
      const i = Uc(n);
      return i && i.default || 0;
    }
    if (eo.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Cu.has(n) ? n : jn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Mu(t, n, i);
  }
  build(t, n, i) {
    uu(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    ug(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Au(t.tagName), super.mount(t);
  }
}
const fg = ki.length;
function Pu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Pu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < fg; n++) {
    const i = ki[n], r = e.props[i];
    (Mn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Eu(e, t) {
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
const hg = [...ro].reverse(), pg = ro.length;
function mg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => nm(e, n, i)));
}
function gg(e) {
  let t = mg(e), n = ga(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = Vt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = Pu(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < pg; w++) {
      const N = hg[w], k = n[N], T = d[N] !== void 0 ? d[N] : f[N], M = Mn(T), P = N === c ? k.isActive : null;
      P === !1 && (x = w);
      let C = T === f[N] && T !== d[N] && M;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !T && !k.prevProp || // Or if the prop doesn't define an animation
      Ii(T) || typeof T == "boolean")
        continue;
      if (N === "exit" && k.isActive && P !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const S = xg(k.prevProp, T);
      let D = S || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !C && M || // If we removed a higher-priority variant (i is in reverse order)
      w > x && M, b = !1;
      const j = Array.isArray(T) ? T : [T];
      let H = j.reduce(o(N), {});
      P === !1 && (H = {});
      const { prevResolvedValues: B = {} } = k, te = {
        ...B,
        ...H
      }, z = (K) => {
        D = !0, p.has(K) && (b = !0, p.delete(K)), k.needsAnimating[K] = !0;
        const F = e.getValue(K);
        F && (F.liveStyle = !1);
      };
      for (const K in te) {
        const F = H[K], Y = B[K];
        if (m.hasOwnProperty(K))
          continue;
        let ae = !1;
        Kr(F) && Kr(Y) ? ae = !Eu(F, Y) || S : ae = F !== Y, ae ? F != null ? z(K) : p.add(K) : F !== void 0 && p.has(K) ? z(K) : k.protectedKeys[K] = !0;
      }
      k.prevProp = T, k.prevResolvedValues = H, k.isActive && (m = { ...m, ...H }), (i || r) && e.blockInitialAnimation && (D = !1);
      const oe = C && S;
      D && (!oe || b) && h.push(...j.map((K) => {
        const F = { type: N };
        if (typeof K == "string" && (i || r) && !oe && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Y } = e, ae = Vt(Y, K);
          if (Y.enteringChildren && ae) {
            const { delayChildren: ge } = ae.transition || {};
            F.delay = Jc(Y.enteringChildren, e, ge);
          }
        }
        return {
          animation: K,
          options: F
        };
      }));
    }
    if (p.size) {
      const w = {};
      if (typeof d.initial != "boolean") {
        const N = Vt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (w.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), T = e.getValue(N);
        T && (T.liveStyle = !0), w[N] = k ?? null;
      }), h.push({ animation: w });
    }
    let v = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (v = !1), i = !1, r = !1, v ? t(h) : Promise.resolve();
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
      n = ga(), r = !0;
    }
  };
}
function xg(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Eu(t, e) : !1;
}
function Tt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function ga() {
  return {
    animate: Tt(!0),
    whileInView: Tt(),
    whileHover: Tt(),
    whileTap: Tt(),
    whileDrag: Tt(),
    whileFocus: Tt(),
    exit: Tt()
  };
}
function es(e, t) {
  e.min = t.min, e.max = t.max;
}
function He(e, t) {
  es(e.x, t.x), es(e.y, t.y);
}
function xa(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Du = 1e-4, yg = 1 - Du, bg = 1 + Du, Ru = 0.01, vg = 0 - Ru, wg = 0 + Ru;
function Le(e) {
  return e.max - e.min;
}
function kg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ya(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = le(t.min, t.max, e.origin), e.scale = Le(n) / Le(t), e.translate = le(n.min, n.max, e.origin) - e.originPoint, (e.scale >= yg && e.scale <= bg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= vg && e.translate <= wg || isNaN(e.translate)) && (e.translate = 0);
}
function wn(e, t, n, i) {
  ya(e.x, t.x, n.x, i ? i.originX : void 0), ya(e.y, t.y, n.y, i ? i.originY : void 0);
}
function ba(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Le(t);
}
function Ng(e, t, n, i) {
  ba(e.x, t.x, n.x, i?.x), ba(e.y, t.y, n.y, i?.y);
}
function va(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Le(t);
}
function Si(e, t, n, i) {
  va(e.x, t.x, n.x, i?.x), va(e.y, t.y, n.y, i?.y);
}
function wa(e, t, n, i, r) {
  return e -= t, e = wi(e, 1 / n, i), r !== void 0 && (e = wi(e, 1 / r, i)), e;
}
function Tg(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (nt.test(t) && (t = parseFloat(t), t = le(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = le(o.min, o.max, i);
  e === o && (a -= t), e.min = wa(e.min, t, n, a, r), e.max = wa(e.max, t, n, a, r);
}
function ka(e, t, [n, i, r], o, s) {
  Tg(e, t[n], t[i], t[r], t.scale, o, s);
}
const Sg = ["x", "scaleX", "originX"], Cg = ["y", "scaleY", "originY"];
function Na(e, t, n, i) {
  ka(e.x, t, Sg, n ? n.x : void 0, i ? i.x : void 0), ka(e.y, t, Cg, n ? n.y : void 0, i ? i.y : void 0);
}
function Ta(e) {
  return e.translate === 0 && e.scale === 1;
}
function Lu(e) {
  return Ta(e.x) && Ta(e.y);
}
function Sa(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Ag(e, t) {
  return Sa(e.x, t.x) && Sa(e.y, t.y);
}
function Ca(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Vu(e, t) {
  return Ca(e.x, t.x) && Ca(e.y, t.y);
}
function Aa(e) {
  return Le(e.x) / Le(e.y);
}
function Ma(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Je(e) {
  return [e("x"), e("y")];
}
function Mg(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Pg = Ks.length, Pa = (e) => typeof e == "string" ? parseFloat(e) : e, Ea = (e) => typeof e == "number" || U.test(e);
function Eg(e, t, n, i, r, o) {
  r ? (e.opacity = le(0, n.opacity ?? 1, Dg(i)), e.opacityExit = le(t.opacity ?? 1, 0, Rg(i))) : o && (e.opacity = le(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Pg; s++) {
    const a = Ks[s];
    let l = Da(t, a), c = Da(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Ea(l) === Ea(c) ? (e[a] = Math.max(le(Pa(l), Pa(c), i), 0), (nt.test(c) || nt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = le(t.rotate || 0, n.rotate || 0, i));
}
function Da(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Dg = /* @__PURE__ */ Fu(0, 0.5, xc), Rg = /* @__PURE__ */ Fu(0.5, 0.95, Ke);
function Fu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ sn(e, t, i));
}
function Iu(e, t, n) {
  const i = ke(e) ? e : pt(e);
  return i.start(Fi("", i, t, n)), i.animation;
}
function Pn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Lg = (e, t) => e.depth - t.depth;
class Vg {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Cs(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    It(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Lg), this.isDirty = !1, this.children.forEach(t);
  }
}
function Fg(e, t) {
  const n = Pe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (ht(i), e(o - t));
  };
  return ie.setup(i, !0), () => ht(i);
}
function hi(e) {
  return ke(e) ? e.get() : e;
}
class Ig {
  constructor() {
    this.members = [];
  }
  add(t) {
    Cs(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (It(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (It(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const pi = {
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
}, or = ["", "X", "Y", "Z"], Og = 1e3;
let $g = 0;
function ar(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Ou(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = iu(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Ou(i);
}
function $u({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = $g++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(zg), this.nodes.forEach(qg), this.nodes.forEach(Kg), this.nodes.forEach(_g);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Vg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new xi()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = cn(s) && !tg(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Fg(h, 250), pi.hasAnimatedSinceResize && (pi.hasAnimatedSinceResize = !1, this.nodes.forEach(Va)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Jg, { onLayoutAnimationStart: x, onLayoutAnimationComplete: v } = c.getProps(), w = !this.targetLayout || !Vu(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...Hs(m, "layout"),
            onPlay: x,
            onComplete: v
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || Va(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), ht(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Yg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Ou(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Wg), this.nodes.forEach(Ra);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(La);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Hg), this.nodes.forEach(Gg), this.nodes.forEach(Bg), this.nodes.forEach(jg)) : this.nodes.forEach(La), this.clearAllSnapshots();
      const a = Pe.now();
      be.delta = Xe(0, 1e3 / 60, a - be.timestamp), be.timestamp = a, be.isProcessing = !0, Qi.update.process(be), Qi.preRender.process(be), Qi.render.process(be), be.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, no.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Ug), this.sharedNodes.forEach(Xg);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Le(this.snapshot.measuredBox.x) && !Le(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ye()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Lu(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || At(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), e0(l), {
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
        return ye();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(t0))) {
        const { scroll: c } = this.root;
        c && (et(a.x, c.offset.x), et(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = ye();
      if (He(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && He(a, s), et(a.x, d.offset.x), et(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || ye();
      He(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (et(c.x, -f.scroll.offset.x), et(c.y, -f.scroll.offset.y)), At(f.latestValues) && li(c, f.latestValues, f.layout?.layoutBox);
      }
      return At(this.latestValues) && li(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = ye();
      He(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!At(c.latestValues))
          continue;
        let d;
        c.instance && (Qr(c.latestValues) && c.updateSnapshot(), d = ye(), He(d, c.measurePageBox())), Na(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return At(this.latestValues) && Na(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== be.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = be.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ye(), this.targetWithTransforms = ye()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Ng(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : He(this.target, this.layout.layoutBox), pu(this.target, this.targetDelta)) : He(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Qr(this.parent.latestValues) || hu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ye(), this.relativeTargetOrigin = ye(), Si(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), He(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === be.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      He(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Dm(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ye());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (xa(this.prevProjectionDelta.x, this.projectionDelta.x), xa(this.prevProjectionDelta.y, this.projectionDelta.y)), wn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !Ma(this.projectionDelta.x, this.prevProjectionDelta.x) || !Ma(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Qt(), this.projectionDelta = Qt(), this.projectionDeltaWithTransform = Qt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Qt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = ye(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, v = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(v && !N && this.options.crossfade === !0 && !this.path.some(Zg));
      this.animationProgress = 0;
      let T;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, S = M?.(C);
        S ? (h.x.translate = S.x, h.x.scale = le(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = S.y, h.y.scale = le(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Fa(h.x, s.x, C), Fa(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Si(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Qg(this.relativeTarget, this.relativeTargetOrigin, p, C), T && Ag(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = ye()), He(T, this.relativeTarget)), v && (this.animationValues = f, Eg(f, d, this.latestValues, C, k, N)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (ht(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        pi.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = pt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Iu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), ip(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Og), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Bu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || ye();
          const f = Le(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Le(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        He(a, d), li(a, c), wn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Ig()), this.sharedNodes.get(s).add(a);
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
      l.z && ar("z", s, c, this.animationValues);
      for (let d = 0; d < or.length; d++)
        ar(`rotate${or[d]}`, s, c, this.animationValues), ar(`skew${or[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = hi(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = hi(a?.pointerEvents) || ""), this.hasProjected && !At(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = Mg(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Jr) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: v, isCSSVariable: w } = Jr[m], N = f === "none" ? d[m] : x(d[m], c);
        if (v) {
          const k = v.length;
          for (let T = 0; T < k; T++)
            s[v[T]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? hi(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Ra), this.root.sharedNodes.clear();
    }
  };
}
function Bg(e) {
  e.updateLayout();
}
function jg(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Je((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Le(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      es(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Bu(r, t.layoutBox, n) && Je((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Le(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Qt();
    wn(s, n, t.layoutBox);
    const a = Qt();
    o ? wn(a, e.applyTransform(i, !0), t.measuredBox) : wn(a, n, t.layoutBox);
    const l = !Lu(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = ye();
          Si(m, t.layoutBox, f.layoutBox, p);
          const x = ye();
          Si(x, n, h.layoutBox, p), Vu(m, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function zg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function _g(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Ug(e) {
  e.clearSnapshot();
}
function Ra(e) {
  e.clearMeasurements();
}
function Wg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function La(e) {
  e.isLayoutDirty = !1;
}
function Hg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Gg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Va(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function qg(e) {
  e.resolveTargetDelta();
}
function Kg(e) {
  e.calcProjection();
}
function Yg(e) {
  e.resetSkewAndRotation();
}
function Xg(e) {
  e.removeLeadSnapshot();
}
function Fa(e, t, n) {
  e.translate = le(t.translate, 0, n), e.scale = le(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ia(e, t, n, i) {
  e.min = le(t.min, n.min, i), e.max = le(t.max, n.max, i);
}
function Qg(e, t, n, i) {
  Ia(e.x, t.x, n.x, i), Ia(e.y, t.y, n.y, i);
}
function Zg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Jg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Oa = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), $a = Oa("applewebkit/") && !Oa("chrome/") ? Math.round : Ke;
function Ba(e) {
  e.min = $a(e.min), e.max = $a(e.max);
}
function e0(e) {
  Ba(e.x), Ba(e.y);
}
function Bu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !kg(Aa(t), Aa(n), 0.2);
}
function t0(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const n0 = $u({
  attachResizeListener: (e, t) => Pn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), lr = {
  current: void 0
}, ju = $u({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!lr.current) {
      const e = new n0({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), lr.current = e;
    }
    return lr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), $i = an({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function ja(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function i0(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = ja(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : ja(e[r], null);
        }
      };
  };
}
function r0(...e) {
  return Di.useCallback(i0(...e), e);
}
class s0 extends Di.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (tn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = tn(i) && i.offsetWidth || 0, o = tn(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function o0({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Ue(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Te($i), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = r0(a, d);
  return ms(() => {
    const { width: h, height: p, top: m, left: x, right: v, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", T = n === "left" ? k ? `right: ${v}` : `left: ${x}` : k ? `left: ${x}` : `right: ${v}`, M = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${T}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(s0, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Di.cloneElement(e, { ref: f }) });
}
const a0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = Fn(l0), f = Ue(), h = V(n), p = V(i);
  Tn(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = we(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (v) => {
      d.set(v, !0);
      for (const w of d.values())
        if (!w)
          return;
      i && i();
    },
    register: (v) => (d.set(v, !1), () => {
      d.delete(v), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (x = { ...x }), we(() => {
    d.forEach((v, w) => d.set(w, !1));
  }, [n]), Di.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(o0, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(In.Provider, { value: x, children: e });
};
function l0() {
  return /* @__PURE__ */ new Map();
}
function zu(e = !0) {
  const t = Te(In);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Ue();
  W(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ue(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function c0() {
  return u0(Te(In));
}
function u0(e) {
  return e === null ? !0 : e.isPresent;
}
const Xn = (e) => e.key || "";
function za(e) {
  const t = [];
  return xf.forEach(e, (n) => {
    yf(n) && t.push(n);
  }), t;
}
const Ee = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = zu(s), h = we(() => za(e), [e]), p = s && !d ? [] : h.map(Xn), m = V(!0), x = V(h), v = Fn(() => /* @__PURE__ */ new Map()), w = V(/* @__PURE__ */ new Set()), [N, k] = I(h), [T, M] = I(h);
  Tn(() => {
    s && !d && !T.length && f?.();
  }, [d, s, T.length, f]), Tn(() => {
    m.current = !1, x.current = h;
    for (let S = 0; S < T.length; S++) {
      const D = Xn(T[S]);
      p.includes(D) ? (v.delete(D), w.current.delete(D)) : v.get(D) !== !0 && v.set(D, !1);
    }
  }, [T, p.length, p.join("-")]);
  const P = [];
  if (h !== N) {
    let S = [...h], D = 0;
    for (const b of T) {
      const j = p.indexOf(Xn(b));
      j === -1 ? (S.splice(D++, 0, b), P.push(b)) : D = j + P.length + 1;
    }
    return o === "wait" && P.length && (S = P), M(za(S)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Te(Ss);
  return u(Q, { children: T.map((S) => {
    const D = Xn(S), b = s && !d ? !1 : h === T || p.includes(D), j = () => {
      if (w.current.has(D))
        return;
      if (v.has(D))
        w.current.add(D), v.set(D, !0);
      else
        return;
      let H = !0;
      v.forEach((B) => {
        B || (H = !1);
      }), H && (C?.(), M(x.current), s && f?.(), i && i());
    };
    return u(a0, { isPresent: b, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: b ? void 0 : j, anchorX: a, anchorY: l, children: S }, D);
  }) });
}, _u = an({ strict: !1 }), _a = {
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
let Ua = !1;
function d0() {
  if (Ua)
    return;
  const e = {};
  for (const t in _a)
    e[t] = {
      isEnabled: (n) => _a[t].some((i) => !!n[i])
    };
  ku(e), Ua = !0;
}
function Uu() {
  return d0(), sg();
}
function f0(e) {
  const t = Uu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  ku(t);
}
const Bi = /* @__PURE__ */ an({});
function h0(e, t) {
  if (Oi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Mn(n) ? n : void 0,
      animate: Mn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function p0(e) {
  const { initial: t, animate: n } = h0(e, Te(Bi));
  return we(() => ({ initial: t, animate: n }), [Wa(t), Wa(n)]);
}
function Wa(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const ao = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Wu(e, t, n) {
  for (const i in t)
    !ke(t[i]) && !Su(i, n) && (e[i] = t[i]);
}
function m0({ transformTemplate: e }, t) {
  return we(() => {
    const n = ao();
    return Js(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function g0(e, t) {
  const n = e.style || {}, i = {};
  return Wu(i, n, e), Object.assign(i, m0(e, t)), i;
}
function x0(e, t) {
  const n = {}, i = g0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Hu = () => ({
  ...ao(),
  attrs: {}
});
function y0(e, t, n, i) {
  const r = we(() => {
    const o = Hu();
    return uu(o, t, Au(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Wu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const b0 = /* @__PURE__ */ new Set([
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
function Ci(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || b0.has(e);
}
function v0(e, t) {
  return e.startsWith("on") ? !Ci(e) : t?.(e) ?? !Ci(e);
}
function w0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ke(e[o]) || (v0(o, i) || n === !0 && Ci(o) || !t && !Ci(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const k0 = [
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
function lo(e) {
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
      !!(k0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function N0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? lo(e) ? y0 : x0)(t, i, r, e), d = w0(t, typeof e == "string", o, a), f = e !== gs ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = we(() => ke(h) ? h.get() : h, [h]);
  return bf(e, {
    ...f,
    children: p
  });
}
function T0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: S0(n, i, r, e),
    renderState: t()
  };
}
function S0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = hi(o[h]);
  let { initial: s, animate: a } = e;
  const l = Oi(e), c = vu(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !Ii(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = Gs(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: v, ...w } = m;
        for (const N in w) {
          let k = w[N];
          if (Array.isArray(k)) {
            const T = d ? k.length - 1 : 0;
            k = k[T];
          }
          k !== null && (r[N] = k);
        }
        for (const N in x)
          r[N] = x[N];
      }
    }
  }
  return r;
}
const Gu = (e) => (t, n) => {
  const i = Te(Bi), r = Te(In), o = () => T0(e, t, i, r);
  return n ? o() : Fn(o);
}, C0 = /* @__PURE__ */ Gu({
  scrapeMotionValuesFromProps: oo,
  createRenderState: ao
}), A0 = /* @__PURE__ */ Gu({
  scrapeMotionValuesFromProps: Mu,
  createRenderState: Hu
}), M0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function P0(e, t, n) {
  const i = V(n);
  ms(() => {
    i.current = n;
  });
  const r = V(null);
  return ue((o) => {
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
const qu = an({});
function Ht(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function E0(e, t, n, i, r, o) {
  const { visualElement: s } = Te(Bi), a = Te(_u), l = Te(In), c = Te($i), d = c.reducedMotion, f = c.skipAnimations, h = V(null), p = V(!1);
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
  const m = h.current, x = Te(qu);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && D0(h.current, n, r, x);
  const v = V(!1);
  ms(() => {
    m && v.current && m.update(n, l);
  });
  const w = n[nu], N = V(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return Tn(() => {
    p.current = !0, m && (v.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), W(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function D0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Ku(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Ht(a),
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
function Ku(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Ku(e.parent);
}
function cr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && f0(i);
  const o = n ? n === "svg" : lo(e), s = o ? A0 : C0;
  function a(c, d) {
    let f;
    const h = {
      ...Te($i),
      ...c,
      layoutId: R0(c)
    }, { isStatic: p, isValidProp: m } = h, x = p0(c), v = s(c, p);
    if (!p && typeof window < "u") {
      L0(h, i);
      const w = V0(h);
      f = w.MeasureLayout, x.visualElement = E0(e, v, h, r, w.ProjectionNode, o);
    }
    return g(Bi.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, N0(e, c, P0(v, x.visualElement, d), v, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = xs(a);
  return l[M0] = e, l;
}
function R0({ layoutId: e }) {
  const t = Te(Ss).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function L0(e, t) {
  const n = Te(_u).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? $t(!1, i, "lazy-strict-mode") : _e(!1, i, "lazy-strict-mode");
  }
}
function V0(e) {
  const t = Uu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function F0(e, t) {
  if (typeof Proxy > "u")
    return cr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => cr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Li(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, cr(s, void 0, e, t)), n.get(s))
  });
}
const I0 = (e, t) => t.isSVG ?? lo(e) ? new dg(t) : new cg(t, {
  allowProjection: e !== gs
});
class O0 extends kt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = gg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Ii(t) && (this.unmountControls = t.subscribe(this.node));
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
let $0 = 0;
class B0 extends kt {
  constructor() {
    super(...arguments), this.id = $0++, this.isExitComplete = !1;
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
          const a = Vt(this.node, o, s);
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
const j0 = {
  animation: {
    Feature: O0
  },
  exit: {
    Feature: B0
  }
};
function zn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const z0 = (e) => (t) => io(t) && e(t, zn(t));
function kn(e, t, n, i) {
  return Pn(e, t, z0(n), i);
}
const Yu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Ha = (e, t) => Math.abs(e - t);
function _0(e, t) {
  const n = Ha(e.x, t.x), i = Ha(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ga = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Xu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Qn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = ur(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, v = _0(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !v)
        return;
      const { point: w } = m, { timestamp: N } = be;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: T } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Qn(x, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: v, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = ur(m.type === "pointercancel" ? this.lastMoveEventInfo : Qn(x, this.transformPagePoint), this.history);
      this.startEvent && v && v(m, k), w && w(m, k);
    }, !io(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = zn(t), c = Qn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = be;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, ur(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = On(kn(this.contextWindow, "pointermove", this.handlePointerMove, p), kn(this.contextWindow, "pointerup", this.handlePointerUp, p), kn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Ga.has(i.overflowX) || Ga.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), ie.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), ht(this.updatePoint);
  }
}
function Qn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function qa(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ur({ point: e }, t) {
  return {
    point: e,
    delta: qa(e, Qu(t)),
    offset: qa(e, U0(t)),
    velocity: W0(t, 0.1)
  };
}
function U0(e) {
  return e[0];
}
function Qu(e) {
  return e[e.length - 1];
}
function W0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Qu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ie(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ie(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ je(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function H0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? le(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? le(n, e, i.max) : Math.min(e, n)), e;
}
function Ka(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function G0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Ka(e.x, n, r),
    y: Ka(e.y, t, i)
  };
}
function Ya(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function q0(e, t) {
  return {
    x: Ya(e.x, t.x),
    y: Ya(e.y, t.y)
  };
}
function K0(e, t) {
  let n = 0.5;
  const i = Le(e), r = Le(t);
  return r > i ? n = /* @__PURE__ */ sn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ sn(e.min, e.max - r, t.min)), Xe(0, 1, n);
}
function Y0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const ts = 0.35;
function X0(e = ts) {
  return e === !1 ? e = 0 : e === !0 && (e = ts), {
    x: Xa(e, "left", "right"),
    y: Xa(e, "top", "bottom")
  };
}
function Xa(e, t, n) {
  return {
    min: Qa(e, t),
    max: Qa(e, n)
  };
}
function Qa(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Q0 = /* @__PURE__ */ new WeakMap();
class Z0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ye(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(zn(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = $m(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Je((w) => {
        let N = this.getAxisMotionValue(w).get() || 0;
        if (nt.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const T = k.layout.layoutBox[w];
            T && (N = Le(T) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[w] = N;
      }), x && ie.update(() => x(f, h), !1, !0), Yr(this.visualElement, "transform");
      const { animationState: v } = this.visualElement;
      v && v.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: v } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = ex(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), v && ie.update(() => v(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Xu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Yu(this.visualElement),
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
    if (!i || !Zn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = H0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Ht(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = G0(i.layoutBox, t) : this.constraints = !1, this.elastic = X0(n), r !== this.constraints && !Ht(t) && i && this.constraints && !this.hasMutatedConstraints && Je((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Y0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Ht(t))
      return !1;
    const i = t.current;
    _e(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Rm(i, r.root, this.visualElement.getTransformPagePoint());
    let s = q0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Pm(s));
      this.hasMutatedConstraints = !!a, a && (s = fu(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Je((d) => {
      if (!Zn(d, n, this.currentDirection))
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
    return Yr(this.visualElement, t), i.start(Fi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Je((t) => this.getAxisMotionValue(t).stop());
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
    Je((n) => {
      const { drag: i } = this.getProps();
      if (!Zn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - le(s, a, 0.5) + l);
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
    if (!Ht(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Je((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = K0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Je((s) => {
      if (!Zn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(le(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Q0.set(this.visualElement, this);
    const t = this.visualElement.current, n = kn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && Wm(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Ht(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = J0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ie.read(r);
    const a = Pn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Je((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = ts, dragMomentum: a = !0 } = t;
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
function Za(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function J0(e, t, n) {
  const i = da(e, Za(n)), r = da(t, Za(n));
  return () => {
    i(), r();
  };
}
function Zn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function ex(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class tx extends kt {
  constructor(t) {
    super(t), this.removeGroupControls = Ke, this.removeListeners = Ke, this.controls = new Z0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Ke;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const dr = (e) => (t, n) => {
  e && ie.update(() => e(t, n), !1, !0);
};
class nx extends kt {
  constructor() {
    super(...arguments), this.removePointerDownListener = Ke;
  }
  onPointerDown(t) {
    this.session = new Xu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Yu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: dr(t),
      onStart: dr(n),
      onMove: dr(i),
      onEnd: (o, s) => {
        delete this.session, r && ie.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = kn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let fr = !1;
class ix extends vf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), fr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), pi.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), fr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ie.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), no.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    fr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Zu(e) {
  const [t, n] = zu(), i = Te(Ss);
  return u(ix, { ...e, layoutGroup: i, switchLayoutGroup: Te(qu), isPresent: t, safeToRemove: n });
}
const rx = {
  pan: {
    Feature: nx
  },
  drag: {
    Feature: tx,
    ProjectionNode: ju,
    MeasureLayout: Zu
  }
};
function Ja(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ie.postRender(() => o(t, zn(t)));
}
class sx extends kt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = jm(t, (n, i) => (Ja(this.node, i, "Start"), (r) => Ja(this.node, r, "End"))));
  }
  unmount() {
  }
}
class ox extends kt {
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
    this.unmount = On(Pn(this.node.current, "focus", () => this.onFocus()), Pn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function el(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ie.postRender(() => o(t, zn(t)));
}
class ax extends kt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Gm(t, (r, o) => (el(this.node, o, "Start"), (s, { success: a }) => el(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const ns = /* @__PURE__ */ new WeakMap(), hr = /* @__PURE__ */ new WeakMap(), lx = (e) => {
  const t = ns.get(e.target);
  t && t(e);
}, cx = (e) => {
  e.forEach(lx);
};
function ux({ root: e, ...t }) {
  const n = e || document;
  hr.has(n) || hr.set(n, {});
  const i = hr.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(cx, { root: e, ...t })), i[r];
}
function dx(e, t, n) {
  const i = ux(t);
  return ns.set(e, n), i.observe(e), () => {
    ns.delete(e), i.unobserve(e);
  };
}
const fx = {
  some: 0,
  all: 1
};
class hx extends kt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : fx[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = dx(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(px(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function px({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const mx = {
  inView: {
    Feature: hx
  },
  tap: {
    Feature: ax
  },
  focus: {
    Feature: ox
  },
  hover: {
    Feature: sx
  }
}, gx = {
  layout: {
    ProjectionNode: ju,
    MeasureLayout: Zu
  }
}, xx = {
  ...j0,
  ...mx,
  ...rx,
  ...gx
}, yx = /* @__PURE__ */ F0(xx, I0);
function Ju(e) {
  const t = Fn(() => pt(e)), { isStatic: n } = Te($i);
  if (n) {
    const [, i] = I(e);
    W(() => t.on("change", i), []);
  }
  return t;
}
function ed(e, t) {
  const n = Ju(t()), i = () => n.set(t());
  return i(), Tn(() => {
    const r = () => ie.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), ht(i);
    };
  }), n;
}
function bx(e) {
  bn.current = [], e();
  const t = ed(bn.current, e);
  return bn.current = void 0, t;
}
function vx(e, t, n, i) {
  if (typeof e == "function")
    return bx(e);
  const o = typeof t == "function" ? t : ng(t, n, i), s = Array.isArray(e) ? tl(e, o) : tl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function tl(e, t) {
  const n = Fn(() => []);
  return ed(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function he() {
  !so.current && wu();
  const [e] = I(Ni.current);
  return process.env.NODE_ENV !== "production" && Li(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function co(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function td(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && co(t) ? Xs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function wx(e, t, n) {
  return e * (t + 1) + n * t;
}
function nl(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function kx(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (It(e, r), i--);
  }
}
function Nx(e, t, n, i, r, o) {
  kx(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: le(r, o, i[s]),
      easing: /* @__PURE__ */ wc(n, s)
    });
}
function Tx(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Sx(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Cx = "easeInOut", pr = 20;
function Ax(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, nl(f, m.at, d, c));
      continue;
    }
    let [x, v, w = {}] = m;
    w.at !== void 0 && (f = nl(f, w.at, d, c));
    let N = 0;
    const k = (T, M, P, C = 0, S = 0) => {
      const D = Mx(T), { delay: b = 0, times: j = Bc(D), type: H = t.type || "keyframes", repeat: B, repeatType: te, repeatDelay: z = 0, ...oe } = M;
      let { ease: J = t.ease || "easeOut", duration: K } = M;
      const F = typeof b == "function" ? b(C, S) : b, Y = D.length, ae = Ws(H) ? H : r?.[H || "keyframes"];
      if (Y <= 2 && ae) {
        let $ = 100;
        if (Y === 2 && Dx(D)) {
          const L = D[1] - D[0];
          $ = Math.abs(L);
        }
        const y = {
          ...t,
          ...oe
        };
        K !== void 0 && (y.duration = /* @__PURE__ */ Ie(K));
        const R = Vc(y, $, ae);
        J = R.ease, K = R.duration;
      }
      K ?? (K = o);
      const ge = f + F;
      j.length === 1 && j[0] === 0 && (j[1] = 1);
      const Ve = j.length - D.length;
      if (Ve > 0 && $c(j, Ve), D.length === 1 && D.unshift(null), B && $t(B < pr, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${pr} or apply repeat at the sequence level instead.`), B && B < pr) {
        const $ = K > 0 ? z / K : 0;
        K = wx(K, B, z);
        const y = [...D], R = [...j];
        J = Array.isArray(J) ? [...J] : [J];
        const L = [...J], q = te === "reverse" || te === "mirror";
        let A = y, _ = L;
        q && (A = [...y].reverse(), te === "reverse" && (_ = [...L].reverse().map((E) => typeof E == "function" ? /* @__PURE__ */ Es(E) : E)));
        for (let E = 0; E < B; E++) {
          const me = q && E % 2 === 0, re = me ? A : y, Ne = me ? _ : L, Qe = (E + 1) * (1 + $);
          $ > 0 && (D.push(D[D.length - 1]), j.push(Qe), J.push("linear")), D.push(...re);
          for (let $e = 0; $e < re.length; $e++)
            j.push(R[$e] + Qe), J.push($e === 0 ? "linear" : /* @__PURE__ */ wc(Ne, $e - 1));
        }
        Tx(j, B, $);
      }
      const pe = ge + K;
      Nx(P, D, J, j, ge, pe), N = Math.max(F + K, N), h = Math.max(pe, h);
    };
    if (ke(x)) {
      const T = il(x, a);
      k(v, w, rl("default", T));
    } else {
      const T = td(x, v, i, l), M = T.length;
      for (let P = 0; P < M; P++) {
        v = v, w = w;
        const C = T[P], S = il(C, a);
        for (const D in v)
          k(v[D], Px(w, D), rl(D, S), P, M);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const v = p[x];
      v.sort(Sx);
      const w = [], N = [], k = [];
      for (let C = 0; C < v.length; C++) {
        const { at: S, value: D, easing: b } = v[C];
        w.push(D), N.push(/* @__PURE__ */ sn(0, h, S)), k.push(b || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(Cx)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const T = s.get(m);
      T.keyframes[x] = w;
      const { type: M, ...P } = t;
      T.transition[x] = {
        ...P,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function il(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function rl(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Mx(e) {
  return Array.isArray(e) ? e : [e];
}
function Px(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Ex = (e) => typeof e == "number", Dx = (e) => e.every(Ex);
function Rx(e, t) {
  return ke(e) || typeof e == "number" || typeof e == "string" && !co(t);
}
function nd(e, t, n, i) {
  const r = [];
  if (Rx(e, t))
    r.push(Iu(e, co(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = td(e, t, i), s = o.length;
    _e(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Im(l, t, c, bu.get(l))) : r.push(...lu(um(l) ?? Om, l, t, c));
    }
  }
  return r;
}
function Lx(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = pt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return Ax(r, t, n, { spring: An }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...nd(l, s, a));
  }), i;
}
function Vx(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Fx(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Vx(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = Lx(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = nd(o, s, { ...d, ...p }, t);
    }
    const f = new Ip(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      It(t.animations, f);
    })), f;
  }
  return r;
}
const mr = Object.assign(Fx(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: cm,
  removeEffect: ou
}), X = yx;
function En(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function j2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function id(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function _n(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : id(t);
}
function rd(e, t = Date.now()) {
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
function Ix(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function z2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function De(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Ox = typeof window > "u" ? W : qe, $x = de.out;
function uo(e) {
  const t = V(null), [n, i] = I(0), [r, o] = I(!1), [s, a] = I(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), Ox(() => {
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
  const c = he();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Z.settle, ease: $x },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Bx = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Ai(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function jx({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  W(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: _n(r) });
}
function sd({ open: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u(
    X.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: de.out },
      children: /* @__PURE__ */ u(G, { name: "chevron-down" })
    }
  );
}
function od({ open: e, id: t, className: n, children: i }) {
  const r = uo(e);
  return /* @__PURE__ */ u(X.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function zx(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Ai(e, Date.now()))} seconds`;
  const n = Ai(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function ad({ step: e, defaultOpen: t }) {
  const [n, i] = I(t ?? e.status === "failed");
  W(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ue(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(G, { name: Bx[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(jx, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: _n(Ai(e, Date.now())) }),
          c ? /* @__PURE__ */ u(sd, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: zx(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(od, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function _x(e) {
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
function Ux({ steps: e, defaultCollapsed: t }) {
  const [n, i] = I(!t), r = Ue();
  W(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Ai(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(G, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            _n(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(sd, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(od, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(ad, { step: s }, s.id)) })
  ] });
}
function Wx({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: _x(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Ux, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(ad, { step: n.step }, n.step.id)
  ) });
}
function Hx({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(G, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(G, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: O("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(G, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function Gx({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return W(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(Q, { children: _n(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function _2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? En(e.revision) : null,
    n ? /* @__PURE__ */ u(Gx, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? id(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(G, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(G, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(Wx, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(Hx, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function sl(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Dn = zi(/[A-Za-z]/), fo = zi(/[\dA-Za-z]/);
function qx(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Zt(e) {
  return e !== null && e < -2;
}
function Oe(e) {
  return e !== null && (e < 0 || e === 32);
}
function ct(e) {
  return e === -2 || e === -1 || e === 32;
}
const ji = zi(new RegExp("\\p{P}|\\p{S}", "u")), Ot = zi(/\s/);
function zi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Kx(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const _i = (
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
      return Zx;
    if (typeof e == "function")
      return Ui(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Yx(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Xx(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Qx(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Yx(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = _i(e[n]);
  return Ui(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function Xx(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Ui(n);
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
function Qx(e) {
  return Ui(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Ui(e) {
  return t;
  function t(n, i, r) {
    return !!(Jx(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Zx() {
  return !0;
}
function Jx(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const ld = [], e1 = !0, Nn = !1, is = "skip";
function cd(e, t, n, i) {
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
  const c = _i(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const x = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof x.type == "string") {
      const w = (
        // `hast`
        typeof x.tagName == "string" ? x.tagName : (
          // `xast`
          typeof x.name == "string" ? x.name : void 0
        )
      );
      Object.defineProperty(v, "name", {
        value: "node (" + (h.type + (w ? "<" + w + ">" : "")) + ")"
      });
    }
    return v;
    function v() {
      const w = !o || c(h, p, m[m.length - 1] || void 0);
      let N = ld;
      if (a && w && (N = ol(a(h, m, p)), N[0] === Nn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== is) {
          let T = (r ? -1 : k.children.length) + d;
          const M = [...m, k];
          for (; T > -1 && T < k.children.length; ) {
            const P = k.children[T], C = f(P, T, M)();
            if (C[0] === Nn)
              return C;
            T = typeof C[1] == "number" ? C[1] : T + d;
          }
        }
      }
      if (l && w) {
        const k = ol(l(h, m, p));
        if (k[0] === is)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Nn || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function ol(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [e1, e] : e == null ? ld : [e];
}
function t1(e, t, n) {
  const r = _i((n || {}).ignore || []), o = n1(t);
  let s = -1;
  for (; ++s < o.length; )
    cd(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return is;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, v = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const T = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let P = m(...N, M);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = T + 1;
      else {
        if (x !== T && k({ type: "text", value: c.value.slice(x, T) }), Array.isArray(P))
          for (const C of P) k(C);
        else P && k(P);
        x = T + N[0].length, v = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return v ? (x < c.value.length && k({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...w)) : w = [c], f + w.length;
    function k(T) {
      const M = w[w.length - 1];
      M && M.type === "text" && T.type === "text" ? M.value += T.value : w.push(T);
    }
  }
}
function n1(e) {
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
    t.push([i1(r[0]), r1(r[1])]);
  }
  return t;
}
function i1(e) {
  return typeof e == "string" ? new RegExp(Kx(e), "g") : e;
}
function r1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const gr = "phrasing", xr = ["autolink", "link", "image", "label"];
function s1() {
  return {
    transforms: [f1],
    enter: {
      literalAutolink: a1,
      literalAutolinkEmail: yr,
      literalAutolinkHttp: yr,
      literalAutolinkWww: yr
    },
    exit: {
      literalAutolink: d1,
      literalAutolinkEmail: u1,
      literalAutolinkHttp: l1,
      literalAutolinkWww: c1
    }
  };
}
function o1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: gr,
        notInConstruct: xr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: gr,
        notInConstruct: xr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: gr,
        notInConstruct: xr
      }
    ]
  };
}
function a1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function yr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function l1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function c1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function u1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function d1(e) {
  this.exit(e);
}
function f1(e) {
  t1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, h1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, p1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function h1(e, t, n, i, r) {
  let o = "";
  if (!ud(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !m1(n)))
    return !1;
  const s = g1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function p1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !ud(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function m1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function g1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = sl(e, "(");
  let o = sl(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function ud(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Ot(n) || ji(n)) && (!t || n !== 47);
}
function Un(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
dd.peek = S1;
function x1() {
  this.buffer();
}
function y1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function b1() {
  this.buffer();
}
function v1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function w1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Un(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function k1(e) {
  this.exit(e);
}
function N1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Un(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function T1(e) {
  this.exit(e);
}
function S1() {
  return "[";
}
function dd(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function C1() {
  return {
    enter: {
      gfmFootnoteCallString: x1,
      gfmFootnoteCall: y1,
      gfmFootnoteDefinitionLabelString: b1,
      gfmFootnoteDefinition: v1
    },
    exit: {
      gfmFootnoteCallString: w1,
      gfmFootnoteCall: k1,
      gfmFootnoteDefinitionLabelString: N1,
      gfmFootnoteDefinition: T1
    }
  };
}
function A1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: dd },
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
        t ? fd : M1
      )
    )), c(), l;
  }
}
function M1(e, t, n) {
  return t === 0 ? e : fd(e, t, n);
}
function fd(e, t, n) {
  return (n ? "" : "    ") + e;
}
const P1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ho.attention = V1;
ho.peek = F1;
function E1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: R1 },
    exit: { strikethrough: L1 }
  };
}
function D1() {
  return {
    handlers: { delete: ho },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: P1
      }
    ]
  };
}
function R1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function L1(e) {
  this.exit(e);
}
function ho(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function V1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function F1() {
  return "~";
}
function I1(e) {
  return e.length;
}
function O1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || I1, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], v = [];
    let w = -1;
    for (e[d].length > c && (c = e[d].length); ++w < e[d].length; ) {
      const N = $1(e[d][w]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        v[w] = k, (l[w] === void 0 || k > l[w]) && (l[w] = k);
      }
      x.push(N);
    }
    s[d] = x, a[d] = v;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = al(i[f]);
  else {
    const x = al(i);
    for (; ++f < c; )
      o[f] = x;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const x = o[f];
    let v = "", w = "";
    x === 99 ? (v = ":", w = ":") : x === 108 ? v = ":" : x === 114 && (w = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - v.length - w.length
    );
    const k = v + "-".repeat(N) + w;
    n.alignDelimiters !== !1 && (N = v.length + N + w.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = k;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const x = s[d], v = a[d], w = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < w; ) {
      const k = x[f] || "";
      let T = "", M = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (v[f] || 0), C = o[f];
        if (C === 114)
          T = " ".repeat(P);
        else if (C === 99) {
          const S = P / 2;
          P % 2 ? (T = " ".repeat(S + 0.5), M = " ".repeat(S - 0.5)) : (T = " ".repeat(S), M = T);
        } else
          M = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(T), N.push(k), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function $1(e) {
  return e == null ? "" : String(e);
}
function al(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function B1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    j1
  );
  return r(), s;
}
function j1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function z1(e, t) {
  return ll(e, t.inConstruct, !0) && !ll(e, t.notInConstruct, !1);
}
function ll(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function cl(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && z1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function _1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function U1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function W1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function H1(e, t, n, i) {
  const r = W1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (U1(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, G1);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(_1(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function G1(e, t, n) {
  return (n ? "" : "    ") + e;
}
function po(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function q1(e, t, n, i) {
  const r = po(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function K1(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Rn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Mi(e) {
  if (e === null || Oe(e) || Ot(e))
    return 1;
  if (ji(e))
    return 2;
}
function Pi(e, t, n) {
  const i = Mi(e), r = Mi(t);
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
hd.peek = Y1;
function hd(e, t, n, i) {
  const r = K1(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Pi(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Rn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Pi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Rn(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Y1(e, t, n) {
  return n.options.emphasis || "*";
}
function pd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), cd(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const X1 = {};
function mo(e, t) {
  const n = X1, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return md(e, i, r);
}
function md(e, t, n) {
  if (Q1(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return ul(e.children, t, n);
  }
  return Array.isArray(e) ? ul(e, t, n) : "";
}
function ul(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = md(e[r], t, n);
  return i.join("");
}
function Q1(e) {
  return !!(e && typeof e == "object");
}
function Z1(e, t) {
  let n = !1;
  return pd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Nn;
  }), !!((!e.depth || e.depth < 3) && mo(e) && (t.options.setext || n));
}
function J1(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Z1(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Rn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
gd.peek = ey;
function gd(e) {
  return e.value || "";
}
function ey() {
  return "<";
}
xd.peek = ty;
function xd(e, t, n, i) {
  const r = po(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function ty() {
  return "!";
}
yd.peek = ny;
function yd(e, t, n, i) {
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
function ny() {
  return "!";
}
bd.peek = iy;
function bd(e, t, n) {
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
function iy() {
  return "`";
}
function vd(e, t) {
  const n = mo(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
wd.peek = ry;
function wd(e, t, n, i) {
  const r = po(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (vd(e, n)) {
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
function ry(e, t, n) {
  return vd(e, n) ? "<" : "[";
}
kd.peek = sy;
function kd(e, t, n, i) {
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
function sy() {
  return "[";
}
function go(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function oy(e) {
  const t = go(e), n = e.options.bulletOther;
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
function ay(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Nd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function ly(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? ay(n) : go(n);
  const a = e.ordered ? s === "." ? ")" : "." : oy(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Nd(n) === s && d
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
function cy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function uy(e, t, n, i) {
  const r = cy(n);
  let o = n.bulletCurrent || go(n);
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
function dy(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const fy = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  _i([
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
function hy(e, t, n, i) {
  return (e.children.some(function(s) {
    return fy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function py(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Td.peek = my;
function Td(e, t, n, i) {
  const r = py(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Pi(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Rn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Pi(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Rn(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function my(e, t, n) {
  return n.options.strong || "*";
}
function gy(e, t, n, i) {
  return n.safe(e.value, i);
}
function xy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function yy(e, t, n) {
  const i = (Nd(n) + (n.options.ruleSpaces ? " " : "")).repeat(xy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const rs = {
  blockquote: B1,
  break: cl,
  code: H1,
  definition: q1,
  emphasis: hd,
  hardBreak: cl,
  heading: J1,
  html: gd,
  image: xd,
  imageReference: yd,
  inlineCode: bd,
  link: wd,
  linkReference: kd,
  list: ly,
  listItem: uy,
  paragraph: dy,
  root: hy,
  strong: Td,
  text: gy,
  thematicBreak: yy
};
function by() {
  return {
    enter: {
      table: vy,
      tableData: dl,
      tableHeader: dl,
      tableRow: ky
    },
    exit: {
      codeText: Ny,
      table: wy,
      tableData: br,
      tableHeader: br,
      tableRow: br
    }
  };
}
function vy(e) {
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
function wy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function ky(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function br(e) {
  this.exit(e);
}
function dl(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Ny(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ty));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ty(e, t) {
  return t === "|" ? t : e;
}
function Sy(e) {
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
    join: [Cy],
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
  function s(p, m, x, v) {
    const w = d(p, x, v), N = w[0];
    if (N) {
      let k = p.align ? p.align.length : 0, T = -1;
      if (!k)
        for (; ++T < w.length; )
          w[T].length > k && (k = w[T].length);
      for (; N.length < k; ) N.push("");
    }
    return c(w, p.align);
  }
  function a(p, m, x, v) {
    const w = f(p, x, v), N = c([w]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, x, v) {
    const w = x.enter("tableCell"), N = x.enter("phrasing"), k = x.containerPhrasing(p, {
      ...v,
      before: o,
      after: o
    });
    return N(), w(), k;
  }
  function c(p, m) {
    return O1(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("table");
    for (; ++w < v.length; )
      N[w] = f(v[w], m, x);
    return k(), N;
  }
  function f(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++w < v.length; )
      N[w] = l(v[w], p, m, x);
    return k(), N;
  }
  function h(p, m, x) {
    const v = rs.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return v;
    const w = [];
    let N = 0, k = v.indexOf("|");
    for (; k !== -1; ) {
      let T = k;
      for (; T > N && v.charCodeAt(T - 1) === 92; )
        T--;
      w.push(v.slice(N, k)), (k - T) % 2 === 0 && w.push("\\"), N = k, k = v.indexOf("|", k + 1);
    }
    return w.push(v.slice(N)), w.join("");
  }
}
function Cy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ay(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ay(e, t) {
  let n = !1;
  return pd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Nn;
  }), !!((!e.depth || e.depth < 3) && mo(e) && (t.options.setext || n));
}
function My() {
  return {
    exit: {
      taskListCheckValueChecked: fl,
      taskListCheckValueUnchecked: fl,
      paragraph: Ey
    }
  };
}
function Py() {
  return {
    handlers: { paragraph: Dy },
    join: [Ry]
  };
}
function fl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ey(e) {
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
function Dy(e, t, n, i) {
  if (!t || t.type !== "listItem" || Sd(t) !== e)
    return rs.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = rs.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Ry(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Sd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Sd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ly() {
  return [
    s1(),
    C1(),
    E1(),
    by(),
    My()
  ];
}
function Vy(e) {
  return {
    extensions: [
      o1(),
      A1(e),
      D1(),
      Sy(e),
      Py()
    ]
  };
}
function mi(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const hl = {}.hasOwnProperty;
function Fy(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Iy(t, e[n]);
  return t;
}
function Iy(e, t) {
  let n;
  for (n in t) {
    const r = (hl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        hl.call(r, s) || (r[s] = []);
        const a = o[s];
        Oy(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Oy(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  mi(e, 0, 0, i);
}
const $y = {
  tokenize: Wy,
  partial: !0
}, Cd = {
  tokenize: Hy,
  partial: !0
}, Ad = {
  tokenize: Gy,
  partial: !0
}, Md = {
  tokenize: qy,
  partial: !0
}, By = {
  tokenize: Ky,
  partial: !0
}, Pd = {
  name: "wwwAutolink",
  tokenize: _y,
  previous: Dd
}, Ed = {
  name: "protocolAutolink",
  tokenize: Uy,
  previous: Rd
}, xt = {
  name: "emailAutolink",
  tokenize: zy,
  previous: Ld
}, rt = {};
function jy() {
  return {
    text: rt
  };
}
let St = 48;
for (; St < 123; )
  rt[St] = xt, St++, St === 58 ? St = 65 : St === 91 && (St = 97);
rt[43] = xt;
rt[45] = xt;
rt[46] = xt;
rt[95] = xt;
rt[72] = [xt, Ed];
rt[104] = [xt, Ed];
rt[87] = [xt, Pd];
rt[119] = [xt, Pd];
function zy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !ss(f) || !Ld.call(i, i.previous) || xo(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return ss(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(By, d, c)(f) : f === 45 || f === 95 || fo(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && Dn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function _y(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Dd.call(i, i.previous) || xo(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check($y, e.attempt(Cd, e.attempt(Ad, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Uy(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Rd.call(i, i.previous) && !xo(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Dn(f) && r.length < 5)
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
    return f === null || qx(f) || Oe(f) || Ot(f) || ji(f) ? n(f) : e.attempt(Cd, e.attempt(Ad, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function Wy(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function Hy(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(Md, l, a)(c) : c === null || Oe(c) || Ot(c) || c !== 45 && ji(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Gy(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Md, t, o)(s) : s === null || Oe(s) || Ot(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function qy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Oe(a) || Ot(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Oe(a) || Ot(a) ? t(a) : i(a);
  }
  function o(a) {
    return Dn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Dn(a) ? (e.consume(a), s) : n(a);
  }
}
function Ky(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return fo(o) ? n(o) : t(o);
  }
}
function Dd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Oe(e);
}
function Rd(e) {
  return !Dn(e);
}
function Ld(e) {
  return !(e === 47 || ss(e));
}
function ss(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || fo(e);
}
function xo(e) {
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
function Yy(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function ut(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return ct(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return ct(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Xy = {
  partial: !0,
  tokenize: Qy
};
function Qy(e, t, n) {
  return i;
  function i(o) {
    return ct(o) ? ut(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Zt(o) ? t(o) : n(o);
  }
}
const Zy = {
  tokenize: ob,
  partial: !0
};
function Jy() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: ib,
        continuation: {
          tokenize: rb
        },
        exit: sb
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: nb
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: eb,
        resolveTo: tb
      }
    }
  };
}
function eb(e, t, n) {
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
    const c = Un(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function tb(e, t) {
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
function nb(e, t, n) {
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
      f === null || f === 91 || Oe(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Un(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Oe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function ib(e, t, n) {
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
      m === null || m === 91 || Oe(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Un(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Oe(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), ut(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function rb(e, t, n) {
  return e.check(Xy, t, e.attempt(Zy, t, n));
}
function sb(e) {
  e.exit("gfmFootnoteDefinition");
}
function ob(e, t, n) {
  const i = this;
  return ut(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function ab(e) {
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
            p && mi(h, h.length, 0, Yy(p, s.slice(c + 1, l), a)), mi(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), mi(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const x = Mi(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const v = s.exit("strikethroughSequenceTemporary"), w = Mi(m);
      return v._open = !w || w === 2 && !!x, v._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class lb {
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
    cb(this, t, n, i);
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
function cb(e, t, n, i) {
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
function ub(e, t) {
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
function db() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: fb,
        resolveAll: hb
      }
    }
  };
}
function fb(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(b) {
    let j = i.events.length - 1;
    for (; j > -1; ) {
      const {
        type: te
      } = i.events[j][1];
      if (te === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      te === "linePrefix")
        j--;
      else
        break;
    }
    const H = j > -1 ? i.events[j][1].type : null, B = H === "tableHead" || H === "tableRow" ? P : l;
    return B === P && i.parser.lazy[i.now().line] ? n(b) : B(b);
  }
  function l(b) {
    return e.enter("tableHead"), e.enter("tableRow"), c(b);
  }
  function c(b) {
    return b === 124 || (s = !0, o += 1), d(b);
  }
  function d(b) {
    return b === null ? n(b) : Zt(b) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(b), e.exit("lineEnding"), p) : n(b) : ct(b) ? ut(e, d, "whitespace")(b) : (o += 1, s && (s = !1, r += 1), b === 124 ? (e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(b)));
  }
  function f(b) {
    return b === null || b === 124 || Oe(b) ? (e.exit("data"), d(b)) : (e.consume(b), b === 92 ? h : f);
  }
  function h(b) {
    return b === 92 || b === 124 ? (e.consume(b), f) : f(b);
  }
  function p(b) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(b) : (e.enter("tableDelimiterRow"), s = !1, ct(b) ? ut(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(b) : m(b));
  }
  function m(b) {
    return b === 45 || b === 58 ? v(b) : b === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), x) : M(b);
  }
  function x(b) {
    return ct(b) ? ut(e, v, "whitespace")(b) : v(b);
  }
  function v(b) {
    return b === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), w) : b === 45 ? (o += 1, w(b)) : b === null || Zt(b) ? T(b) : M(b);
  }
  function w(b) {
    return b === 45 ? (e.enter("tableDelimiterFiller"), N(b)) : M(b);
  }
  function N(b) {
    return b === 45 ? (e.consume(b), N) : b === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(b));
  }
  function k(b) {
    return ct(b) ? ut(e, T, "whitespace")(b) : T(b);
  }
  function T(b) {
    return b === 124 ? m(b) : b === null || Zt(b) ? !s || r !== o ? M(b) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(b)) : M(b);
  }
  function M(b) {
    return n(b);
  }
  function P(b) {
    return e.enter("tableRow"), C(b);
  }
  function C(b) {
    return b === 124 ? (e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), C) : b === null || Zt(b) ? (e.exit("tableRow"), t(b)) : ct(b) ? ut(e, C, "whitespace")(b) : (e.enter("data"), S(b));
  }
  function S(b) {
    return b === null || b === 124 || Oe(b) ? (e.exit("data"), C(b)) : (e.consume(b), b === 92 ? D : S);
  }
  function D(b) {
    return b === 92 || b === 124 ? (e.consume(b), S) : S(b);
  }
}
function hb(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new lb();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (pl(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Jn(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Jn(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Jn(h, t, o, r, n, f)) : s[1] !== 0 && (f = Jn(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && pl(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = ub(t.events, n));
  }
  return e;
}
function Jn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Gt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Gt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = Gt(t.events, n[2]), d = Gt(t.events, n[3]), f = {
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
  return r !== void 0 && (o.end = Object.assign({}, Gt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function pl(e, t, n, i, r) {
  const o = [], s = Gt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Gt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const pb = {
  name: "tasklistCheck",
  tokenize: gb
};
function mb() {
  return {
    text: {
      91: pb
    }
  };
}
function gb(e, t, n) {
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
    return Oe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Zt(l) ? t(l) : ct(l) ? e.check({
      tokenize: xb
    }, t, n)(l) : n(l);
  }
}
function xb(e, t, n) {
  return ut(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function yb(e) {
  return Fy([
    jy(),
    Jy(),
    ab(e),
    db(),
    mb()
  ]);
}
const bb = {};
function vb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || bb, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(yb(n)), o.push(Ly()), s.push(Vy(n));
}
const wb = ["img"], kb = {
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
}, Nb = [vb];
function U2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: O(t && "md-streaming"), children: /* @__PURE__ */ u(
    wf,
    {
      skipHtml: !0,
      remarkPlugins: Nb,
      disallowedElements: wb,
      components: kb,
      children: e
    }
  ) });
}
const Tb = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Sb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function ml({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function W2({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(G, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            De(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: De(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "mono-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(G, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ g("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ u(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ g("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                De(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = Sb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: De(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Tb[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ml, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ml, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: De(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Cb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function H2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Cb(e), c = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(G, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: De(e.name) }),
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
const Ab = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Mb = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Se = xs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: O(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Ab[t],
        Mb[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(G, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(G, { name: r }) : null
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
        /* @__PURE__ */ u(G, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Pb = de.out;
function os({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Ue(), s = he(), a = V([]), [l, c] = I(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const v = (x + e.length) % e.length;
    a.current[v]?.focus();
  }, m = (x) => {
    x !== n && (vt("toggle"), i(x));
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
      children: e.map((x, v) => /* @__PURE__ */ g(
        "button",
        {
          ref: (w) => {
            a.current[v] = w;
          },
          type: "button",
          role: "radio",
          "aria-checked": v === f,
          tabIndex: v === h ? 0 : -1,
          onFocus: () => c(v),
          onClick: () => m(x.value),
          onKeyDown: (w) => {
            if (w.key === "ArrowRight" || w.key === "ArrowDown") p(v + 1);
            else if (w.key === "ArrowLeft" || w.key === "ArrowUp") p(v - 1);
            else if (w.key === "Home") p(0);
            else if (w.key === "End") p(e.length - 1);
            else if (w.key === "Enter" || w.key === " ") m(x.value);
            else return;
            w.preventDefault();
          },
          className: O(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            v === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === f ? /* @__PURE__ */ u(
              X.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Z.settle, ease: Pb },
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
const Eb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Db = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function G2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function q2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = I(""), [s, a] = I(null), [l, c] = I(""), [d, f] = I(null), [h, p] = I(null), m = e.filter((P) => P.state !== "open"), x = e.find((P) => P.state === "open"), [v, w] = I(x?.id);
  if (x && v !== x.id && (w(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, k = h === x.id || !!i, T = async (P) => {
    if (!(!t || k)) {
      p(x.id), f(null);
      try {
        await t(x, P);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, M = (P) => {
    P.preventDefault(), r.trim() && T({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${De(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: De(P.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: De(x.name) }),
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
              "aria-label": `Skip ${De(x.name)}`,
              disabled: k,
              onClick: () => {
                T({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${De(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${De(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    o(P.target.value), f(null);
                  },
                  className: O(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(os, { label: "Unit", options: Eb, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(os, { label: "Measured with", options: Db, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Se, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(Se, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Se, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function Rb(e, t) {
  const n = new ic();
  for (const i of e.children) {
    const r = i.userData.piece;
    if (!r) continue;
    const o = t?.track.pieces.indexOf(r.index) ?? -1;
    if (n.identity(), t && o >= 0) {
      const { track: s, frame: a } = t;
      if ("axis" in s) {
        const l = new ee(...s.origin);
        n.makeRotationAxis(new ee(...s.axis), (s.positions[a] - s.at) * Math.PI / 180), n.setPosition(l.clone().sub(l.clone().applyMatrix4(n)));
      } else
        n.fromArray([...s.matrices[o][a], 0, 0, 0, 1]).transpose();
    }
    n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Vd(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function K2(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Vd) ? "mm" : "°";
}
function Lb(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Vd(a)) {
    const l = a[0], c = a[a.length - 1], d = new ee(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new yn((f.x - h.x) * o / 2, (h.y - f.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new yn(Math.min(260, o * 0.45), 0);
}
function gl(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Vb(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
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
    const [x, v] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![x, v].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = gl(x, v);
    a && !p && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = gl(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: x } = h, v = { x: p, y: m, span: x };
    h.type === "gesturechange" && s && !o && l(s, v), s = h.type === "gestureend" ? null : v;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
const xl = new ee(0, 1, 0);
class Fb extends Bf {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.free = !1;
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
  setFree(t) {
    this.stopMotion(), this.free = t, this.enableDamping = !0, this.dampingFactor = t ? 0.22 : 0.0533, t || this.object.up.set(0, 0, 1), this.update();
  }
  update(t) {
    this._quat.setFromUnitVectors(this.object.up, xl), this._quatInverse.copy(this._quat).invert();
    const n = super.update(t);
    return this.free && this.object.up.copy(xl).applyQuaternion(this.object.quaternion), n;
  }
}
const Ib = de.out;
function Hi({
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
  const [p, m] = I(!1), [x, v] = I(""), [w, N] = I(), k = V(null), T = V(null), M = V(null), P = Ue(), C = V(f);
  C.current = f, W(() => {
    C.current?.(p), p || v("");
  }, [p]);
  const S = x.trim().toLowerCase(), D = S ? t.filter((b) => typeof b.label == "string" && b.label.toLowerCase().includes(S)) : t;
  return qe(() => {
    if (!p || !l) return;
    const b = M.current?.getBoundingClientRect();
    b && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - b.top + 4 } : { top: b.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - b.right } : { left: b.left }
    });
  }, [p, l, n, i]), W(() => {
    if (!p) return;
    const b = (H) => {
      const B = H.target;
      !k.current?.contains(B) && !T.current?.contains(B) && m(!1);
    }, j = (H) => {
      H.key === "Escape" && (m(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", b), document.addEventListener("keydown", j), () => {
      document.removeEventListener("pointerdown", b), document.removeEventListener("keydown", j);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: O("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: c,
        onClick: (b) => {
          b.preventDefault(), b.stopPropagation(), m((j) => !j);
        },
        onKeyDown: (b) => {
          b.stopPropagation(), b.key === "Escape" && m(!1);
        },
        className: O(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(G, { name: "dots" })
      }
    ),
    $d(
      l,
      /* @__PURE__ */ u(Ee, { children: p ? /* @__PURE__ */ g(
        Od,
        {
          id: P,
          ref: T,
          style: l ? w ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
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
              /* @__PURE__ */ u(G, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Ob,
                  value: x,
                  onChange: (b) => v(b.target.value),
                  onKeyDown: (b) => {
                    b.key === "Enter" && D[0] && (D[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && D.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Id,
              {
                items: D,
                onPick: (b) => {
                  b.onSelect(), b.keepOpen || m(!1);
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
function Fd() {
  const [e, t] = I(null), [n, i] = I(), r = V(null), o = Ue();
  qe(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), W(() => {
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
  }, a = $d(
    !0,
    /* @__PURE__ */ u(Ee, { children: e ? /* @__PURE__ */ u(
      Od,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Id,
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
function Id({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(Q, { children: e.map((i, r) => /* @__PURE__ */ g(gs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(Q, { children: [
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
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(G, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(G, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Od({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = c0();
  return /* @__PURE__ */ u(
    X.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Z.tick, ease: Ib },
      style: n,
      className: i,
      children: r
    }
  );
}
function Ob(e) {
  e?.focus({ preventScroll: !0 });
}
function $d(e, t) {
  return e && typeof document < "u" ? rc(t, document.body) : t;
}
const Ae = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Bd = Object.keys(Ae);
function zt(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Ae[e].map((f, h) => f + a * n[h] + l * i[h]), d = Bd.filter((f) => Ae[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const $b = [
  zt("Front", "rotateY(0deg)", Ae.Right, Ae.Top),
  zt("Right", "rotateY(90deg)", Ae.Back, Ae.Top),
  zt("Back", "rotateY(180deg)", Ae.Left, Ae.Top),
  zt("Left", "rotateY(-90deg)", Ae.Front, Ae.Top),
  zt("Top", "rotateX(90deg)", Ae.Right, Ae.Back),
  zt("Bottom", "rotateX(-90deg)", Ae.Right, Ae.Front)
];
function Bb(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function jb({ cube: e, snap: t, free: n }) {
  const [i, r] = I("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (o) => o.stopPropagation(),
      onPointerUp: (o) => o.stopPropagation(),
      onPointerMove: (o) => o.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: $b.map(({ name: o, rotation: s, cells: a }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${s} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: a.map(({ label: l, direction: c, center: d }) => /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${l} view`,
                title: `${l} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${i === l ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => r(l),
                onPointerLeave: () => r(""),
                onClick: () => {
                  r(""), t(c);
                },
                children: d && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: o })
              },
              l
            ))
          },
          o
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "btn-label h-6 px-2 hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Hi,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(G, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: [
                ...Bd.map((o) => ({ label: o, onSelect: () => t(Ae[o]) })),
                ...n ? [
                  { label: "Rotate left 90°", separated: !0, onSelect: () => t("counterclockwise") },
                  { label: "Rotate right 90°", onSelect: () => t("clockwise") }
                ] : []
              ]
            }
          )
        ] })
      ]
    }
  );
}
const jd = (e, t) => Math.min(e / 5, t / 110);
function zb(e, t, n) {
  const i = e.diameter / 2, r = jd(i, n);
  return [-1, 1].map((o) => {
    const s = new ee().setComponent(e.axis, o), a = new Ye(
      new kf(i - r / 2, i + r / 2, 96),
      new dt({
        color: 1517367,
        side: Ri,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new ee(0, 0, 1), s), a;
  });
}
function _b(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const c = t.clone().sub(new ee(...s)), d = Math.abs(c.getComponent(o)), f = c.setComponent(o, 0), h = l / 2, p = jd(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const Re = {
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
}, as = () => lc() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Re.stage, gridMinor: Re.gridMinor, gridMajor: Re.gridMajor, gridBorder: Re.gridBorder }, Ub = { fail: 0.4, warn: 0.38 }, Wb = 0.62, yl = 25, zd = (e, t) => e === "fail" ? t.fail : t.warn;
function Hb() {
  const e = new Nf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Tf(16777215, Re.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const ei = (e, t) => {
  const n = new Ln();
  return n.setAttribute("position", new Vn(new Float32Array(e), 3)), new Ft(n, t);
};
function Gb([e, t], n = 10) {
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
  ], f = as(), h = new Dt();
  return h.add(
    ei(a, new tt({ color: f.gridMinor })),
    ei(l, new tt({ color: f.gridMajor })),
    ei(d, new tt({ color: f.gridBorder })),
    ei(c, new tt({ color: Re.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const ti = 1.2;
function qb(e) {
  const t = new Ye(
    new Rf(1, ti, ti),
    new dt({ color: Re.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + ti * 2, ti / 2), t;
}
const _d = (e) => {
  const t = e.getSize(new ee());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Ud(e, t, n) {
  const i = n.getCenter(new ee()), r = _d(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Wd(e, t, n) {
  const i = _d(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Hd(e, t) {
  return e.updateMatrixWorld(), new Mf().setFromProjectionMatrix(
    new ic().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Kb = /^color-([0-9a-f]{6})-/, Yb = /^piece-\d+-1$/, Xb = /^hardware-(brass|steel|rubber|bulb)$/, yo = (e) => Xb.test(e), nn = (e) => e === "context" || yo(e);
function Qb(e) {
  const t = Kb.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Zb = 0.4, bl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function Jb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Dt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new ys({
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
    const l = new Ye(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), yo(l.name)) {
      const h = l.name === "hardware-bulb", p = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(p), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new Ft(
          new Cr(s, yl),
          new tt({ color: bl(p), transparent: !0, opacity: ls, clippingPlanes: [t] })
        )
      );
      const m = new Ye(
        s,
        new dt({ color: p, transparent: !0, opacity: 0.35, depthFunc: Af, depthWrite: !1, clippingPlanes: [t] })
      );
      m.renderOrder = 2, l.add(m);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = Qb(l.name);
      if (l.name === "text" && a.color.setHex(n.text), Yb.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(Zb), o.userData.sculpted) {
        r.add(l);
        continue;
      }
      const p = new Ft(
        new Cr(s, yl),
        new tt({
          color: h !== null ? bl(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: ls,
          clippingPlanes: [t]
        })
      );
      l.add(p);
    }
    r.add(l);
  }
  return r;
}
const bo = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function ev(e) {
  return new Set(bo(e).map((t) => t.userData.piece.index)).size;
}
const tv = 0.06, nv = 0.25, ni = 1e-3;
function iv(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new ee();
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
const rv = (e, t) => e.lo[0] < t.hi[0] - ni && t.lo[0] < e.hi[0] - ni && e.lo[1] < t.hi[1] - ni && t.lo[1] < e.hi[1] - ni, vl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Gd(e, t, n = [0, 0, 1]) {
  const i = bo(e), r = new ee(...n).normalize(), o = new ee().crossVectors(r, Math.abs(r.z) < 0.9 ? new ee(0, 0, 1) : new ee(1, 0, 0)).normalize(), s = [o, new ee().crossVectors(r, o), r], a = iv(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((v) => v.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((v) => v.hi[x]))), f = tv * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, v], [w, N]) => v.lo[2] - N.lo[2] || vl(N) - vl(v) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, v] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const T = a.get(N);
      rv(v, T) && (w = Math.max(w, T.hi[2] + k + f - v.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const v = x.userData.piece.index, w = a.get(v), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * nv);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(v)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function wl(e, t, n, i) {
  return t.intersectObjects(vo(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const sv = 5592405, ls = 0.35, ov = 1;
function av(e, t) {
  for (const n of bo(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? sv : 0);
    for (const r of n.children) r.material.opacity = i ? ov : ls;
  }
}
const vo = (e) => e.children.filter((t) => t.isMesh && !nn(t.name) && t.name !== "target");
function lv(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new rn();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new rn();
  for (const s of vo(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new ee()), r = new ee(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Ao()) : new Ao();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function qd(e) {
  const t = new rn();
  for (const n of vo(e)) t.expandByObject(n);
  return t;
}
const kl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Ef
};
function cv(e, t) {
  const n = new dt({
    ...kl,
    clippingPlanes: [t],
    side: Pf,
    stencilFail: Ki,
    stencilZFail: Ki,
    stencilZPass: Ki
  }), i = new dt({
    ...kl,
    clippingPlanes: [t],
    side: Df,
    stencilFail: Yi,
    stencilZFail: Yi,
    stencilZPass: Yi
  });
  return [n, i].map((r) => {
    const o = new Ye(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function uv() {
  const e = new Ye(
    new Sf(1, 1),
    new ys({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: Re.cap,
      metalness: 0,
      roughness: 0.85,
      side: Ri,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Cf,
      stencilFail: qi,
      stencilZFail: qi,
      stencilZPass: qi
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function dv(e, t, n, i) {
  const r = new Ln();
  r.setAttribute("position", new Vn(new Float32Array(e), 3));
  const o = new dt({
    color: zd(t, i),
    transparent: !0,
    opacity: Ub[t],
    side: Ri,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Ye(r, o);
}
function fv(e, t, n) {
  const i = new Ln();
  i.setAttribute("position", new Vn(new Float32Array(e), 3));
  const r = new Ft(
    new Cr(i, 1),
    new tt({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function hv(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Ln();
  s.setAttribute("position", new Vn(new Float32Array(o), 3));
  const a = new Dt(), l = new Ft(s, new tt({ color: r.sharp, clippingPlanes: [i] })), c = new Ft(
    s,
    new tt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Ye(new bs(1, 12, 8), new dt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function pv(e, t, n, i) {
  const r = new Dt();
  if (e.length === 0) return r;
  const o = new bs(1, 12, 8), s = new dt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Ye(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Ln();
    c.setAttribute("position", new Vn(new Float32Array([...a, ...l]), 3));
    const d = new Ft(
      c,
      new tt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function mv(e, t, n, i) {
  const r = new dt({ color: zd(t, i), depthTest: !1, depthWrite: !1 }), o = new Ye(new bs(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const gv = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), gv(n.material));
  });
}
const cs = 1e6, xv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Nl = 10, yv = 42, bv = 4e3, Tl = Math.PI / 12, Sl = 1.8, vv = 2, Cl = 0.9, wv = 320, wo = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function us(e, t) {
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
const Al = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Ml = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function kv(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? Al(t) : [], a = e ? Al(e) : [];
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
    f = !1, Ml(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), Ml(s));
  };
}
const Nv = (e, t) => !e || !t ? e === t : e.up?.join() === t.up?.join() && e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Tv = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Kd(e, t, n) {
  if (!e.controls) return !1;
  const i = new ee().fromArray(t.position), r = new ee().fromArray(t.target);
  if (!Wd(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.up.set(0, 0, 1), e.controls.free && t.up && e.camera.up.fromArray(t.up).normalize(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new ee()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Hd(e.camera, n);
}
function Sv(e, t) {
  return !e.controls || !Wd(e.camera.position, e.controls.target, t) ? !1 : Hd(e.camera, t);
}
function _t(e, t) {
  e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? Cv(e) : null;
  e.plateSize = n, n && (e.plate = Gb(n, e.pitch), e.scene.add(e.plate));
}
function Cv(e) {
  if (!e.part) return null;
  const t = new rn().setFromObject(e.part).getSize(new ee()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function vr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Gd(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0, No(e), Yd(e);
}
function Pl(e, t) {
  !e.part || e.explode || !t && !e.previewing || (Rb(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing, No(e), e.render());
}
const Av = 1.1;
function ko(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new ee(), added: 0 };
}
function Yd(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, ko(e), e.explode) {
    const t = qd(e.part), n = t.getCenter(new ee()).sub(e.box.getCenter(new ee())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new $f()).radius / Math.sin(r) * Av, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function El(e, t) {
  if (!e.part) return;
  ko(e), e.explode && Gd(e.part, 0), e.box = lv(e.part), e.size = e.box.getSize(new ee()).length(), e.quiet = !0, !(e.framed ? Sv(e, e.box) : t && Kd(e, t, e.box)) && e.controls && Ud(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function Dl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function Mv(e) {
  const t = e.controls;
  if (!t || wo()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone(), o = new ee(0, 0, 1), s = performance.now(), a = Z.coast * 1e3;
  e.quiet = !0;
  const l = () => {
    e.nudgeRaf = 0;
    const c = Math.min(1, (performance.now() - s) / a);
    c >= 1 && (e.quiet = !1), e.camera.up.copy(r).applyAxisAngle(o, Tl * us(c, de.out)), e.camera.position.copy(i).applyAxisAngle(o, Tl * us(c, de.out)).add(n), t.update(), e.render(), c < 1 && (e.nudgeRaf = requestAnimationFrame(l));
  };
  e.nudgeRaf = requestAnimationFrame(l);
}
function ds(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function Pv(e) {
  if (!e.plate || !e.plateSize || wo()) return !1;
  const [t, n] = e.plateSize, i = qb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * us(a / Sl, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Sl - vv;
    if (r.opacity = c <= 0 ? Cl : Cl * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    ds(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Rl(e, t, n) {
  !t || n.current || (n.current = Pv(e));
}
function xn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Ev(e) {
  if (xn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || nn(t.name) || t.name === "target"))
        for (const n of cv(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function dn(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = cs, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = cs, e.render();
    return;
  }
  e.writers.length || Ev(e);
  const n = qd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = xv[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new ee()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new ee()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function wr(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...zb(r, e.plane, e.size));
    }
    e.render();
  }
}
function fn(e, t, n, i, r) {
  for (const a of e.marks.children) Me(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = dv(a.face, a.severity, e.plane, Re);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = Wb, d.add(fv(a.face, e.plane, Re))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = mv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      Re
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = hv(a.line, a.at, s, e.plane, Re);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = pv(r, s, e.plane, Re);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Ll(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function No(e) {
  const t = e.hardware && e.explode === 0 && !e.previewing;
  for (const n of e.part?.children ?? []) yo(n.name) && (n.visible = t);
}
function Dv(e) {
  const t = new rn();
  for (const n of e.children) {
    if (!n.isMesh || nn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Rv = 10;
function Lv(e, t, n, i, r) {
  const o = (p) => e.localToWorld(p).project(n), s = new ee(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, f = (l ? [0, 1, 2].filter((p) => p !== t.axis) : [t.axis]).map((p) => {
    const m = o(s.clone().add(new ee().setComponent(p, l ? 1 : t.travel))), x = (m.x - a.x) * i / 2, v = (a.y - m.y) * r / 2, w = Math.hypot(x, v), N = (l && x < 0 ? -w : w) || 1;
    return { dir: [x / N, v / N], pxPerMm: w };
  }).sort((p, m) => m.pxPerMm - p.pxPerMm)[0];
  f.pxPerMm < 0.1 && (f.pxPerMm = 0);
  const h = l ? t.diameter * f.pxPerMm / 2 : 0;
  return { ...f, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function Vv(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((T) => T !== s), l = t.min.toArray(), c = t.max.toArray(), d = (T) => {
    const M = e.localToWorld(new ee(T[0], T[1], T[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new ee(T[0], T[1], T[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const T of [l, c])
    for (const M of [l, c]) {
      const P = (j) => {
        const H = [0, 0, 0];
        return H[s] = j[s], H[a[0]] = T[a[0]], H[a[1]] = M[a[1]], H;
      }, C = d(P(l)), S = d(P(c)), D = d(P(l.map((j, H) => (j + c[H]) / 2)));
      if (D.z > 1) continue;
      const b = n === "z" ? D.x : M === l ? -D.world.distanceTo(i.position) : -1 / 0;
      (!h || b > h.score) && (h = { a: C, b: S, mid: D, score: b });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const v = Math.hypot(m, x);
  if (!p || v < 1) return null;
  m /= v, x /= v, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let w = h.mid.x - f.x, N = h.mid.y - f.y;
  const k = Math.hypot(w, N) || 1;
  return w /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [w, N],
    dir: [m, x],
    pxPerMm: v / p
  };
}
function Y2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [v, w] = I(!1), N = v || !!e.gridfinity, k = V(null), T = V(null), M = V(null), P = V(!1), C = V(null), S = V(null), D = V(null), b = V(e);
  b.current = e;
  const j = V(!1), H = V([]), B = V([]), te = V(null), z = e.anchors ?? [], oe = e.sizes ?? [], J = [...z.map((y) => `${y.key}@${y.point.join(",")}`), ...oe.map((y) => `${y.key}@${y.axis}:${y.feature?.center}`)].join("|");
  qe(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), W(() => {
    M.current?.render();
  }, [J]), W(() => {
    const y = T.current;
    if (!y) return;
    const R = new Lf();
    R.background = new Mo(as().stage);
    const L = new Vf(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const q = new Dt(), A = new Dt();
    q.add(A), R.add(q);
    for (const se of Hb()) R.add(se);
    const _ = uv();
    R.add(_);
    const E = {
      renderer: null,
      scene: R,
      camera: L,
      controls: null,
      plane: new Ff(new ee(0, 0, -1), cs),
      root: q,
      rims: new Dt(),
      marks: A,
      cap: _,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      plateSize: null,
      pitch: Nl,
      purge: null,
      writers: [],
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new ee(), added: 0 },
      box: new rn(),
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
    M.current = E, y.__nurbViewer = E;
    const me = document.createElement("canvas");
    me.addEventListener("webglcontextrestored", (se) => {
      E.renderer?.getContext().isContextLost() ? se.stopImmediatePropagation() : E.render();
    });
    try {
      E.renderer = new If({ canvas: me, antialias: !0, stencil: !0 });
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const re = E.renderer?.domElement ?? null;
    let Ne;
    E.renderer && re && (E.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), E.renderer.localClippingEnabled = !0, re.className = "block h-full w-full", y.appendChild(re), E.controls = new Fb(L, re), Ne = Vb(re, E.controls, () => {
      C.current = S.current = null;
    }));
    const Qe = () => {
      if (E.raf = 0, !E.renderer || !E.controls) return;
      const se = E.controls.update();
      se || E.controls.stopMotion(), E.renderer.render(R, L), k.current && Bb(k.current, L), E.place(), se && E.render();
    };
    E.place = () => {
      const se = E.part?.children.find((ce) => ce.isMesh && !nn(ce.name));
      for (const [ce, xe] of (b.current.anchors ?? []).entries()) {
        const ne = H.current[ce];
        if (!ne) continue;
        const Ce = se ? se.localToWorld(new ee(...xe.point)).project(L) : null;
        if (!Ce || Ce.z > 1 || E.explode || E.loaded !== E.generation) {
          ne.style.visibility = "hidden";
          continue;
        }
        const ot = (Ce.x + 1) / 2 * E.lastW, at = ot > E.lastW - wv;
        ne.toggleAttribute("data-flip", at), ne.style.visibility = "visible";
        const yt = (1 - Ce.y) / 2 * E.lastH;
        if (xe.keepVisible) {
          const Nt = ot - (at ? ne.offsetWidth : 0), jt = Math.max(10, Math.min(Nt, E.lastW - ne.offsetWidth - 10)), Hn = yt + ne.offsetHeight + 24 < E.lastH, Gn = Nt === jt ? 0 : Hn ? 20 : -ne.offsetHeight - 10, Co = Math.max(12, Math.min(yt + Gn, E.lastH - ne.offsetHeight - 10));
          ne.style.setProperty("--pin-x", `${Nt - jt}px`), ne.style.setProperty("--pin-y", `${yt - Co}px`), ne.style.transform = `translate(${jt}px, ${Co}px)`;
        } else
          ne.style.transform = `translate(${ot}px, ${yt}px)${at ? " translateX(-100%)" : ""}`;
      }
      for (const [ce, xe] of (b.current.sizes ?? []).entries()) {
        const ne = B.current[ce];
        if (!ne) continue;
        const Ce = !se || !E.localBox || E.explode ? null : xe.feature ? Lv(se, xe.feature, L, E.lastW, E.lastH) : Vv(se, E.localBox, xe.axis, L, E.lastW, E.lastH);
        if (!Ce) {
          ne.style.visibility = "hidden";
          continue;
        }
        ne.style.visibility = "visible", ne.dataset.dx = String(Ce.dir[0]), ne.dataset.dy = String(Ce.dir[1]), ne.dataset.pxMm = String(Ce.pxPerMm);
        const [ot, at] = Ce.out, yt = ne.offsetWidth / 2, Nt = ne.offsetHeight / 2, jt = Rv + Math.min(ot ? yt / Math.abs(ot) : 1 / 0, at ? Nt / Math.abs(at) : 1 / 0), Hn = Ce.edge[0] + ot * jt - yt, Gn = Ce.edge[1] + at * jt - Nt;
        ne.style.transform = xe.feature ? `translate(${Math.max(4, Math.min(Hn, E.lastW - 2 * yt - 4))}px, ${Math.max(4, Math.min(Gn, E.lastH - 2 * Nt - 4))}px)` : `translate(${Hn}px, ${Gn}px)`;
      }
    }, E.render = () => {
      !E.renderer || E.raf || (E.raf = requestAnimationFrame(Qe));
    };
    const $e = (se, ce) => {
      const xe = Math.floor(se), ne = Math.floor(ce);
      !xe || !ne || xe === E.lastW && ne === E.lastH || (E.lastW = xe, E.lastH = ne, E.renderer?.setSize(xe, ne, !1), L.aspect = xe / ne, L.updateProjectionMatrix(), E.render());
    }, st = new ResizeObserver((se) => {
      const ce = se[se.length - 1].contentRect;
      $e(ce.width, ce.height);
    });
    st.observe(y), $e(y.clientWidth, y.clientHeight);
    const We = () => {
      E.render(), !E.quiet && (E.camTimer && clearTimeout(E.camTimer), E.camTimer = setTimeout(() => {
        const se = b.current.onCamera;
        !se || !E.controls || se({
          position: E.camera.position.toArray(),
          target: E.controls.target.toArray(),
          up: E.camera.up.toArray()
        });
      }, 250));
    };
    E.controls?.addEventListener("change", We);
    const Be = new MutationObserver(() => {
      R.background = new Mo(as().stage), E.plateSize && _t(E, E.plateSize), E.render();
    });
    return Be.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Be.disconnect(), st.disconnect(), E.raf && cancelAnimationFrame(E.raf), E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.camTimer && clearTimeout(E.camTimer), E.generation++, E.targetGeneration++, Me(E.rims), E.controls?.removeEventListener("change", We), Ne?.(), E.controls?.dispose(), xn(E), ds(E);
      for (const se of A.children) Me(se);
      Dl(E), E.part && Me(E.part), E.ghost && (E.ghost.geometry.dispose(), E.ghost.material.dispose()), E.plate && Me(E.plate), Me(_), E.renderer?.setAnimationLoop(null), E.renderer?.forceContextLoss(), E.renderer?.dispose(), re?.remove(), delete y.__nurbViewer, M.current = null;
    };
  }, []), W(() => {
    const y = M.current;
    if (!y || !y.controls) return;
    const R = ++y.generation;
    Dl(y);
    const L = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), Me(y.part), y.part = null, y.localBox = null);
    };
    if (!t) {
      L(), $(y, null), y.pieces = 0, b.current.onPieces?.(0), _t(y, b.current.bed), xn(y), fn(y, [], null, null), dn(y, b.current.section);
      return;
    }
    new Po().loadAsync(t).then((q) => {
      if (R !== y.generation) {
        Me(q.scene);
        return;
      }
      const A = Jb(q.scene, y.plane, Re);
      if (y.loaded = R, y.loadedUrl = t, !A.children.length) {
        L(), Me(A), xn(y), fn(y, [], null, null), dn(y, b.current.section);
        return;
      }
      const _ = y.part;
      _ && y.ghost && _.remove(y.ghost), y.ghost && A.add(y.ghost), Ll(A, b.current.scenery ?? !0), y.hardware = b.current.hardware ?? !0, y.root.add(A, y.rims), y.part = A, y.localBox = Dv(A), $(y, null), y.pieces = ev(A), El(y, b.current.camera), vr(y, b.current.explode ?? 0, b.current.up), Pl(y, b.current.playback), b.current.onPieces?.(y.pieces), _t(y, b.current.bed), Rl(y, b.current.purge, j), D.current = b.current.camera ?? null, xn(y), dn(y, b.current.section), wr(y, b.current), fn(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure), _ && (b.current.instantSwap || wo()) ? (y.root.remove(_), Me(_)) : _ && (y.fading = {
        group: _,
        cancel: kv(_, A, {
          seconds: Z.settle,
          render: y.render,
          onDone: () => {
            y.fading = null, y.root.remove(_), Me(_), y.render();
          }
        })
      }), y.render();
    }).catch((q) => {
      R === y.generation && console.warn(`ViewerIsland: could not load ${t}`, q);
    });
  }, [t]);
  const K = (i ?? [0, 0, 0]).join(",");
  W(() => {
    const y = M.current;
    if (!y || !y.controls) return;
    const R = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new Po().loadAsync(n).then((L) => {
      if (R !== y.targetGeneration) {
        Me(L.scene);
        return;
      }
      const q = Tv(L.scene);
      if (!q) return;
      q.attributes.normal || q.computeVertexNormals();
      const A = new Ye(
        q,
        new ys({
          color: Re.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Ri,
          clippingPlanes: [y.plane]
        })
      );
      A.name = "target";
      const _ = K.split(",").map(Number);
      A.position.set(_[0], _[1], _[2]), y.ghost = A, y.part?.add(A), y.render();
    }).catch(() => {
    });
  }, [n, K]), qe(() => {
    const y = M.current;
    y && wr(y, b.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    C.current = S.current = null, T.current && (T.current.style.cursor = "");
  }, [t, !!e.playback]), qe(() => {
    const y = M.current;
    y && Pl(y, y.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), W(() => {
    const y = M.current;
    !y || y.loaded !== y.generation || fn(y, r ?? [], o, s, a);
  }, [r, o, s, a]), W(() => {
    const y = M.current;
    y && (Ll(y.part, e.scenery ?? !0), y.render());
  }, [e.scenery]), W(() => {
    const y = M.current;
    y && (y.hardware = e.hardware ?? !0, No(y), y.render());
  }, [e.hardware]), W(() => {
    const y = M.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.floorGrid || ds(y), _t(y, l), y.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid]), W(() => {
    const y = M.current;
    y?.controls && (y.controls.setFree(!!e.freeOrbit), y.render());
  }, [e.freeOrbit]);
  const F = V(h);
  W(() => {
    const y = M.current, R = F.current;
    F.current = h, !(!y || h === void 0 || h === R) && Mv(y);
  }, [h]), W(() => {
    const y = M.current;
    y && Rl(y, p, j);
  }, [p, l?.[0], l?.[1]]), W(() => {
    let y = null;
    const R = () => {
      w(!0), y && clearTimeout(y), y = setTimeout(() => w(!1), bv);
    };
    return window.addEventListener("nurb:gridfinity", R), () => {
      window.removeEventListener("nurb:gridfinity", R), y && clearTimeout(y);
    };
  }, []), W(() => {
    const y = M.current;
    y && (y.pitch = N ? yv : Nl, _t(y, b.current.bed), y.render());
  }, [N]);
  const Y = (c ?? [0, 0, 1]).join(",");
  W(() => {
    const y = M.current;
    if (!y) return;
    const R = new ee(...Y.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(R, new ee(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (El(y, b.current.camera), vr(y, y.explode, b.current.up), _t(y, b.current.bed), dn(y, b.current.section), wr(y, b.current), fn(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure)), y.render();
  }, [Y]), W(() => {
    const y = M.current;
    y && dn(y, d);
  }, [d]), W(() => {
    const y = M.current;
    y && vr(y, m ?? 0, b.current.up);
  }, [m]);
  const ae = !!e.onPick;
  W(() => {
    const y = M.current;
    y && ae && $(y, null);
  }, [ae]), W(() => {
    const y = M.current;
    if (!y || !y.part || !f || Nv(f, D.current)) return;
    D.current = f, y.quiet = !0;
    const R = Kd(y, f, y.box);
    y.quiet = !1, R && y.render();
  }, [f]);
  function ge(y) {
    const R = M.current;
    if (!(!R?.controls || !R.part)) {
      if (R.nudgeRaf && cancelAnimationFrame(R.nudgeRaf), R.nudgeRaf = 0, R.quiet = !1, R.controls.stopMotion(), ko(R), y === "home")
        Ud(R.camera, R.controls, R.box);
      else if (typeof y == "string") {
        const L = R.camera.position.clone().sub(R.controls.target).normalize();
        R.camera.up.applyAxisAngle(L, y === "clockwise" ? Math.PI / 2 : -Math.PI / 2), R.controls.update();
      } else {
        const L = R.camera.position.distanceTo(R.controls.target);
        R.box.getCenter(R.controls.target);
        const q = y[0] === 0 && y[1] === 0 ? y[2] : 0;
        R.camera.position.fromArray(y), q && !R.controls.free && (R.camera.position.y = -q * 1e-6), R.camera.position.setLength(L).add(R.controls.target), q && R.controls.free ? R.camera.up.set(0, q, 0) : R.camera.up.set(0, 0, 1), R.controls.update();
      }
      Yd(R);
    }
  }
  const Ve = (y, R) => {
    const L = T.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const q = new Of();
    return q.setFromCamera(
      new yn((y.clientX - L.left) / L.width * 2 - 1, -((y.clientY - L.top) / L.height) * 2 + 1),
      R.camera
    ), q;
  };
  function pe(y, R) {
    const L = b.current.playback;
    if (!L || !R || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const q = R.intersectObjects(y.part.children.filter((E) => E.visible && E.isMesh), !1).find((E) => !y.cutting || y.plane.distanceToPoint(E.point) >= 0), A = q?.object.userData.piece;
    if (!q || !A) return;
    const _ = L.tracks.findIndex((E) => E.pieces.includes(A.index));
    if (_ >= 0) return { index: _, piece: A, point: q.point };
  }
  const $ = (y, R, L) => {
    const q = te.current, A = T.current?.getBoundingClientRect();
    q && A && R && L ? (q.textContent = `Open ${De(R)}`, q.style.transform = `translate(${L.clientX - A.left + 14}px, ${L.clientY - A.top + 14}px)`, q.style.visibility = "visible") : q && (q.style.visibility = "hidden"), T.current && (T.current.style.cursor = R ? "pointer" : ""), !(R === y.lit || !y.part) && (y.lit = R, av(y.part, R), y.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: T,
      className: O("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (y) => {
        P.current && y.preventDefault();
      },
      onPointerDown: (y) => {
        P.current = !1;
        const R = M.current, L = b.current.playback;
        if (C.current = null, S.current = y.isPrimary === !1 || R?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !S.current || !L || !R?.part || y.target !== R.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const q = pe(R, Ve(y, R));
        if (!q) return;
        R.controls?.stopMotion();
        const A = L.tracks[q.index], { width: _, height: E } = y.currentTarget.getBoundingClientRect();
        C.current = {
          id: y.pointerId,
          origin: new yn(y.clientX, y.clientY),
          index: q.index,
          active: !1,
          start: A === L.track ? L.frame : A.positions.indexOf(A.at),
          path: Lb(A, q.piece.index, q.point, R.part, R.camera, _, E)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = S.current = null;
      },
      onPointerMove: (y) => {
        const R = M.current, L = C.current, { onPiece: q, onPick: A, playback: _ } = b.current;
        if (L && _ && L.id === y.pointerId) {
          const re = new yn(y.clientX, y.clientY).sub(L.origin);
          if (!L.active) {
            if (re.length() <= 5) return y.stopPropagation();
            if (S.current = null, R && $(R, null), Math.abs(re.cross(L.path)) > Math.abs(re.dot(L.path))) {
              C.current = null;
              return;
            }
            L.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const Ne = _.tracks[L.index], Qe = Ne.positions.length - 1, $e = Math.round(re.dot(L.path) / L.path.lengthSq() * Qe);
          _.seek(Ne, Math.max(0, Math.min(Qe, L.start + $e)), !0);
          return;
        }
        if (!R?.part || !R.pieces || !q && !_ || A || y.buttons) return;
        const E = Ve(y, R), me = pe(R, E);
        me ? ($(R, me.piece.part || null, y), y.currentTarget.style.cursor = "grab", te.current && me.piece.part && (te.current.textContent = `Drag to move · Click to open ${De(me.piece.part)}`)) : $(R, E && q ? wl(R.part, E, R.plane, R.cutting) : null, y);
      },
      onPointerLeave: () => {
        const y = M.current;
        y && $(y, null);
      },
      onPointerUp: (y) => {
        C.current && (y.currentTarget.style.cursor = ""), C.current = null;
        const R = S.current;
        S.current = null;
        const L = M.current, { onHighlight: q, onPick: A, onPiece: _, holes: E, faces: me, onFeature: re } = b.current;
        if (!R || !L || !q && !A && !_ && !re || Math.hypot(y.clientX - R[0], y.clientY - R[1]) > 5) return;
        const Ne = Ve(y, L);
        if (!Ne) return;
        if (A) {
          if (L.loaded !== L.generation) return;
          const st = (L.part?.children ?? []).filter((ce) => ce.isMesh), We = (ce) => !L.cutting || L.plane.distanceToPoint(ce.point) >= 0, Be = Ne.intersectObjects(st.filter((ce) => !nn(ce.name)), !1).find(We), se = Be ?? Ne.intersectObjects(st.filter((ce) => ce.name === "context" && ce.visible), !1).find(We);
          if (se?.face) {
            const ce = se.object.worldToLocal(se.point.clone()), xe = se.face.normal;
            A({ point: [ce.x, ce.y, ce.z], normal: [xe.x, xe.y, xe.z], on: Be ? "part" : "object" });
          }
          return;
        }
        const Qe = L.marks.visible ? Ne.intersectObjects(L.glows, !1).find((st) => !L.cutting || L.plane.distanceToPoint(st.point) >= 0) : void 0;
        if (Qe) {
          q?.(Qe.object.userData.finding);
          return;
        }
        const $e = _ && L.part ? wl(L.part, Ne, L.plane, L.cutting) : null;
        if ($e && _) {
          $(L, null), _($e);
          return;
        }
        if (re && (E?.length || me?.length) && L.part && L.loadedUrl === t && L.loaded === L.generation && !L.explode && y.button === 0) {
          const st = L.part.children.filter((Be) => Be.isMesh && Be.visible), We = Ne.intersectObjects(st, !1).find((Be) => !L.cutting || L.plane.distanceToPoint(Be.point) >= 0);
          if (We?.face && !nn(We.object.name)) {
            const Be = We.object.worldToLocal(We.point.clone()), se = We.face.normal, ce = _b(E ?? [], Be, se, L.size), xe = me?.filter(({ axis: Ce, center: ot, sign: at }) => at * se.getComponent(Ce) > 0.999 && Math.abs(Be.getComponent(Ce) - ot[Ce]) < 1e-3), ne = ce ?? (xe?.length === 1 ? xe[0] : null);
            if (ne) {
              P.current = y.pointerType === "touch", re(ne);
              return;
            }
          }
        }
        re?.(null), q?.(null);
      },
      children: [
        z.map((y, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              H.current[R] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        oe.map((y, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              B.current[R] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => {
              P.current = !1, L.stopPropagation();
            },
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => T.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: y.node
          },
          y.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: te,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g("div", { className: "pointer-events-none absolute bottom-4 left-2 z-20 flex flex-col items-center gap-1", children: [
          N && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" }),
          e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
            "Two-finger pan",
            /* @__PURE__ */ u("br", {}),
            "Pinch to zoom"
          ] }),
          e.viewCube && /* @__PURE__ */ u(jb, { cube: k, snap: ge, free: !!e.freeOrbit })
        ] })
      ]
    }
  );
}
const Fv = de.out, Iv = { duration: Z.settle, ease: Fv }, Ov = { duration: 0 };
function $v({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = ue(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = ue(() => {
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
  return W(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function Bv({ still: e }) {
  return /* @__PURE__ */ g(
    X.svg,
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
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Vl({ d: e, extra: t }) {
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
function jv({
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
  const c = he(), { status: d, run: f, pending: h } = $v({ action: r, resetAfter: o }), p = c ? Ov : Iv, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Bv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Vl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Vl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((v) => v.key === d) ?? m[0];
  return /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u(
      Se,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (vt("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((v) => /* @__PURE__ */ g(
          X.span,
          {
            initial: !1,
            animate: v.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: v.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              v.icon,
              v.text
            ]
          },
          v.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function hn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function zv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = we(() => o.map((v) => typeof v == "number" ? { value: v } : v), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = we(() => a.findIndex((v) => hn(v.value) === hn(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), p = ue(
    (v) => {
      let w = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const T = Math.abs(v - a[k].value);
        T <= N && (N = T, w = k);
      }
      return w >= 0 ? a[w].value : n + Math.round((v - n) / r) * r;
    },
    [l, a, n, r]
  ), m = ue(
    (v) => {
      const w = Number(v.target.value);
      if (!Number.isFinite(w)) return;
      const N = h.current;
      h.current = !1;
      const k = hn(Math.min(i, Math.max(n, N ? w : p(w)))), T = a.findIndex((M) => hn(M.value) === k);
      T >= 0 && T !== f.current && vt("tick"), k !== hn(e) && c.current(k);
    },
    [a, i, n, p, e]
  ), x = ue((v) => {
    (v.key.startsWith("Arrow") || v.key === "PageUp" || v.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function _v({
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
const Uv = 9, kr = /* @__PURE__ */ new Set();
function Xd(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Qd(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Xd(e) };
}
function Wv({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = I(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return W(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? Qd(e, t) : void 0, children: i });
}
function Hv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || kr.has(t.name) || (kr.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Xd(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => kr.delete(t.name)));
}
function Gv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = I(!1), [l, c] = I(null), [d, f] = I(""), h = V(null), p = V(null), m = we(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), x = we(() => [...new Set(m.map((S) => S.kind))], [m]), v = m.length >= Uv && x.length > 1, w = d.trim().toLowerCase(), N = m.filter((S) => (!v || !l || S.kind === l) && (!w || S.name.toLowerCase().includes(w))), k = n.find((S) => S.name === i), T = n.length > 0 && !k;
  W(() => Hv(m), [m]), W(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const S = (D) => {
      h.current?.contains(D.target) || a(!1);
    };
    return document.addEventListener("pointerdown", S), () => document.removeEventListener("pointerdown", S);
  }, [s]);
  const M = (S) => r.trim() || S, P = (S) => {
    S.error || (o(S.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (S) => {
    const D = [...p.current?.querySelectorAll('[role="option"]') ?? []], b = D.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const j = S.key === "ArrowDown" ? Math.min(b + 1, D.length - 1) : Math.max(b - 1, 0);
      D[j]?.focus();
    } else S.key === "Escape" && (S.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((S) => !S),
        className: O(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Qd(T ? "Standard" : i, k), children: M(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: T ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(G, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      v ? /* @__PURE__ */ u(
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
      v ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((S) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === S,
          onClick: () => c(S),
          className: O(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === S ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: S ? S[0].toUpperCase() + S.slice(1) : "All"
        },
        S ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((S, D) => {
          const b = S.name === i, j = S.kind === "installed" && N[D - 1]?.kind !== "installed" && D > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            j ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": b,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(S),
                onKeyDown: (H) => {
                  (H.key === "Enter" || H.key === " ") && (H.preventDefault(), P(S));
                },
                className: O(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  b ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Wv, { name: S.name, font: S, className: O("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: M(S.name) }),
                    /* @__PURE__ */ u("span", { className: O("text-xs leading-4", b ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: b ? /* @__PURE__ */ u(G, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const Zd = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", To = 12;
function qv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Zd.includes(i)) ? null : Wn(n).every((i) => Yv(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const Kv = (e) => e.map((t) => t.join("")).join("/");
function Wn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function Yv(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Jd(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Wn(e);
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
function Xv(e, t) {
  return Wn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Qv(e, t) {
  const n = Jd(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function So(e, t) {
  const n = new Set(e.flat()), i = [...Zd].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Zv(e, t) {
  const n = Wn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = So(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Jv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > To) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = So(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function ew(e, t) {
  const n = e.length;
  if (t < 1 || t > To) return null;
  if (t <= n) return e.slice(0, t);
  const i = So(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const tw = 256, nw = 220, Ze = 4;
function iw({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = we(() => qv(t), [t]), [l, c] = I(null), d = V(null), f = V(null);
  if (W(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], v = Math.min(tw / m, nw / x), w = Math.round(m * v), N = Math.round(x * v), k = (w - Ze) / h, T = (N - Ze) / p, M = Wn(a), P = l ? Jd(a, l) : null, C = P ? Xv(a, P) : [], S = C.length > 1, D = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, b = (F) => C.some((Y) => Y.name === F), j = (F) => {
    const Y = o?.[F];
    return Y ? `${Math.round(Y[0])} × ${Math.round(Y[1])}` : null;
  }, H = C.length === 1 ? j(C[0].name) : null, B = (F) => {
    if (!F) return;
    c(null);
    const Y = Kv(F);
    Y !== t && s(Y);
  }, te = (F) => {
    const Y = f.current.getBoundingClientRect(), ae = Math.min(h - 1, Math.max(0, Math.floor((F.clientX - Y.left - Ze / 2) / k))), ge = Math.min(p - 1, Math.max(0, Math.floor((F.clientY - Y.top - Ze / 2) / T)));
    return { col: ae, row: ge };
  }, z = (F) => {
    if (F.button !== 0) return;
    const Y = te(F), ae = F.shiftKey && l ? { col: l.c0, row: l.r0 } : Y;
    d.current = ae, c({ c0: ae.col, r0: ae.row, c1: Y.col, r1: Y.row }), F.currentTarget.setPointerCapture?.(F.pointerId);
  }, oe = (F) => {
    if (!d.current || !F.buttons) return;
    const Y = te(F);
    c({ c0: d.current.col, r0: d.current.row, c1: Y.col, r1: Y.row });
  }, J = () => {
    d.current = null;
  }, K = (F, Y, ae) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${F}`,
        disabled: Y <= 1,
        onClick: () => B(ae(Y - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      Y,
      " ",
      F
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${F}`,
        disabled: Y >= To,
        onClick: () => B(ae(Y + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${M.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: O("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        M.length,
        " ",
        M.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: z,
          onPointerMove: oe,
          onPointerUp: J,
          onPointerCancel: J,
          onKeyDown: (F) => {
            F.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: M.map((F) => {
            const Y = F.cols * k - Ze, ae = F.rows * T - Ze, ge = j(F.name), Ve = ge && Y >= ge.length * 6 + 8 && ae >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": b(F.name),
                "aria-label": ge ? `Compartment ${ge} mm` : `Compartment ${F.cols} by ${F.rows} ${F.cols * F.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (pe) => {
                  if (pe.key !== "Enter" && pe.key !== " ") return;
                  pe.preventDefault();
                  const $ = { c0: F.col, r0: F.row, c1: F.col + F.cols - 1, r1: F.row + F.rows - 1 };
                  c(pe.shiftKey && l ? { c0: Math.min(l.c0, $.c0), r0: Math.min(l.r0, $.r0), c1: Math.max(l.c1, $.c1), r1: Math.max(l.r1, $.r1) } : $);
                },
                className: O(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  b(F.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Ze / 2 + F.col * k + Ze / 2,
                  top: Ze / 2 + F.row * T + Ze / 2,
                  width: Y,
                  height: ae
                },
                children: Ve ? ge : null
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
          disabled: !S,
          onClick: () => P && B(Qv(a, P)),
          className: O(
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
          disabled: !D,
          onClick: () => D && B(Zv(a, D.name)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            D ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      K("across", h, (F) => Jv(a, F)),
      K("deep", p, (F) => ew(a, F))
    ] }),
    H ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      H,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const ef = de.out, tf = 2.5, ii = 20, rw = 10;
function sw({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [o, s] = I("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), p = V(e);
  p.current = e;
  const m = ue((k) => {
    a.current = k, s(k);
  }, []), x = ue(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), v = ue(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), vt("press"), f.current)) return;
      d.current = performance.now();
      const T = (M) => {
        const P = Math.min(64, M - d.current);
        if (d.current = M, c.current += l.current ? P : -P * tf, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(ii), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(ii, Math.floor(c.current / t * ii));
        r((S) => S === C ? S : C), f.current = requestAnimationFrame(T);
      };
      f.current = requestAnimationFrame(T);
    },
    [n, t, m]
  ), w = ue(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return W(() => {
    const k = () => w(), T = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), v({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const T = h.current;
      a.current !== "holding" || !T || Math.hypot(k.clientX - T.x, k.clientY - T.y) > rw && w();
    },
    onPointerUp: w,
    onPointerCancel: w,
    onPointerLeave: w,
    onKeyDown: (k) => {
      if (k.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (k.preventDefault(), x());
        return;
      }
      k.repeat || (k.key === " " || k.key === "Enter") && (k.preventDefault(), v());
    },
    onKeyUp: (k) => {
      (k.key === " " || k.key === "Enter") && w();
    },
    onBlur: w,
    onClick: (k) => k.preventDefault(),
    onContextMenu: (k) => k.preventDefault()
  }, phase: o, progress: i / ii, reset: x };
}
function ow({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = sw({ onConfirm: i, holdMs: n, disabled: o }), d = he(), f = Ue(), h = l === "committed", p = Math.round(n / 100) / 10, m = Ju(0), x = vx(m, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  return W(() => {
    if (!h) return;
    const v = setTimeout(c, 1600);
    return () => clearTimeout(v);
  }, [h, c]), W(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = mr(m, 1, { duration: Z.tick, ease: "linear" });
      return () => N.stop();
    }
    const v = m.get();
    if (l === "holding") {
      const N = mr(m, 1, { duration: n * (1 - v) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = mr(m, 0, { duration: n * v / tf / 1e3, ease: ef });
    return () => w.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    Se,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Fl, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          X.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Fl, { committed: h, label: e, confirmLabel: t })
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
function Fl({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: ef };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      X.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      X.span,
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
const aw = de.out;
function lw({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return W(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    X.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: aw },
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
          /* @__PURE__ */ u(Se, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(ow, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Se, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function X2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = I(null);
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
  return /* @__PURE__ */ g(Q, { children: [
    o ? /* @__PURE__ */ u(
      lw,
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
      Hi,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ u("span", { className: O("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(G, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function cw({ variants: e, onSave: t, onDone: n }) {
  const i = V(null), [r, o] = I(""), [s, a] = I(!1), [l, c] = I(null), d = r.trim(), f = e.some((p) => p.name === d);
  W(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || s)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (m) {
        c(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "mono-caption text-accent-ink [letter-spacing:0.12em]", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "input",
        {
          id: "variant-name",
          autoFocus: !0,
          value: r,
          maxLength: 40,
          placeholder: "0.6 nozzle, Large, PETG",
          onChange: (p) => o(p.target.value),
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
          "aria-disabled": s || void 0,
          "aria-busy": s || void 0,
          className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: s ? "Saving" : f ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: O("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function uw(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -rf(e));
  return { lo: on(Math.floor(n / r) * r, r), hi: on(Math.ceil(i / r) * r, r), step: r };
}
function nf(e, t) {
  const n = uw(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function rf(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function on(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const dw = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Ei(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : dw.has(e.kind);
}
const Nr = 200;
function fw(e, t) {
  const n = {};
  for (const i of e) {
    if (!Ei(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function Q2(e, t, n, i) {
  const r = e.filter(Ei), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const hw = /wall|thickness|lip|rim|shell/;
function pw(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = nf(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (hw.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = on(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = on(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const Il = "More";
function mw(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Il, [...t.get(Il) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const fs = de.out, Ol = "mm", $l = 4, gw = 60, Bl = 6;
function Ut(e, t, n) {
  return String(t ? Math.round(e) : on(e, n));
}
function xw(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Fe(e) {
  return e.replace(/_/g, " ");
}
function ri({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function yw({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = he(), s = Ue();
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
          /* @__PURE__ */ u("span", { className: O("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(G, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Ee, { initial: !1, children: t ? /* @__PURE__ */ u(
      X.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches(".param-slider[aria-describedby]") && document.getElementById(s)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Z.settle, ease: fs },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Bt({ param: e, onReset: t }) {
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
function bw({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  holeCount: a,
  onSizeHighlight: l,
  onValue: c
}) {
  const d = t.kind === "int", f = nf(t, d), h = Math.min(f.lo, n), p = Math.max(f.hi, n), m = d ? 1 : Math.min(f.step, 10 ** -rf(n)), [x, v] = I(() => Ut(n, d, m)), w = V(!1);
  if (!w.current) {
    const $ = Ut(n, d, m);
    $ !== x && v($);
  }
  const N = he(), k = we(
    () => pw(t, r, o, s),
    [t, r, o, s]
  ), T = zv({
    value: n,
    onValueChange: c,
    min: h,
    max: p,
    step: m,
    detents: k,
    pull: (p - h) * 0.045
  }), [M, P] = I(null), [C, S] = I(0);
  W(() => {
    if (!M) return;
    S(M.end === "max" ? 3 : -3);
    const $ = setTimeout(() => S(0), N ? 0 : Z.tick * 1e3), y = setTimeout(() => P(null), 1200);
    return () => {
      clearTimeout($), clearTimeout(y);
    };
  }, [M, N]);
  const D = ($) => P({ end: $ }), b = ($) => {
    if (d) {
      c(Math.round(Number($.target.value)));
      return;
    }
    T.onChange($);
  }, j = V(!1), H = V(!1), B = ($) => {
    $.button === 0 && (j.current = !0, H.current = !1);
  }, te = ($) => {
    if (!j.current) return;
    const y = $.currentTarget.getBoundingClientRect(), R = $.clientX > y.right + Bl ? "max" : $.clientX < y.left - Bl ? "min" : null;
    if (!R) {
      H.current = !1;
      return;
    }
    H.current || (R === "max" && n >= p ? (H.current = !0, D("max")) : R === "min" && n <= h && (H.current = !0, D("min")));
  }, z = () => {
    j.current = !1, H.current = !1;
  }, oe = ($) => {
    const y = $.key === "ArrowRight" || $.key === "ArrowUp" || $.key === "PageUp", R = $.key === "ArrowLeft" || $.key === "ArrowDown" || $.key === "PageDown";
    y && n >= p ? D("max") : R && n <= h && D("min"), T.onKeyDown($);
  }, J = () => {
    w.current = !1;
    const $ = Number(x), y = d ? Math.round($) : $;
    if (x.trim() === "" || !Number.isFinite($) || y === n) {
      v(Ut(n, d, m));
      return;
    }
    c(y);
  }, K = ($, y, R) => {
    const L = d ? Math.round($ + y * R) : on($ + y * R, R);
    return L !== n && c(L), L;
  }, F = V(null), Y = V(0), ae = ($) => {
    $.button === 0 && (F.current = { x: $.clientX, from: n, step: m, scrubbing: !1 });
  }, ge = ($) => {
    const y = F.current;
    if (!y) return;
    const R = $.clientX - y.x;
    if (!y.scrubbing) {
      if (Math.abs(R) < $l) return;
      y.scrubbing = !0, $.currentTarget.setPointerCapture?.($.pointerId);
    }
    const L = n;
    if (K(y.from, Math.round(R / $l), y.step) === L) return;
    const A = Date.now();
    A - Y.current >= gw && (Y.current = A, vt("tick"));
  }, Ve = ($) => {
    const y = F.current;
    F.current = null, y?.scrubbing && $.currentTarget.hasPointerCapture?.($.pointerId) && $.currentTarget.releasePointerCapture($.pointerId);
  }, pe = a ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-4",
      onFocus: () => l?.("focus", t.name),
      onBlur: ($) => {
        $.currentTarget.contains($.relatedTarget) || l?.("focus");
      },
      onPointerEnter: ($) => {
        $.pointerType !== "touch" && l?.("hover", t.name);
      },
      onPointerLeave: ($) => {
        $.pointerType !== "touch" && l?.("hover");
      },
      children: [
        pe && /* @__PURE__ */ g("span", { className: "sr-only", id: pe, children: [
          "Sizes ",
          a === 1 ? "one through hole" : `${a} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
            /* @__PURE__ */ u(
              "label",
              {
                htmlFor: e,
                title: t.description,
                className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
                children: Fe(t.name)
              }
            ),
            i ? /* @__PURE__ */ u(Bt, { param: t, onReset: () => c(t.default) }) : null
          ] }),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            T.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: T.activeLabel }) : null,
            /* @__PURE__ */ u(
              "input",
              {
                value: x,
                onChange: ($) => {
                  w.current = !0, v($.target.value);
                },
                onBlur: J,
                onPointerDown: ae,
                onPointerMove: ge,
                onPointerUp: Ve,
                onPointerCancel: Ve,
                onKeyDown: ($) => {
                  if ($.key === "Enter" && J(), $.key === "Escape") {
                    const y = F.current;
                    F.current = null, w.current = !1, y?.scrubbing ? c(y.from) : v(Ut(n, d, m));
                  }
                  ($.key === "ArrowUp" || $.key === "ArrowDown") && ($.preventDefault(), K(n, ($.key === "ArrowUp" ? 1 : -1) * ($.shiftKey ? 10 : 1), m));
                },
                "aria-describedby": pe,
                inputMode: d ? "numeric" : "decimal",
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
          X.div,
          {
            className: "relative",
            animate: { x: C },
            transition: { duration: N ? 0 : Z.tick, ease: fs },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": pe,
                  min: h,
                  max: p,
                  step: m,
                  value: n,
                  onChange: b,
                  onKeyDown: oe,
                  onPointerDown: B,
                  onPointerMove: te,
                  onPointerUp: z,
                  onPointerCancel: z,
                  onLostPointerCapture: z,
                  "aria-label": Fe(t.name),
                  "aria-valuetext": `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": p === h ? 0 : (n - h) / (p - h) }
                }
              ),
              /* @__PURE__ */ u(_v, { detents: T.detents, min: h, max: p, activeDetent: T.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Ee, { children: M ? /* @__PURE__ */ u(
          X.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: N ? 0 : Z.settle, ease: fs },
            className: "mono-caption text-accent-ink",
            children: M.end === "max" ? `${Ut(p, d, m)} ${Ol} · widest this will go` : `${Ut(h, d, m)} ${Ol} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function jl({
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
        children: Fe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(Bt, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Fe(t.name),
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
function zl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = V(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Bt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Nr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Nr
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: Nr,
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
function _l({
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
          children: Fe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(Bt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Gv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
const Ul = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Wl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Ul.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Bt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Ul.map((a) => /* @__PURE__ */ u(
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
              "aria-label": `${Fe(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function Hl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = I(!1), [l, c] = I(null), d = r?.kept ?? [], f = V(o);
  f.current = o;
  const h = V(!0);
  W(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const v = x.target.files?.[0];
    if (x.target.value = "", !(!v || !r)) {
      a(!0), c(null);
      try {
        const w = await r.onAdd(v);
        h.current && f.current(w);
      } catch (w) {
        h.current && c(`${v.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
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
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Bt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Fe(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Fe(x.name),
          title: Fe(x.name),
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
            /* @__PURE__ */ u(G, { name: "plus" }),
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
                "aria-label": `${Fe(t.name)}, add a logo or drawing`,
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
const vw = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function Z2({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onRelease: l,
  onApply: c,
  building: d,
  stats: f,
  error: h,
  note: p,
  artwork: m,
  onSuggestColors: x,
  onChooseJoint: v,
  variants: w = [],
  onSaveVariant: N,
  fonts: k
}) {
  const T = we(() => i.filter(Ei), [i]), M = we(() => i.filter((A) => !Ei(A)), [i]), { lead: P, folds: C } = we(() => mw(T), [T]), S = P.filter((A) => A.kind === "bool"), D = P.filter((A) => A.kind === "int" || A.kind === "float"), b = [
    ...P.filter((A) => A.kind === "layout"),
    ...P.filter((A) => A.kind === "artwork"),
    ...P.filter((A) => A.kind === "str"),
    ...P.filter((A) => A.kind === "choice")
  ], j = P.filter((A) => A.kind === "color"), [H, B] = I({}), te = (A) => H[A] ?? P.length === 0, z = T.find((A) => A.kind === "str" && A.name === "text") ?? T.find((A) => A.kind === "str"), oe = z ? String(s[z.name] ?? z.default) : "", J = we(() => fw(i, s), [i, s]), K = Object.keys(J).length, [F, Y] = I(!1), ae = F ? null : p, ge = V(null), Ve = ue((A) => {
    if (A)
      return () => {
        A.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && ge.current?.textContent && ge.current.focus();
        });
      };
  }, []);
  F && K === 0 && Y(!1);
  const pe = Ue(), $ = V(void 0);
  qe(() => {
    if (!t || $.current === t) return;
    const A = C.find((E) => E.params.some((me) => me.name === t.param));
    if (A && !te(A.name)) {
      B((E) => ({ ...E, [A.name]: !0 }));
      return;
    }
    $.current = t;
    const _ = document.getElementById(pe + t.param);
    _?.focus({ preventScroll: !0 }), _?.scrollIntoView?.({ block: "nearest" });
  }, [t, C, H, pe]);
  const y = (A, _) => {
    a({ ...s, [A]: _ });
  }, R = f?.size_mm ? [f.size_mm[0], f.size_mm[1]] : null, L = (A, _) => {
    const E = String(s[A.name] ?? A.default);
    return /* @__PURE__ */ u(
      iw,
      {
        param: A,
        value: E,
        dirty: _,
        footprint: R,
        sizes: f?.compartments?.find((me) => me.layout === E)?.cells ?? null,
        reset: _ ? /* @__PURE__ */ u(Bt, { param: A, onReset: () => y(A.name, A.default) }) : null,
        onValue: (me) => y(A.name, me)
      },
      A.name
    );
  }, q = (A) => {
    const _ = { id: `${pe}${A.name}`, param: A, dirty: A.name in J }, E = s[A.name] ?? A.default;
    if (A.kind === "bool") return /* @__PURE__ */ u(jl, { ..._, value: E, onValue: (re) => y(A.name, re) }, A.name);
    if (A.kind === "int" || A.kind === "float") {
      const re = e?.filter((Ne) => Ne.param === A.name).length;
      return /* @__PURE__ */ u(
        bw,
        {
          ..._,
          holeCount: re,
          onSizeHighlight: re ? n : void 0,
          value: E,
          measurements: r,
          nozzle: o,
          onValue: (Ne) => y(A.name, Ne)
        },
        A.name
      );
    }
    if (A.kind === "choice")
      return /* @__PURE__ */ u(_l, { ..._, value: String(E), onValue: (re) => y(A.name, re), fonts: k, sample: oe }, A.name);
    if (A.kind === "artwork")
      return /* @__PURE__ */ u(Hl, { ..._, value: String(E), source: m, onValue: (re) => y(A.name, re) }, A.name);
    if (A.kind === "layout") return L(A, _.dirty);
    const me = A.kind === "str" ? zl : Wl;
    return /* @__PURE__ */ u(me, { ..._, value: String(E), onValue: (re) => y(A.name, re) }, A.name);
  };
  return T.length === 0 && !x ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(G, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: h }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3",
        onPointerUp: (A) => {
          A.target instanceof HTMLInputElement && A.target.type === "range" && l?.();
        },
        children: [
          M.length > 0 ? /* @__PURE__ */ g(Q, { children: [
            /* @__PURE__ */ u(ri, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: M.map((A) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: A.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(G, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Fe(A.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[A.name] ?? A.default) })
            ] }, A.name)) })
          ] }) : null,
          b.length > 0 ? /* @__PURE__ */ g(Q, { children: [
            /* @__PURE__ */ u(ri, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: b.map((A) => {
              const _ = {
                id: `${pe}${A.name}`,
                param: A,
                value: String(s[A.name] ?? A.default),
                dirty: A.name in J,
                onValue: (E) => y(A.name, E)
              };
              return A.kind === "artwork" ? /* @__PURE__ */ u(Hl, { ..._, source: m }, A.name) : A.kind === "layout" ? L(A, _.dirty) : A.kind === "str" ? /* @__PURE__ */ u(zl, { ..._ }, A.name) : /* @__PURE__ */ u(_l, { ..._, fonts: k, sample: oe }, A.name);
            }) })
          ] }) : null,
          j.length > 0 || x ? /* @__PURE__ */ g(Q, { children: [
            /* @__PURE__ */ u(ri, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              j.map((A) => /* @__PURE__ */ u(
                Wl,
                {
                  id: `${pe}${A.name}`,
                  param: A,
                  value: String(s[A.name] ?? A.default),
                  dirty: A.name in J,
                  onValue: (_) => y(A.name, _)
                },
                A.name
              )),
              x ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => x(j.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(G, { name: "chat" }),
                    j.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          S.length + D.length > 0 ? /* @__PURE__ */ u(ri, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            S.map((A) => /* @__PURE__ */ u(
              jl,
              {
                id: `${pe}${A.name}`,
                param: A,
                value: s[A.name] ?? A.default,
                dirty: A.name in J,
                onValue: (_) => y(A.name, _)
              },
              A.name
            )),
            D.map(q)
          ] }),
          C.length > 0 ? /* @__PURE__ */ u("div", { className: O(P.length > 0 || M.length > 0 ? "mt-4" : "mt-1"), children: C.map((A) => /* @__PURE__ */ u(
            yw,
            {
              fold: A,
              open: te(A.name),
              changed: A.params.some((_) => _.name in J),
              onToggle: () => B((_) => ({ ..._, [A.name]: !te(A.name) })),
              children: A.params.map(q)
            },
            A.name
          )) }) : null
        ]
      }
    ),
    f?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        f.size_mm.map((A) => Math.round(A * 10) / 10).join(" × "),
        " mm",
        f.pieces && f.pieces > 1 ? ` · prints in ${f.pieces} pieces` : null,
        f.pieces && f.pieces > 1 && f.joint ? `, ${vw[f.joint]}` : null,
        d ? " · rebuilding" : null
      ] }),
      f.pieces && f.pieces > 1 && f.joint && v && !i.some((A) => A.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: v,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(G, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      f.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          xw(f.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        ref: ge,
        tabIndex: -1,
        role: "status",
        className: ae ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: ae
      }
    ),
    K > 0 && F && N ? /* @__PURE__ */ u("div", { ref: Ve, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      cw,
      {
        variants: w,
        onSave: N,
        onDone: () => Y(!1)
      }
    ) }) : K > 0 ? /* @__PURE__ */ g("div", { ref: Ve, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          K,
          " ",
          K === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => a({}),
            className: "mono-label shrink-0 rounded-control px-2 py-1 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ u("span", { className: "flex [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
        jv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          onAction: () => c(J)
        }
      ) }),
      N ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => Y(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const sf = xs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = I(null), f = ue(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return qe(f, [f]), W(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : rc(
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
}), of = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function ww(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const af = "nurb.exportFormat";
function kw() {
  try {
    const e = localStorage.getItem(af);
    if (of.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function J2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = I(kw), [l, c] = I(!1), [d, f] = I(null), [h, p] = I(null), m = V(null), x = V(null), v = V(null), w = V(null), N = V(0), k = V({ partId: e, revision: i, runId: r });
  W(() => {
    const C = k.current;
    C.partId === e && Object.is(C.revision, i) && Object.is(C.runId, r) || (k.current = { partId: e, revision: i, runId: r }, N.current += 1, f(null), p(null));
  }, [e, i, r]), W(() => {
    if (!l) return;
    const C = (D) => {
      const b = D.target;
      m.current?.contains(b) || w.current?.contains(b) || c(!1);
    }, S = (D) => {
      if (D.key === "Escape") {
        c(!1), x.current?.focus();
        return;
      }
      if (D.key !== "ArrowDown" && D.key !== "ArrowUp") return;
      const b = Array.from(v.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (b.length === 0) return;
      D.preventDefault();
      const j = D.key === "ArrowDown" ? 1 : -1, H = b.indexOf(document.activeElement), B = H === -1 ? j === 1 ? 0 : b.length - 1 : (H + j + b.length) % b.length;
      b[B].focus();
    };
    return document.addEventListener("pointerdown", C), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", C), document.removeEventListener("keydown", S);
    };
  }, [l]);
  const T = async (C, S) => {
    const D = ++N.current;
    f(C), p(null);
    try {
      await S(), D === N.current && c(!1);
    } catch (b) {
      if (D !== N.current) return;
      p(b instanceof Error ? b.message : "The export did not finish."), c(!0);
    } finally {
      D === N.current && f(null);
    }
  }, M = (C) => T(C, () => t(C)), P = (C) => {
    a(C);
    try {
      localStorage.setItem(af, C);
    } catch {
    }
    M(C);
  };
  return /* @__PURE__ */ g("div", { ref: m, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            M(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(G, { name: "download" }),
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
          onClick: () => c((C) => !C),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(G, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ g(
      sf,
      {
        ref: w,
        anchor: x,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: En(i) }) : null
          ] }),
          h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: v,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                of.map((C) => {
                  const S = d === C.format, D = s === C.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": D || void 0,
                      onClick: () => P(C.format),
                      className: O(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        D && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: C.format }),
                          D ? /* @__PURE__ */ u(G, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          S ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : C.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: C.caption })
                      ]
                    },
                    C.format
                  );
                }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      T("slicer", o.open);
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
                      M("gif");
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: ww(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function ek({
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
  const c = V(null);
  return W(() => {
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
    sf,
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
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(G, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(G, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Gi({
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
const hs = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Wt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", si = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function tk({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = I("catalog"), [c, d] = I(""), [f, h] = I(null), [p, m] = I(""), [x, v] = I("256"), [w, N] = I("256"), [k, T] = I("256"), [M, P] = I(""), [C, S] = I(""), [D, b] = I(null);
  W(() => {
    const z = (oe) => {
      oe.key === "Escape" && s();
    };
    return window.addEventListener("keydown", z), () => window.removeEventListener("keydown", z);
  }, [s]);
  const j = we(() => {
    const z = c.trim().toLowerCase(), oe = z ? e.filter(
      (F) => F.label.toLowerCase().includes(z) || F.brand.toLowerCase().includes(z) || hs(F.bed).toLowerCase().includes(z)
    ) : e, J = [], K = /* @__PURE__ */ new Map();
    for (const F of oe)
      K.has(F.brand) || (K.set(F.brand, []), J.push(F.brand)), K.get(F.brand).push(F);
    return J.map((F) => ({ brand: F, rows: K.get(F) }));
  }, [e, c]), H = (z) => {
    z && !p.trim() && m(z.trim()), b(null), l("custom");
  }, B = () => {
    if (!o) return;
    const z = p.trim();
    if (!z) {
      b("Give this printer a name.");
      return;
    }
    const oe = [Number(x), Number(w), Number(k)];
    if (oe.some((J) => !Number.isFinite(J) || J < 10 || J > 2e3)) {
      b("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    b(null), o({
      label: z,
      bed: [oe[0], oe[1], oe[2]],
      ...M.trim() ? { slicer: M.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, te = D || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (z) => z.target === z.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Gi,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Wi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  os,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (z) => {
                      b(null), l(z);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(G, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS OR BED SIZE",
                    value: c,
                    onChange: (z) => d(z.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(Q, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: j.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => H(c),
                    className: "chrome mono-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : j.map((z) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: z.brand }),
                z.rows.map((oe) => {
                  const J = f === oe.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": J,
                      onClick: () => h(oe.name),
                      className: O(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        J ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: J ? /* @__PURE__ */ u(G, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: oe.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: hs(oe.bed) })
                      ]
                    },
                    oe.name
                  );
                })
              ] }, z.brand)) }),
              te ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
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
                /* @__PURE__ */ u(Se, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  Se,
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
                onSubmit: (z) => {
                  z.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: si, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Wt,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (z) => m(z.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: si, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Wt} font-mono tabular-nums`,
                              value: x,
                              onChange: (z) => v(z.target.value)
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
                              className: `${Wt} font-mono tabular-nums`,
                              value: w,
                              onChange: (z) => N(z.target.value)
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
                              className: `${Wt} font-mono tabular-nums`,
                              value: k,
                              onChange: (z) => T(z.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: si, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: Wt,
                          value: C,
                          onChange: (z) => S(z.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((z) => /* @__PURE__ */ u("option", { value: z.name, children: z.label }, z.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: si, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Wt,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (z) => P(z.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  te ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(Se, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(Se, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const Ct = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", pn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function nk({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = I(l), [f, h] = I(e.nozzle), [p, m] = I(String(e.bed[0] ?? 256)), [x, v] = I(String(e.bed[1] ?? 256)), [w, N] = I(String(e.bed[2] ?? 256)), [k, T] = I(e.slicer ?? ""), [M, P] = I(e.slicer_app ?? ""), [C, S] = I(null), [D, b] = I(l);
  W(() => {
    const B = (te) => {
      te.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const j = () => {
    const B = c.trim();
    if (!B) {
      S("Give this printer a name.");
      return;
    }
    const te = [Number(p), Number(x), Number(w)];
    if (te.some((z) => !Number.isFinite(z) || z < 10 || z > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), b(c), o({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [te[0], te[1], te[2]],
      slicer: k.trim(),
      slicer_app: M
    });
  }, H = C || (D === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (B) => B.target === B.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Gi,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Wi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), j();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: pn, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Ct,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), S(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: pn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Ct, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ g("option", { value: B, children: [
                          B,
                          " mm"
                        ] }, B)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: pn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          hs(e.default_bed),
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
                              className: `${Ct} font-mono tabular-nums`,
                              value: p,
                              onChange: (B) => m(B.target.value)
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
                              className: `${Ct} font-mono tabular-nums`,
                              value: x,
                              onChange: (B) => v(B.target.value)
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
                              className: `${Ct} font-mono tabular-nums`,
                              value: w,
                              onChange: (B) => N(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: pn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Ct,
                          value: M,
                          onChange: (B) => P(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: pn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Ct,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: (B) => T(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  H ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: H }) : null,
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
                    /* @__PURE__ */ u(Se, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(Se, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const Nw = "" + new URL("nurb-lockup.svg", import.meta.url).href, Tw = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Sw = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Cw = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Aw = "" + new URL("favicon.svg", import.meta.url).href, Mw = "" + new URL("auth-plane.svg", import.meta.url).href, Pw = "" + new URL("ghost-bracket.svg", import.meta.url).href, Ew = "" + new URL("404-squiggle.svg", import.meta.url).href, lf = { lockup: Nw, mark: Tw, markOutline: Sw, markSmall: Cw, favicon: Aw, authPlane: Mw, ghostBracket: Pw, squiggle: Ew }, cf = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), mn = 240, oi = 148;
function bt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function uf({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((b) => b > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((b) => b / o), c = [
    bt(0, 0, 0),
    bt(s, 0, 0),
    bt(s, a, 0),
    bt(0, a, 0),
    bt(0, 0, l),
    bt(s, 0, l),
    bt(s, a, l),
    bt(0, a, l)
  ], d = c.map((b) => b[0]), f = c.map((b) => b[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), v = Math.min((mn - 60) / (p - h), (oi - 40) / (x - m)), w = mn / 2 - (h + p) / 2 * v, N = oi / 2 - (m + x) / 2 * v, k = (b) => `${(c[b][0] * v + w).toFixed(1)},${(c[b][1] * v + N).toFixed(1)}`, T = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, M = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, P = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, C = mn / 2, S = Math.max(...c.map((b) => b[1])) * v + N + 6, D = (p - h) * v / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${mn} ${oi}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${mn} ${oi}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: D, ry: D * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Dw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Rw = Dw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function ik({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Rw }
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
const Lw = de.out, Vw = { duration: 0 }, Fw = typeof window > "u" ? W : qe;
function Iw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = I({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, Fw(() => {
    const l = i.current, c = (m, x) => o((v) => v.status === m && v.instant === x ? v : { status: m, instant: x });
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
function Ow({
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
  const f = he() === !0, { ref: h, status: p, instant: m } = Iw({ src: e, onReady: l, onError: c }), x = p === "ready", v = f || m, w = v ? Vw : { duration: Z.arrive, ease: Lw };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: O("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          X.img,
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
              v ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(G, { name: "image" }) }) : null
      ]
    }
  );
}
const Gl = 3e4;
function $w(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return W(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Gl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Gl : !1;
}
function rk({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = Ix(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = rd(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = $w(c, e.buildingSince), h = Fd(), p = cc(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                Ow,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(uf, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Hi,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Bw, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(G, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(G, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : En(e.revision)) })
        ] })
      ]
    }
  );
}
function Bw({ name: e, onDone: t }) {
  const [n, i] = I(e), r = V(!1), o = (s) => {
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
function sk({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Fd(), r = cc(), o = rd(e.builtAt), s = e.pictures.slice(0, 4);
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
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(G, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(uf, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Hi,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(G, { name: "folder" }) }),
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
function ok({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: cf(lf.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Se, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Se, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function ak({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: cf(lf.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function lk({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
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
function jw({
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
function ck({ children: e, className: t }) {
  return /* @__PURE__ */ u(jw, { className: O("items-center justify-center", t), children: e });
}
const ql = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, zw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function _w(e, t) {
  return zw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function uk({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !_w(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${ql.oring}` } : { backgroundColor: ql[i.kind] ?? "#5A5E66" }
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
function dk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function fk({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function hk() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Uw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center px-4", t), children: e });
}
function pk({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Uw, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function mk({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center gap-1 px-3", t), children: e });
}
function gk({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Gi,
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
function Ww(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Tr({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Hw({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function xk({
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
    /* @__PURE__ */ u(Gi, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(Q, { children: [
        /* @__PURE__ */ u(Hw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(G, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: De(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(Tr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(Tr, { value: r.seconds == null ? "-" : Ww(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(Tr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      c > 0 && !a ? /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: s > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(G, { name: s > 0 ? "xmark" : "warning" }) }),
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
const Gw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, qw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function yk({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Gw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: O("shrink-0", qw[n]), children: /* @__PURE__ */ u(G, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: O("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(G, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const Kl = de.out;
function df(e, t = 900) {
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
  return W(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), W(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function bk({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = df(e, i), l = he(), c = t ? t(e) : String(e), [d, f] = I(c);
  W(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Z.settle, ease: Kl }, p = { duration: l ? 0 : Z.tick * 2, ease: Kl };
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
          X.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Ee, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          X.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Ee, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          X.svg,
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
const Kw = de.out;
function vk({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = he(), o = e.length, { direction: s, flashing: a } = df(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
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
  return o === 0 ? f : /* @__PURE__ */ g(Q, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        X.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Z.settle, ease: Kw, delay: r ? 0 : p * 0.06 },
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
                /* @__PURE__ */ u("span", { className: O("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(G, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function wk({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
        /* @__PURE__ */ u("span", { className: O("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(G, { name: "eye" }) }),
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
const Yw = de.out;
function kk({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = he();
  return /* @__PURE__ */ u(Ee, { children: e ? /* @__PURE__ */ g(
    X.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Z.settle, ease: Yw },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(G, { name: "warning" }) }),
        /* @__PURE__ */ g("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "mono-label text-fail", children: [
            En(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            En(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function Nk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const Xw = de.out;
function Tk({ open: e, expected: t }) {
  return /* @__PURE__ */ u(Ee, { children: e ? /* @__PURE__ */ u(Qw, { expected: t ?? null }, "building") : null });
}
function Qw({ expected: e }) {
  const t = he(), [n] = I(() => performance.now()), [i, r] = I(0), [o, s] = I(!1);
  return W(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ g(
    X.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: Z.settle, ease: Xw },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: _n(i) }),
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
const Zw = de.out;
function Sk({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = he() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    X.div,
    {
      ...s,
      transition: { duration: o ? 0 : Z.settle, ease: Zw },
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
          t || !n ? null : /* @__PURE__ */ u(Se, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Se, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Jw = de.out, Yl = [100, 93, 97, 88, 95, 91];
function e2(e, t) {
  return t > 1 && e === t - 1 ? 62 : Yl[(e * 7 + 3) % Yl.length];
}
function t2({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = I(!1), o = V(0);
  return W(() => {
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
function Ck({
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
  const { showSkeleton: c } = t2({ loading: e, delay: o, minVisible: s }), d = he(), f = V(null), h = V(null), [p, m] = I(!1), x = r ?? n * i, v = { duration: d ? 0 : Z.settle, ease: Jw };
  return W(() => {
    const w = f.current;
    if (!w || typeof ResizeObserver > "u") return;
    const N = () => m(w.scrollHeight - w.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(w), h.current && k.observe(h.current), () => k.disconnect();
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
          X.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: v,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Ee, { initial: !1, children: c ? /* @__PURE__ */ u(
          X.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: v,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${e2(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Xl = de.out, Ql = 0.35, n2 = 2200;
function Ak({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = he(), l = Ue(), [c, d] = I(0), f = e === null;
  W(() => {
    if (!f || a) return;
    const k = performance.now();
    let T = requestAnimationFrame(function M() {
      const P = Ql * (1 - Math.exp(-(performance.now() - k) / n2));
      d((C) => Math.max(C, P)), Ql - P > 2e-3 && (T = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(T);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), v = !f && m >= 1, w = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : Z.settle, ease: Xl };
  return /* @__PURE__ */ g("div", { className: O("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          X.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          X.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: N,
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
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, T) => /* @__PURE__ */ u(
          X.span,
          {
            "data-lit": T < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Z.tick, ease: Xl }
          },
          T
        )) }) : /* @__PURE__ */ u(
          X.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: v ? o : f ? r : "" })
  ] });
}
const Sr = de.out, Zl = { duration: 0 }, Jl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function i2({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = I(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = ue((m) => {
    o(m), a.current?.(m);
  }, []), d = ue(() => c("folded"), [c]), f = ue(() => c("open"), [c]), h = ue(() => c(s === "open" ? "folded" : "open"), [c, s]), p = ue(() => {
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
function Mk({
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
  const h = he() === !0, p = Ue(), m = `${p}-body`, x = `${p}-title`, { state: v, open: w, dismissed: N, toggle: k, fold: T, dismiss: M } = i2({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : Z.settle, ease: Sr };
  return /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u(
      X.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: O("rounded-[12px] border", Jl[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0", Jl[r].mark), children: /* @__PURE__ */ u(G, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: k,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !w || (S.stopPropagation(), T());
                    },
                    "aria-expanded": w,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        X.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? Zl : { duration: Z.tick, ease: Sr },
                          children: /* @__PURE__ */ u(G, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Wi, { icon: "xmark", label: d, onClick: M }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                X.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? Zl : { height: C, opacity: { duration: Z.tick, ease: Sr, delay: w ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: v === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const r2 = de.out, ps = { duration: 0 }, s2 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function Pk({ linger: e = 2e3 } = {}) {
  const [t, n] = I(null), i = V(0), r = V(null), o = ue(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ue(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ue((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ue(() => {
    o(), n(null);
  }, [o]), c = ue(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = ue(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return W(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function Ek({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = he() === !0, [o, s] = I(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return W(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: O("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(Ee, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      X.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: ps } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? ps : { duration: Z.settle, ease: r2 },
        style: { transformOrigin: "50% 0%" },
        className: O(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(o2, { tone: l, reduced: r }),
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
          t && l !== "working" ? /* @__PURE__ */ u(Wi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function o2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(G, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(G, { name: "warning" }) }) : /* @__PURE__ */ u(
    X.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? ps : s2,
      children: /* @__PURE__ */ u(G, { name: "loader" })
    }
  );
}
const a2 = de.out, ec = { duration: 0 }, l2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Dk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = l2,
  className: r
}) {
  const o = he() === !0, [s, a] = I(0);
  W(() => {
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
        /* @__PURE__ */ u(Ee, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          X.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: ec } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? ec : { duration: Z.settle, ease: a2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(G, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const ff = de.out, qt = { duration: 0 };
function c2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function u2({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    X.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Z.settle, ease: ff }
    }
  ) });
}
function d2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function f2({ reduced: e }) {
  return /* @__PURE__ */ g(
    X.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? qt : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const h2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Rk({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = c2({ steps: e, current: t, failed: n }), l = he() === !0, [c, d] = I("");
  W(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Z.settle, ease: ff };
  return /* @__PURE__ */ g("div", { className: O("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Ee, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qt },
              transition: f,
              children: /* @__PURE__ */ u(u2, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qt },
              transition: f,
              children: /* @__PURE__ */ u(d2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qt },
              transition: f,
              children: /* @__PURE__ */ u(f2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qt },
              transition: qt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: O("mono-id min-w-0 flex-1 truncate transition-colors", h2[h.status]), children: h.label }),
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
const p2 = de.out, hf = /-?\d*\.?\d+/g, m2 = "12", g2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function x2(e) {
  const t = e.match(hf);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function y2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(hf, m2);
    return { key: o, d: l, visible: !x2(l) };
  });
}
function Lk({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = g2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = we(() => y2(s, a), [s, a]), d = he() ? { duration: 0 } : { duration: Z.settle, ease: p2 };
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
        X.path,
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
const pf = de.out;
function b2({ value: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Ee, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    X.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: pf },
      children: e
    },
    e
  ) }) });
}
function Vk({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), o = V(!1), s = e.length;
  W(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, vt("scan"));
  }, [s]);
  const a = uo(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: O("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(b2, { value: d }),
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
    /* @__PURE__ */ u(X.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Ee, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      X.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: pf },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(Se, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const v2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function w2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function tc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(v2);
  if (!n) return t;
  for (const i of w2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function k2(e, t) {
  const n = tc(e), i = tc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function N2(e, t) {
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
function T2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const nc = 12;
function Fk({ input: e, className: t }) {
  const [n, i] = I(null), [r, o] = I(!1), s = uo(n !== null), a = T2(e), l = a?.before !== void 0 ? k2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = N2(a.before ?? "", a.after), f = r ? d : d.slice(0, nc);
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
    /* @__PURE__ */ u(X.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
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
      !r && d.length > nc ? /* @__PURE__ */ u(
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
const mf = de.out;
function Ik({ active: e, label: t = "Drop the photo here" }) {
  const n = he() === !0;
  return /* @__PURE__ */ u(Ee, { initial: !1, children: e ? /* @__PURE__ */ u(
    X.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: mf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function Ok({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = I(0), s = he() === !0;
  return W(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Ee, { initial: !1, children: /* @__PURE__ */ u(
    X.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Z.settle, ease: mf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function $k(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  wb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  tk as AddPrinterDialog,
  Vk as ApprovalCard,
  U2 as AssistantMarkdown,
  Ow as BlurUpImage,
  _2 as BuildCard,
  kk as BuildFailedBanner,
  Se as Button,
  gk as ChatPanel,
  Mk as CollapsibleBanner,
  lw as ConfirmDialog,
  Ok as CyclingPlaceholder,
  _v as DetentMarks,
  Ik as DropHint,
  Fk as EditChips,
  nk as EditPrinterDialog,
  ak as EmptyProject,
  ok as EmptyShelf,
  J2 as ExportMenu,
  vk as FindingsList,
  sf as Floating,
  fk as FloatingHeader,
  uk as HardwareList,
  Uw as HeaderCell,
  hk as HeaderDivider,
  mk as HeaderIcons,
  pk as HeaderStack,
  ow as HoldToConfirm,
  G as Icon,
  Wi as IconButton,
  Lk as IconMorph,
  uf as IsoBox,
  Ek as LiveActivity,
  jv as LoadingButton,
  ik as Lockup,
  H2 as MeasurementCard,
  Hi as Menu,
  Dk as NewItemsPill,
  Gi as PanelStrip,
  xk as ParamRail,
  bw as ParamSlider,
  Z2 as ParamsPanel,
  rk as PartCard,
  ek as PrinterMenu,
  Ak as ProgressBar,
  sk as ProjectCard,
  yk as RailDisclosure,
  os as SegmentedControl,
  wk as SharpEdges,
  q2 as SizeCard,
  Ck as SkeletonSwap,
  W2 as SpecCard,
  lk as Stage,
  Tk as StageBuilding,
  jw as StageColumn,
  ck as StageEmpty,
  Nk as StageNotice,
  Rk as TaskSteps,
  ad as ToolStepCard,
  Wx as ToolStepGroup,
  Sk as UpdateCard,
  bk as ValueFlash,
  X2 as VariantPicker,
  Y2 as ViewerIsland,
  Ei as adjustable,
  G2 as askedSizes,
  hs as bedLine,
  lf as brand,
  N2 as changedLines,
  Cb as changedSize,
  id as clock,
  vt as cue,
  Q2 as currentVariant,
  rf as decimals,
  k2 as diffDefaults,
  Sb as dimensionSource,
  fw as dirtyValues,
  Z as duration,
  de as ease,
  _n as elapsedLabel,
  Ix as formatBbox,
  z2 as initials,
  lc as isDark,
  tc as keywordDefaults,
  K2 as motionUnit,
  $k as photoDescription,
  nf as rangeFor,
  L2 as readSoundPrefs,
  th as readThemeChoice,
  rd as relativeTime,
  En as rev,
  V2 as setSoundEnabled,
  F2 as setSoundVolume,
  I2 as setThemeChoice,
  uw as sliderRange,
  T2 as sourceEdit,
  j2 as stackLabel,
  O2 as startTheme,
  on as tidy,
  dk as totalHardware,
  $v as useAsyncAction,
  uo as useAutoHeight,
  Iw as useBlurUpImage,
  i2 as useCollapsibleBanner,
  Fd as useContextMenu,
  $2 as useCopyToClipboard,
  sw as useHoldToConfirm,
  cc as useIsDark,
  Pk as useLiveActivity,
  t2 as useSkeletonSwap,
  zv as useSliderDetents,
  c2 as useTaskSteps,
  df as useValueFlash,
  De as words
};
