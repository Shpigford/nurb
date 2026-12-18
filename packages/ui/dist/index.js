import * as Vi from "react";
import { useSyncExternalStore as vf, useState as F, useRef as V, useEffect as z, useCallback as ue, createContext as ln, useLayoutEffect as Ke, useId as Ue, useContext as Ne, useInsertionEffect as gs, useMemo as be, Children as wf, isValidElement as kf, Fragment as xs, createElement as Nf, forwardRef as ys, Component as Tf } from "react";
import { jsx as u, jsxs as g, Fragment as X } from "react/jsx-runtime";
import I from "clsx";
import Sf from "react-markdown";
import { Vector3 as ee, Vector2 as vn, Matrix4 as oc, Mesh as We, RingGeometry as Cf, MeshBasicMaterial as st, DoubleSide as Fi, DirectionalLight as Af, HemisphereLight as Mf, PlaneGeometry as ac, MeshStandardMaterial as bs, ReplaceStencilOp as Xi, NotEqualStencilFunc as Pf, Group as vt, LineSegments as It, EdgesGeometry as Mr, LineBasicMaterial as nt, GreaterDepth as Ef, BufferGeometry as Fn, BufferAttribute as In, SphereGeometry as vs, Box3 as sn, Quaternion as Mo, Frustum as Df, IncrementWrapStencilOp as Qi, BackSide as Rf, AlwaysStencilFunc as Lf, DecrementWrapStencilOp as Zi, FrontSide as Vf, BoxGeometry as Ff, Scene as If, Color as Po, PerspectiveCamera as $f, Plane as Of, WebGLRenderer as Bf, Raycaster as jf, Sphere as zf } from "three";
import { OrbitControls as _f } from "three/addons/controls/OrbitControls.js";
import { createPortal as lc } from "react-dom";
import { GLTFLoader as Eo } from "three/addons/loaders/GLTFLoader.js";
const cc = {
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
function Uf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(cc, e);
}
const ws = 0.05, Wf = 0.05, Hf = 1e-3, Gf = 4;
function qf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ws);
}
function Kf(e, t, n, i) {
  const r = n.attack + n.decay + ws, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let d = 0; d < o; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const f = e.createGain();
  f.gain.setValueAtTime(1e-4, i), f.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), f.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(f).connect(t), l.start(i), l.stop(i + r);
}
function Yf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Xf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ws));
}
function Qf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Hf) / Math.log(e.feedback)));
}
let Ji = null;
function Zf(e) {
  if (Ji)
    return Ji;
  const t = e.createGain();
  t.gain.value = Gf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Ji = t, t;
}
function Do(e, t, n) {
  const i = e.currentTime, r = Zf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Yf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? qf(e, o, l, c) : Kf(e, o, l, c);
  }
  const a = (Xf(t) + Qf(t.shimmer) + Wf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Yn = null, Pr = !0, Er = 1;
function uc(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Jf(e) {
  typeof e == "boolean" && (Pr = e);
}
function eh(e) {
  Er = uc(e, Er);
}
function th() {
  if (Yn)
    return Yn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Yn = new e();
  } catch {
    return null;
  }
  return Yn;
}
function nh(e = "chime", t) {
  if (!Pr || !Uf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Er * uc(t?.volume, 1);
  if (n === 0)
    return;
  const i = th();
  if (!i)
    return;
  const r = cc[e];
  if (i.state === "running")
    Do(i, r, n);
  else
    try {
      i.resume().then(() => {
        Pr && i.state === "running" && Do(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const en = "nurb-sound-enabled", ks = "nurb-sound-volume", Ro = "nurb-completion-sound", Ns = 0.6;
function Et(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function yi(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Ts(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Ns;
}
function $2() {
  const e = Et(Ro);
  e !== null && (e === "off" && Et(en) === null && yi(en, "off"), yi(Ro, null));
  const t = Et(en) !== "off", n = Et(ks), i = n === null ? Ns : Ts(Number(n));
  return Ss(t, i), { enabled: t, volume: i };
}
function O2(e) {
  yi(en, e ? null : "off"), Ss(e, ih());
}
function B2(e) {
  const t = Ts(e);
  yi(ks, String(t)), Ss(Et(en) !== "off", t);
}
function ih() {
  const e = Et(ks);
  return e === null ? Ns : Ts(Number(e));
}
function Ss(e, t) {
  try {
    Jf(e), eh(t);
  } catch {
  }
}
function wt(e, t) {
  if (!(typeof window > "u") && Et(en) !== "off")
    try {
      nh(e, t);
    } catch {
    }
}
const Dr = "nurb-theme", dc = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function rh() {
  let e = null;
  try {
    e = localStorage.getItem(Dr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Rr() {
  const e = rh(), t = e === "dark" || e === "system" && !!dc?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function j2(e) {
  try {
    e === "system" ? localStorage.removeItem(Dr) : localStorage.setItem(Dr, e);
  } catch {
  }
  Rr();
}
function z2() {
  Rr(), dc?.addEventListener("change", Rr);
}
const fc = () => document.documentElement.dataset.theme === "dark", sh = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, hc = () => vf(sh, fc, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function _2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), o = V(null);
  z(() => () => {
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
        else if (!oh(l)) throw new Error("clipboard unavailable");
        wt("success"), t?.(l), s("copied");
      } catch (c) {
        wt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function oh(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const ah = {
  grid: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(X, { children: [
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
  loader: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(X, { children: [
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
  user: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(X, { children: [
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
      children: ah[e]
    }
  );
}
const Cs = ln({});
function $n(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const lh = typeof window < "u", Cn = lh ? Ke : z, On = /* @__PURE__ */ ln(null);
function As(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function $t(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Xe = (e, t, n) => n > t ? t : n < e ? e : n;
function Lr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Bt = () => {
}, _e = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Bt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Lr(t, n));
}, _e = (e, t, n) => {
  if (!e)
    throw new Error(Lr(t, n));
});
const ft = {}, Ms = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Ps = (e) => typeof e == "object" && e !== null, Es = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function pc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Ye = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Bn = (...e) => e.reduce((t, n) => (i) => n(t(i))), on = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class bi {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return As(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    $t(this.subscriptions, t);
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
const Fe = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, mc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Lo = /* @__PURE__ */ new Set();
function Ii(e, t, n) {
  e || Lo.has(t) || (console.warn(Lr(t, n)), Lo.add(t));
}
const ch = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, gc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, uh = 1e-7, dh = 12;
function fh(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = gc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > uh && ++a < dh);
  return s;
}
// @__NO_SIDE_EFFECTS__
function jn(e, t, n, i) {
  if (e === t && n === i)
    return Ye;
  const r = (o) => fh(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : gc(r(o), t, i);
}
const xc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Ds = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), yc = /* @__PURE__ */ jn(0.33, 1.53, 0.69, 0.99), Rs = /* @__PURE__ */ Ds(yc), bc = /* @__PURE__ */ xc(Rs), vc = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Rs(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ls = (e) => 1 - Math.sin(Math.acos(e)), wc = /* @__PURE__ */ Ds(Ls), kc = /* @__PURE__ */ xc(Ls), hh = /* @__PURE__ */ jn(0.42, 0, 1, 1), ph = /* @__PURE__ */ jn(0, 0, 0.58, 1), Nc = /* @__PURE__ */ jn(0.42, 0, 0.58, 1), Tc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Sc(e, t) {
  return /* @__PURE__ */ Tc(e) ? e[ch(0, e.length, t)] : e;
}
const Cc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Vo = {
  linear: Ye,
  easeIn: hh,
  easeInOut: Nc,
  easeOut: ph,
  circIn: Ls,
  circInOut: kc,
  circOut: wc,
  backIn: Rs,
  backInOut: bc,
  backOut: yc,
  anticipate: vc
}, mh = (e) => typeof e == "string", Fo = (e) => {
  if (/* @__PURE__ */ Cc(e)) {
    _e(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ jn(t, n, i, r);
  } else if (mh(e))
    return _e(Vo[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Vo[e];
  return e;
}, Xn = [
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
function gh(e) {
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
    schedule: (c, f = !1, d = !1) => {
      const p = d && i ? t : n;
      return f && o.add(c), p.add(c), c;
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
      const f = t;
      t = n, n = f, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const xh = 40;
function Ac(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Xn.reduce((k, T) => (k[T] = gh(o), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: f, update: d, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = ft.useManualTiming, T = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, xh), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), f.process(r), d.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, b = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Xn.reduce((k, T) => {
    const E = s[T];
    return k[T] = (D, C = !1, S = !1) => (n || b(), E.schedule(D, C, S)), k;
  }, {}), cancel: (k) => {
    for (let T = 0; T < Xn.length; T++)
      s[Xn[T]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: se, cancel: ht, state: xe, steps: er } = /* @__PURE__ */ Ac(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Ye, !0);
let ci;
function yh() {
  ci = void 0;
}
const Me = {
  now: () => (ci === void 0 && Me.set(xe.isProcessing || ft.useManualTiming ? xe.timestamp : performance.now()), ci),
  set: (e) => {
    ci = e, queueMicrotask(yh);
  }
}, tn = (e) => Math.round(e * 1e5) / 1e5, Mc = (e) => (t) => typeof t == "string" && t.startsWith(e), Pc = /* @__PURE__ */ Mc("--"), bh = /* @__PURE__ */ Mc("var(--"), Vs = (e) => bh(e) ? vh.test(e.split("/*")[0].trim()) : !1, vh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Io(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const cn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, An = {
  ...cn,
  transform: (e) => Xe(0, 1, e)
}, Qn = {
  ...cn,
  default: 1
}, Fs = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function wh(e) {
  return e == null;
}
const kh = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Is = (e, t) => (n) => !!(typeof n == "string" && kh.test(n) && n.startsWith(e) || t && !wh(n) && Object.prototype.hasOwnProperty.call(n, t)), Ec = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Fs);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Nh = (e) => Xe(0, 255, e), tr = {
  ...cn,
  transform: (e) => Math.round(Nh(e))
}, Dt = {
  test: /* @__PURE__ */ Is("rgb", "red"),
  parse: /* @__PURE__ */ Ec("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + tr.transform(e) + ", " + tr.transform(t) + ", " + tr.transform(n) + ", " + tn(An.transform(i)) + ")"
};
function Th(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Vr = {
  test: /* @__PURE__ */ Is("#"),
  parse: Th,
  transform: Dt.transform
}, zn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), ct = /* @__PURE__ */ zn("deg"), it = /* @__PURE__ */ zn("%"), _ = /* @__PURE__ */ zn("px"), Sh = /* @__PURE__ */ zn("vh"), Ch = /* @__PURE__ */ zn("vw"), $o = {
  ...it,
  parse: (e) => it.parse(e) / 100,
  transform: (e) => it.transform(e * 100)
}, Yt = {
  test: /* @__PURE__ */ Is("hsl", "hue"),
  parse: /* @__PURE__ */ Ec("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + it.transform(tn(t)) + ", " + it.transform(tn(n)) + ", " + tn(An.transform(i)) + ")"
}, ye = {
  test: (e) => Dt.test(e) || Vr.test(e) || Yt.test(e),
  parse: (e) => Dt.test(e) ? Dt.parse(e) : Yt.test(e) ? Yt.parse(e) : Vr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Dt.transform(e) : Yt.transform(e),
  getAnimatableNone: (e) => {
    const t = ye.parse(e);
    return t.alpha = 0, ye.transform(t);
  }
}, Ah = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Dc = /* @__PURE__ */ new RegExp(Fs.source), Rc = /* @__PURE__ */ new RegExp(Ah.source, "i");
function Mh(e) {
  return isNaN(e) && typeof e == "string" && (Dc.test(e) || Rc.test(e));
}
const Lc = "number", Vc = "color", Ph = "var", Eh = "var(", Oo = "${}", Dh = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Rh(e) {
  const t = e.toString();
  return Dc.test(t) || Rc.test(t);
}
function Mn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Dh, (l) => (ye.test(l) ? (i.color.push(o), r.push(Vc), n.push(ye.parse(l))) : l.startsWith(Eh) ? (i.var.push(o), r.push(Ph), n.push(l)) : (i.number.push(o), r.push(Lc), n.push(parseFloat(l))), ++o, Oo)).split(Oo);
  return { values: n, split: a, indexes: i, types: r };
}
function Lh(e) {
  return Mn(e).values;
}
function Fc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Lc ? r += tn(i[o]) : s === Vc ? r += ye.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Vh(e) {
  return Fc(Mn(e));
}
const Fh = (e) => typeof e == "number" ? 0 : ye.test(e) ? ye.getAnimatableNone(e) : e, Ih = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Fh(e);
function $h(e) {
  const t = Mn(e);
  return Fc(t)(t.values.map((i, r) => Ih(i, t.split[r])));
}
const ze = {
  test: Mh,
  parse: Lh,
  createTransformer: Vh,
  getAnimatableNone: $h
};
function nr(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Oh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = nr(l, a, e + 1 / 3), o = nr(l, a, e), s = nr(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function vi(e, t) {
  return (n) => n > 0 ? t : e;
}
const le = (e, t, n) => e + (t - e) * n, ir = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Bh = [Vr, Dt, Yt], jh = (e) => Bh.find((t) => t.test(e));
function Bo(e) {
  const t = jh(e);
  if (!t)
    return Bt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Yt && (n = Oh(n)), n;
}
const jo = (e, t) => {
  const n = Bo(e), i = Bo(t);
  if (!n || !i)
    return vi(e, t);
  const r = { ...n };
  return (o) => (r.red = ir(n.red, i.red, o), r.green = ir(n.green, i.green, o), r.blue = ir(n.blue, i.blue, o), r.alpha = le(n.alpha, i.alpha, o), Dt.transform(r));
}, Fr = /* @__PURE__ */ new Set(["none", "hidden"]);
function zh(e, t) {
  return Fr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function _h(e, t) {
  return (n) => le(e, t, n);
}
function $s(e) {
  return typeof e == "number" ? _h : typeof e == "string" ? Vs(e) ? vi : ye.test(e) ? jo : Hh : Array.isArray(e) ? Ic : typeof e == "object" ? ye.test(e) ? jo : Uh : vi;
}
function Ic(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => $s(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Uh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = $s(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Wh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Hh = (e, t) => {
  const n = ze.createTransformer(t), i = Mn(e), r = Mn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Fr.has(e) && !r.values.length || Fr.has(t) && !i.values.length ? zh(e, t) : Bn(Ic(Wh(i, r), r.values), n) : (Bt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), vi(e, t));
}, zo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Gh(e, t) {
  const n = zo.exec(e);
  if (!n)
    return;
  const i = zo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => tn(le(o, s, a)) + r;
}
function Os(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return le(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Gh(e, t);
    if (r)
      return r;
  }
  return $s(e)(e, t);
}
const qh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => se.update(t, n),
    stop: () => ht(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => xe.isProcessing ? xe.timestamp : Me.now()
  };
}, $c = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Bs = 2e4;
function js(e, t = 50, n = Bs, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Oc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(js(i), Bs);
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
function Ir(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Kh = 12;
function Yh(e, t, n) {
  let i = n;
  for (let r = 1; r < Kh; r++)
    i = i - e(i) / t(i);
  return i;
}
const rr = 1e-3;
function Xh({ duration: e = fe.duration, bounce: t = fe.bounce, velocity: n = fe.velocity, mass: i = fe.mass }) {
  let r, o;
  Bt(e <= /* @__PURE__ */ Fe(fe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Xe(fe.minDamping, fe.maxDamping, s), e = Xe(fe.minDuration, fe.maxDuration, /* @__PURE__ */ je(e)), s < 1 ? (r = (c) => {
    const f = c * s, d = f * e, h = f - n, p = Ir(c, s), m = Math.exp(-d);
    return rr - h / p * m;
  }, o = (c) => {
    const d = c * s * e, h = d * n + n, p = s * s * c * c * e, m = Math.exp(-d), x = Ir(c * c, s);
    return (-r(c) + rr > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const f = Math.exp(-c * e), d = (c - n) * e + 1;
    return -rr + f * d;
  }, o = (c) => {
    const f = Math.exp(-c * e), d = (n - c) * (e * e);
    return f * d;
  });
  const a = 5 / e, l = Yh(r, o, a);
  if (e = /* @__PURE__ */ Fe(e), isNaN(l))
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
const Bc = ["duration", "bounce"], jc = ["stiffness", "damping", "mass"];
function wi(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Qh(e) {
  let t = {
    velocity: fe.velocity,
    stiffness: fe.stiffness,
    damping: fe.damping,
    mass: fe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!wi(e, jc) && wi(e, Bc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Xe(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: fe.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Xh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: fe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Pn(e = fe.visualDuration, t = fe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: f, isResolvedFromDuration: d } = Qh({
    ...n,
    velocity: -/* @__PURE__ */ je(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ je(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: f || 0,
    restSpeed: 0,
    restDelta: 0
  }, b = () => {
    const C = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (C ? fe.restSpeed.granular : fe.restSpeed.default), x.restDelta = n.restDelta || (C ? fe.restDelta.granular : fe.restDelta.default);
  };
  b();
  let w, N, k;
  if (h < 1) {
    const C = Ir(p, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      S.A = (x.velocity + m * x.delta) / C, S.sinC = m * S.A + x.delta * C, S.cosC = m * x.delta - S.A * C;
    };
    const R = (v) => {
      v !== S.t && (S.t = v, S.env = Math.exp(-m * v), S.sin = Math.sin(C * v), S.cos = Math.cos(C * v));
    };
    w = (v) => (R(v), x.target - S.env * (S.A * S.sin + x.delta * S.cos)), N = (v) => (R(v), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    w = (S) => x.target - Math.exp(-p * S) * (x.delta + (x.velocity + p * x.delta) * S);
    const C = { C: 0 };
    k = () => {
      C.C = x.velocity + p * x.delta;
    }, N = (S) => Math.exp(-p * S) * (p * C.C * S - x.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    w = (R) => {
      const v = Math.exp(-m * R), O = Math.min(C * R, 300);
      return x.target - v * ((x.velocity + m * x.delta) * Math.sinh(O) + C * x.delta * Math.cosh(O)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      S.P = (x.velocity + m * x.delta) / C, S.sinh = m * S.P - x.delta * C, S.cosh = m * x.delta - S.P * C;
    }, N = (R) => {
      const v = Math.exp(-m * R), O = Math.min(C * R, 300);
      return v * (S.sinh * Math.sinh(O) + S.cosh * Math.cosh(O));
    };
  }
  k();
  const T = !wi(n, jc) && wi(n, Bc), E = d && c || null, D = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      x.target = C[C.length - 1], x.delta = x.target - C[0], x.velocity = T ? 0 : -/* @__PURE__ */ je(S), n.restSpeed && n.restDelta || b(), D.calculatedDuration = E, o.done = !1, k();
    },
    velocity: (C) => /* @__PURE__ */ Fe(N(C)),
    next: (C) => {
      const S = w(C);
      if (d)
        o.done = C >= c;
      else {
        const R = /* @__PURE__ */ Fe(N(C));
        o.done = Math.abs(R) <= x.restSpeed && Math.abs(x.target - S) <= x.restDelta;
      }
      return o.value = o.done ? x.target : S, o;
    },
    toString: () => {
      const C = Math.min(js(D), Bs), S = $c((R) => D.next(C * R).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return D;
}
Pn.applyToOptions = (e) => {
  const t = Oc(e, 100, Pn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Fe(t.duration), e.type = "keyframes", e;
};
function $r({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: f }) {
  const d = e[0], h = {
    done: !1,
    value: d
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let x = n * t;
  const b = d + x, w = s === void 0 ? b : s(b);
  w !== b && (x = w - d);
  const N = (C) => -x * Math.exp(-C / i), k = (C) => {
    const S = N(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? w : w + S;
  };
  let T, E;
  const D = (C) => {
    p(h.value) && (T = C, E = Pn({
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
      restSpeed: f
    }));
  };
  return D(0), {
    calculatedDuration: null,
    next: (C) => {
      let S = !1;
      return !E && T === void 0 && (S = !0, k(C), D(C)), T !== void 0 && C >= T ? E.next(C - T) : (!S && k(C), h);
    }
  };
}
function Zh(e, t, n) {
  const i = [], r = n || ft.mix || Os, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Ye : t;
      a = Bn(l, a);
    }
    i.push(a);
  }
  return i;
}
function zc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (_e(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Zh(t, i, r), l = a.length, c = (f) => {
    if (s && f < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(f < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ on(e[d], e[d + 1], f);
    return a[d](h);
  };
  return n ? (f) => c(Xe(e[0], e[o - 1], f)) : c;
}
function _c(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ on(0, t, i);
    e.push(le(n, 1, r));
  }
}
function Uc(e) {
  const t = [0];
  return _c(t, e.length - 1), t;
}
function Jh(e, t) {
  return e.map((n) => n * t);
}
function ep(e, t) {
  return e.map(() => t || Nc).splice(0, e.length - 1);
}
function Xt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Tc(i) ? i.map(Fo) : Fo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, f = l === c ? void 0 : (ft.mix || Os)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (o.value = f ? f(r(e > 0 ? Xe(0, 1, d / e) : 1)) : c, o.done = d >= e, o)
    };
  }
  const s = Jh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Uc(t),
    e
  ), a = zc(s, t, {
    ease: Array.isArray(r) ? r : ep(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const tp = 5;
function np(e, t, n) {
  const i = Math.max(t - tp, 0);
  return /* @__PURE__ */ mc(n - e(i), t - i);
}
function ip(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : np((i) => e.next(i).value, t, e.next(t).value);
}
const rp = (e) => e !== null;
function $i(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(rp), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const sp = {
  decay: $r,
  inertia: $r,
  tween: Xt,
  keyframes: Xt,
  spring: Pn
};
function Wc(e) {
  typeof e.type == "string" && (e.type = sp[e.type]);
}
function Hc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Me.now(),
    frameTimestamp: xe.timestamp,
    frameIsProcessing: xe.isProcessing
  };
}
function Gc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Hc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function op(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Hc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class zs {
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
const ap = (e) => e / 100;
class ki extends zs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Me.now() && this.tick(Me.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Gc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Wc(t);
    const { type: n = Xt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Xt;
    process.env.NODE_ENV !== "production" && l !== Xt && _e(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Xt && typeof a[0] != "number" && (this.mixKeyframes = Bn(ap, Os(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = js(c));
    const { calculatedDuration: f } = c;
    this.calculatedDuration = f, this.resolvedDuration = f + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: f, repeat: d, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: b } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, T = i;
    if (d) {
      const S = Math.min(this.currentTime, r) / a;
      let R = Math.floor(S), v = S % 1;
      !v && S >= 1 && (v = 1), v === 1 && R--, R = Math.min(R, d + 1), R % 2 && (h === "reverse" ? (v = 1 - v, p && (v -= p / a)) : h === "mirror" && (T = s)), k = Xe(0, 1, v) * a;
    }
    let E;
    N ? (this.delayState.value = f[0], E = this.delayState) : E = T.next(k), o && !N && (E.value = o(E.value));
    let { done: D } = E;
    !N && l !== null && (D = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && D);
    return C && m !== $r && (E.value = $i(f, this.options, b, this.speed)), x && x(E.value), C && this.finish(), E;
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
    t = /* @__PURE__ */ Fe(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return ip(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Me.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ je(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = qh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Me.now()), this.holdTime = this.currentTime;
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
const lp = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function cp(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Fs) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = lp.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const up = /\b([a-z-]*)\(.*?\)/gu, Or = {
  ...ze,
  getAnimatableNone: (e) => {
    const t = e.match(up);
    return t ? t.map(cp).join(" ") : e;
  }
}, Br = {
  ...ze,
  getAnimatableNone: (e) => {
    const t = ze.parse(e);
    return ze.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, _o = {
  ...cn,
  transform: Math.round
}, jr = {
  rotate: ct,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: ct,
  rotateX: ct,
  rotateY: ct,
  rotateZ: ct,
  scale: Qn,
  scaleX: Qn,
  scaleY: Qn,
  scaleZ: Qn,
  skew: ct,
  skewX: ct,
  skewY: ct,
  distance: _,
  translateX: _,
  translateY: _,
  translateZ: _,
  x: _,
  y: _,
  z: _,
  perspective: _,
  transformPerspective: _,
  opacity: An,
  originX: $o,
  originY: $o,
  originZ: _
}, rt = {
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
  ...jr,
  zIndex: _o,
  // SVG
  fillOpacity: An,
  strokeOpacity: An,
  numOctaves: _o
}, dp = {
  ...rt,
  // Color props
  color: ye,
  backgroundColor: ye,
  outlineColor: ye,
  fill: ye,
  stroke: ye,
  // Border props
  borderColor: ye,
  borderTopColor: ye,
  borderRightColor: ye,
  borderBottomColor: ye,
  borderLeftColor: ye,
  filter: Or,
  WebkitFilter: Or,
  mask: Br,
  WebkitMask: Br
}, qc = (e) => dp[e], fp = /* @__PURE__ */ new Set([Or, Br]);
function _s(e, t) {
  let n = qc(e);
  return fp.has(n) || (n = ze), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function hp(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Rt = (e) => e * 180 / Math.PI, zr = (e) => {
  const t = Rt(Math.atan2(e[1], e[0]));
  return _r(t);
}, pp = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: zr,
  rotateZ: zr,
  skewX: (e) => Rt(Math.atan(e[1])),
  skewY: (e) => Rt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, _r = (e) => (e = e % 360, e < 0 && (e += 360), e), Uo = zr, Wo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Ho = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), mp = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Wo,
  scaleY: Ho,
  scale: (e) => (Wo(e) + Ho(e)) / 2,
  rotateX: (e) => _r(Rt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => _r(Rt(Math.atan2(-e[2], e[0]))),
  rotateZ: Uo,
  rotate: Uo,
  skewX: (e) => Rt(Math.atan(e[4])),
  skewY: (e) => Rt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Ur(e) {
  return e.includes("scale") ? 1 : 0;
}
function Wr(e, t) {
  if (!e || e === "none")
    return Ur(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = mp, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = pp, r = a;
  }
  if (!r)
    return Ur(t);
  const o = i[t], s = r[1].split(",").map(gp);
  return typeof o == "function" ? o(s) : s[o];
}
const Kc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Wr(n, t);
};
function gp(e) {
  return parseFloat(e.trim());
}
const kt = [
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
], gt = /* @__PURE__ */ new Set([...kt, "pathRotation"]), Go = (e) => e === cn || e === _, xp = /* @__PURE__ */ new Set(["x", "y", "z"]), yp = kt.filter((e) => !xp.has(e));
function bp(e) {
  const t = [];
  return yp.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const vp = /* @__PURE__ */ new Set(["bottom", "right"]);
function qo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Lt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => qo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => qo(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Wr(e, "x"),
  y: ({ transform: e }) => Wr(e, "y")
};
Lt.translateX = Lt.x;
Lt.translateY = Lt.y;
const Vt = /* @__PURE__ */ new Set();
let Hr = !1, Gr = !1, qr = !1;
function Yc() {
  if (Gr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Vt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), vp.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = bp(r);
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
  Gr = !1, Hr = !1, Vt.forEach((e) => e.complete(qr)), Vt.clear();
}
function Xc() {
  Vt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Gr = !0);
  });
}
function wp() {
  qr = !0, Xc(), Yc(), qr = !1;
}
function kp(e, t, n) {
  if (typeof e == "string") {
    if (Ms(e) || Es(e))
      return parseFloat(e);
    if (!ze.test(e) && ze.test(n))
      return _s(t, n);
  }
  return e ?? void 0;
}
class Us {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Vt.add(this), Hr || (Hr = !0, se.read(Xc), se.resolveKeyframes(Yc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = kp(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    hp(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Vt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Vt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Ws = (e) => e.startsWith("--");
function Qc(e, t, n) {
  Ws(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Np = {};
function Zc(e, t) {
  const n = /* @__PURE__ */ pc(e);
  return () => Np[t] ?? n();
}
const Tp = /* @__PURE__ */ Zc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Jc = /* @__PURE__ */ Zc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), yn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Ko = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ yn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ yn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ yn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ yn([0.33, 1.53, 0.69, 0.99])
};
function eu(e, t) {
  if (e)
    return typeof e == "function" ? Jc() ? $c(e, t) : "ease-out" : /* @__PURE__ */ Cc(e) ? yn(e) : Array.isArray(e) ? e.map((n) => eu(n, t) || Ko.easeOut) : Ko[e];
}
function Sp(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const f = {
    [t]: n
  };
  l && (f.offset = l);
  const d = eu(a, r);
  Array.isArray(d) && (f.easing = d);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(f, h);
}
function Hs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Cp({ type: e, ...t }) {
  return Hs(e) && Jc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class tu extends zs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, _e(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Cp(t);
    this.animation = Sp(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const f = $i(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(f), Qc(n, i, f), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Gc(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Fe(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Tp() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Ye) : r(this);
  }
}
const nu = {
  anticipate: vc,
  backInOut: bc,
  circInOut: kc
};
function Ap(e) {
  return e in nu;
}
function Mp(e) {
  typeof e.ease == "string" && Ap(e.ease) && (e.ease = nu[e.ease]);
}
const sr = 10;
class Pp extends tu {
  constructor(t) {
    Mp(t), Wc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new ki({
      ...s,
      autoplay: !1
    }), l = Math.max(sr, Me.now() - this.startTime), c = Xe(0, sr, l - sr), f = a.sample(l).value, { name: d } = this.options;
    o && d && Qc(o, d, f), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, f, c), a.stop();
  }
}
const Yo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(ze.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Ep(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Dp(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Yo(r, t), a = Yo(o, t);
  return !s || !a ? (s !== a && Bt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Ep(e) || (n === "spring" || Hs(n)) && i;
}
function Kr(e) {
  e.duration = 0, e.type = "keyframes";
}
const Yr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Rp = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Lp(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Rp.test(e[t]))
      return !0;
  return !1;
}
const Xo = /* @__PURE__ */ new Set([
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
]), Vp = /* @__PURE__ */ pc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Fp(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Yr.has(n) || Xo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: f } = t.owner.getProps();
  return Vp() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Yr.has(n) || Xo.has(n) && Lp(a)) && (n !== "transform" || !f) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Ip = 40;
class $p extends zs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Me.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Us;
    this.keyframeResolver = new a(n, (l, c, f) => this.onKeyframesResolved(l, c, s, !f), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: f } = i;
    this.resolvedAt = Me.now();
    let d = !0;
    Dp(t, o, s, a) || (d = !1, (ft.instantAnimations || !l) && f?.($i(t, i, n)), t[0] = t[t.length - 1], Kr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Ip ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && Fp(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new Pp(i);
      } catch {
        x = new ki(i);
      }
    } else
      x = new ki(i);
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
    return this._animation || (this.keyframeResolver?.resume(), wp()), this._animation;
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
class Op {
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
    return Qo(this.animations, "duration");
  }
  get iterationDuration() {
    return Qo(this.animations, "iterationDuration");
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
function Qo(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Bp extends Op {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function iu(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, f) => c.sortNodePosition(f)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Zo = 30, jp = (e) => !isNaN(parseFloat(e)), wn = {
  current: void 0
};
class kn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Me.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Me.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = jp(this.current));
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
    return process.env.NODE_ENV !== "production" && Ii(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new bi())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new bi(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    se.read(() => {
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
    return wn.current && wn.current.push(this), this.current;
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
    const t = Me.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Zo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Zo);
    return /* @__PURE__ */ mc(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
  return new kn(e, t);
}
function ru(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Gs(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? ru(n, e) : n;
}
const zp = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, _p = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Up = {
  type: "keyframes",
  duration: 0.8
}, Wp = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Hp = (e, { keyframes: t }) => t.length > 2 ? Up : gt.has(e) ? e.startsWith("scale") ? _p(t[1]) : zp : Wp, Gp = /* @__PURE__ */ new Set([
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
function qp(e) {
  for (const t in e)
    if (!Gp.has(t))
      return !0;
  return !1;
}
const Oi = (e, t, n, i = {}, r, o) => (s) => {
  const a = Gs(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Fe(l);
  const f = {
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
  qp(a) || Object.assign(f, Hp(e, f)), f.duration && (f.duration = /* @__PURE__ */ Fe(f.duration)), f.repeatDelay && (f.repeatDelay = /* @__PURE__ */ Fe(f.repeatDelay)), f.from !== void 0 && (f.keyframes[0] = f.from);
  let d = !1;
  if ((f.type === !1 || f.duration === 0 && !f.repeatDelay) && (Kr(f), f.delay === 0 && (d = !0)), (ft.instantAnimations || ft.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, Kr(f), f.delay = 0), f.allowFlatten = !a.type && !a.ease, d && !o && t.get() !== void 0) {
    const h = $i(f.keyframes, a);
    if (h !== void 0) {
      se.update(() => {
        f.onUpdate(h), f.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new ki(f) : new $p(f);
}, Kp = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Yp(e) {
  const t = Kp.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Xp = 4;
function su(e, t, n = 1) {
  _e(n <= Xp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Yp(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Ms(s) ? parseFloat(s) : s;
  }
  return Vs(r) ? su(r, t, n + 1) : r;
}
function Jo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function qs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Jo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Jo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Ft(e, t, n) {
  const i = e.getProps();
  return qs(i, t, n !== void 0 ? n : i.custom, e);
}
const Ks = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...kt
]), Xr = (e) => Array.isArray(e);
function Qp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, pt(n));
}
function Zp(e) {
  return Xr(e) ? e[e.length - 1] || 0 : e;
}
function Jp(e, t) {
  const n = Ft(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Zp(o[s]);
    Qp(e, s, a);
  }
}
const ve = (e) => !!(e && e.getVelocity);
function em(e) {
  return !!(ve(e) && e.add);
}
function Qr(e, t) {
  const n = e.getValue("willChange");
  if (em(n))
    return n.add(t);
  if (!n && ft.WillChange) {
    const i = new ft.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function _n(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const tm = "framerAppearId", ou = "data-" + _n(tm);
function au(e) {
  return e.props[ou];
}
const nm = typeof window < "u";
function im({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function lu(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? ru(o, l) : l;
  const c = o?.reduceMotion, f = o?.skipAnimations;
  i && (o = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, d);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), b = a[m];
    if (b === void 0 || h && im(h, m))
      continue;
    const w = {
      delay: n,
      ...Gs(o || {}, m)
    };
    f && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(b) && b === N && !w.velocity) {
      se.update(() => x.set(b));
      continue;
    }
    let k = !1;
    if (nm && window.MotionHandoffAnimation) {
      const D = au(e);
      if (D) {
        const C = window.MotionHandoffAnimation(D, m, se);
        C !== null && (w.startTime = C, k = !0);
      }
    }
    Qr(e, m);
    const T = c ?? e.shouldReduceMotion;
    x.start(Oi(m, x, b, T && Ks.has(m) ? { type: !1 } : w, e, k));
    const E = x.animation;
    E && d.push(E);
  }
  if (s) {
    const m = () => se.update(() => {
      s && Jp(e, s);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function Zr(e, t, n = {}) {
  const i = Ft(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(lu(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: f, staggerDirection: d } = r;
    return rm(e, t, l, c, f, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function rm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Zr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + iu(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function sm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Zr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Zr(e, t, n);
  else {
    const r = typeof t == "function" ? Ft(e, t, n.custom) : t;
    i = Promise.all(lu(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const om = {
  test: (e) => e === "auto",
  parse: (e) => e
}, am = (e) => (t) => t.test(e), lm = [cn, _, it, ct, Ch, Sh, om], ea = (e) => lm.find(am(e));
function cm(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Es(e) : !0;
}
const um = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function dm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !um.has(o) && Rh(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = _s(n, r));
}
class cu extends Us {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let f = 0; f < t.length; f++) {
      let d = t[f];
      if (typeof d == "string" && (d = d.trim(), Vs(d))) {
        const h = su(d, n.current);
        h !== void 0 && (t[f] = h), f === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Ks.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = ea(r), a = ea(o), l = Io(r), c = Io(o);
    if (l !== c && Lt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Go(s) && Go(a))
        for (let f = 0; f < t.length; f++) {
          const d = t[f];
          typeof d == "string" && (t[f] = parseFloat(d));
        }
      else Lt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || cm(t[r])) && i.push(r);
    i.length && dm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Lt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Ys = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Xs = [];
function fm(e) {
  _e(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), uu(e), Xs.unshift(e);
}
function uu(e) {
  $t(Xs, e);
}
function hm(e) {
  return Xs.find((t) => t.test(e));
}
function du(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const f = e(l), d = f.get();
    if (d !== void 0 && !f.isAnimating() && !Array.isArray(c) && c === d && !o) {
      se.update(() => f.set(c));
      continue;
    }
    f.start(Oi(l, f, c, s && Ks.has(l) ? { type: !1 } : n, i)), f.animation && r.push(f.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => se.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function fu(e, t, n, i, r) {
  return du((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = pm(l) ?? e.read(t, o, l), _e(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = pt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function pm(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function nn(e) {
  return Ps(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function un(e) {
  return Ps(e) && "ownerSVGElement" in e;
}
const mt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Qs(e, t, n) {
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
class mm {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = se.render) {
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
function Zs(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new mm(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const f = s[c], d = e(o, a, c, f);
      l.push(d);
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
const gm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ta = {};
function xm(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (ta[s] || (ta[s] = (gm[s] || s) + "(")) + mt(a, jr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + mt(r, jr.pathRotation) + ")"), t || "none";
}
const ym = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), or = (e, t) => mt(e.get(t)?.get(), rt[t]), Js = (e, t, n, i) => {
  let r, o;
  if (gt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => kt.indexOf(a) - kt.indexOf(l)));
    }
    t.get("transform") || (!nn(e) && !t.get("transformBox") && Js(e, t, "transformBox", new kn("fill-box")), t.set("transform", new kn("none"), () => {
      e.style.transform = xm(t);
    })), o = t.get("transform");
  } else ym.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new kn(""), () => {
    const s = or(t, "originX") ?? "50%", a = or(t, "originY") ?? "50%", l = or(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Ws(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = mt(i.get(), rt[n]);
  };
  return t.set(n, i, r, o);
}, bm = (e) => nn(e) || un(e), hu = (e, t) => {
  if (gt.has(t))
    return Kc(e, t);
  const n = getComputedStyle(e), i = Ws(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, vm = /* @__PURE__ */ Zs(Js, {
  test: bm,
  read: hu
}), wm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, km = kt.length;
function Nm(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < km; s++) {
    const a = kt[s], l = e[a];
    if (l === void 0)
      continue;
    let c = !0;
    if (typeof l == "number")
      c = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const f = parseFloat(l);
      c = a.startsWith("scale") ? f === 1 : f === 0;
    }
    if (!c || n) {
      const f = mt(l, rt[a]);
      if (!c) {
        r = !1;
        const d = wm[a] || a;
        i += `${d}(${f}) `;
      }
      n && (t[a] = f);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${mt(o, rt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function eo(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (gt.has(l)) {
      s = !0;
      continue;
    } else if (Pc(l)) {
      r[l] = c;
      continue;
    } else {
      const f = mt(c, rt[l]);
      l.startsWith("origin") ? (a = !0, o[l] = f) : i[l] = f;
    }
  }
  if (t.transform || (s || n ? i.transform = Nm(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: f = 0 } = o;
    i.transformOrigin = `${l} ${c} ${f}`;
  }
}
const Tm = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Sm = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Cm(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Tm : Sm;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const to = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function pu(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, f) {
  if (eo(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: h } = e;
  for (const p of to)
    d[p] !== void 0 && (h[p] = d[p], delete d[p]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = f?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && Cm(d, r, o, s, !1);
}
function Am(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const na = (e, t, n, i, r = n) => {
  const o = Am(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = _n(r));
  const s = rt[n] || rt[r], a = o ? () => {
    e[r] = mt(i.get(), rt[n]);
  } : () => {
    const l = mt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Mm(e, t, n, i) {
  return se.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new kn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Pm = (e, t, n, i) => n.startsWith("path") ? Mm(e, t, n, i) : n.startsWith("attr") ? na(e, t, n, i, mu(n)) : (n in e.style ? Js : na)(e, t, n, i), Em = (e, t) => gt.has(t) ? rt[t]?.default || 0 : to.includes(t) ? hu(e, t) : (t = mu(t), e.getAttribute(_n(t)) ?? e.getAttribute(t) ?? void 0), Dm = /* @__PURE__ */ Zs(Pm, {
  test: un,
  read: Em
});
function mu(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function gu({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Rm({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Lm(e, t) {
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
function ar(e) {
  return e === void 0 || e === 1;
}
function Jr({ scale: e, scaleX: t, scaleY: n }) {
  return !ar(e) || !ar(t) || !ar(n);
}
function Pt(e) {
  return Jr(e) || xu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function xu(e) {
  return ia(e.x) || ia(e.y);
}
function ia(e) {
  return e && e !== "0%";
}
function Ni(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function ra(e, t, n, i, r) {
  return r !== void 0 && (e = Ni(e, r, i)), Ni(e, n, i) + t;
}
function es(e, t = 0, n = 1, i, r) {
  e.min = ra(e.min, t, n, i, r), e.max = ra(e.max, t, n, i, r);
}
function yu(e, { x: t, y: n }) {
  es(e.x, t.translate, t.scale, t.originPoint), es(e.y, n.translate, n.scale, n.originPoint);
}
const sa = 0.999999999999, oa = 1.0000000000001;
function Vm(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (tt(e.x, -o.scroll.offset.x), tt(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, yu(e, s)), i && Pt(o.latestValues) && ui(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < oa && t.x > sa && (t.x = 1), t.y < oa && t.y > sa && (t.y = 1);
}
function tt(e, t) {
  e.min += t, e.max += t;
}
function aa(e, t, n, i, r = 0.5) {
  const o = le(e.min, e.max, r);
  es(e, t, n, o, i);
}
function la(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function ui(e, t, n) {
  const i = n ?? e;
  aa(e.x, la(t.x, i.x), t.scaleX, t.scale, t.originX), aa(e.y, la(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function no(e, t) {
  return gu(Lm(e.getBoundingClientRect(), t));
}
function Fm(e, t, n) {
  const i = no(e, n), { scroll: r } = t;
  return r && (tt(i.x, r.offset.x), tt(i.y, r.offset.y)), i;
}
const Im = {}, $m = (e) => un(e) ? Dm : vm;
class Om {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = cu;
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
    return no(this.current);
  }
  getProps() {
    return Im;
  }
}
function Bm(e, t, n, i) {
  if (i)
    return du((o) => i.getValue(o, null), t, n, i);
  const r = $m(e);
  return fu(r, e, t, n, new Om(r, e));
}
const jm = /* @__PURE__ */ Zs((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Ps(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: io } = /* @__PURE__ */ Ac(queueMicrotask, !1), qe = {
  x: !1,
  y: !1
};
function bu() {
  return qe.x || qe.y;
}
function zm(e) {
  return e === "x" || e === "y" ? qe[e] ? null : (qe[e] = !0, () => {
    qe[e] = !1;
  }) : qe.x || qe.y ? null : (qe.x = qe.y = !0, () => {
    qe.x = qe.y = !1;
  });
}
function vu(e, t) {
  const n = Qs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function _m(e) {
  return !(e.pointerType === "touch" || bu());
}
function Um(e, t, n = {}) {
  const [i, r, o] = vu(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const f = () => {
      s.removeEventListener("pointerleave", m);
    }, d = (b) => {
      c && (c(b), c = void 0), f();
    }, h = (b) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(b));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (b) => {
      if (b.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(b);
      }
    }, x = (b) => {
      if (!_m(b))
        return;
      l = !1;
      const w = t(s, b);
      typeof w == "function" && (c = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const wu = (e, t) => t ? e === t ? !0 : wu(e, t.parentElement) : !1, ro = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Wm = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Hm(e) {
  return Wm.has(e.tagName) || e.isContentEditable === !0;
}
const Gm = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function qm(e) {
  return Gm.has(e.tagName) || e.isContentEditable === !0;
}
const di = /* @__PURE__ */ new WeakSet();
function ca(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function lr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Km = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = ca(() => {
    if (di.has(n))
      return;
    lr(n, "down");
    const r = ca(() => {
      lr(n, "up");
    }), o = () => lr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ua(e) {
  return ro(e) && !bu();
}
const da = /* @__PURE__ */ new WeakSet();
function Ym(e, t, n = {}) {
  const [i, r, o] = vu(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!ua(a) || da.has(a))
      return;
    di.add(l), n.stopPropagation && da.add(a);
    const c = t(l, a), f = { ...r, capture: !0 }, d = (m, x) => {
      window.removeEventListener("pointerup", h, f), window.removeEventListener("pointercancel", p, f), di.has(l) && di.delete(l), ua(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || wu(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", h, f), window.addEventListener("pointercancel", p, f);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), nn(a) && (a.addEventListener("focus", (c) => Km(c, r)), !Hm(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const fi = /* @__PURE__ */ new WeakMap();
let hi;
const ku = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : un(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Xm = /* @__PURE__ */ ku("inline", "width", "offsetWidth"), Qm = /* @__PURE__ */ ku("block", "height", "offsetHeight");
function Zm({ target: e, borderBoxSize: t }) {
  fi.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Xm(e, t);
      },
      get height() {
        return Qm(e, t);
      }
    });
  });
}
function Jm(e) {
  e.forEach(Zm);
}
function eg() {
  typeof ResizeObserver > "u" || (hi = new ResizeObserver(Jm));
}
function tg(e, t) {
  hi || eg();
  const n = Qs(e);
  return n.forEach((i) => {
    let r = fi.get(i);
    r || (r = /* @__PURE__ */ new Set(), fi.set(i, r)), r.add(t), hi?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = fi.get(i);
      r?.delete(t), r?.size || hi?.unobserve(i);
    });
  };
}
const pi = /* @__PURE__ */ new Set();
let Qt;
function ng() {
  Qt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    pi.forEach((t) => t(e));
  }, window.addEventListener("resize", Qt);
}
function ig(e) {
  return pi.add(e), Qt || ng(), () => {
    pi.delete(e), !pi.size && typeof Qt == "function" && (window.removeEventListener("resize", Qt), Qt = void 0);
  };
}
function fa(e, t) {
  return typeof e == "function" ? ig(e) : tg(e, t);
}
function rg(e) {
  return un(e) && e.tagName === "svg";
}
function sg(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = zc(r, o, s);
  return t ? a(i) : a;
}
const ha = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Zt = () => ({
  x: ha(),
  y: ha()
}), pa = () => ({ min: 0, max: 0 }), ge = () => ({
  x: pa(),
  y: pa()
}), Nu = /* @__PURE__ */ new WeakMap();
function Bi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function En(e) {
  return typeof e == "string" || Array.isArray(e);
}
const so = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Ti = ["initial", ...so];
function ji(e) {
  if (Bi(e.animate))
    return !0;
  for (let t = 0; t < Ti.length; t++)
    if (En(e[Ti[t]]))
      return !0;
  return !1;
}
function Tu(e) {
  return !!(ji(e) || e.variants);
}
function og(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ve(r))
      e.addValue(i, r);
    else if (ve(o))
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
const Si = { current: null }, oo = { current: !1 }, ag = typeof window < "u";
function Su() {
  if (oo.current = !0, !!ag)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Si.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Si.current = !1;
}
const ma = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Ci = {};
function Cu(e) {
  Ci = e;
}
function lg() {
  return Ci;
}
class cg {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Us, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Me.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, se.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: f } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = f, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = ji(n), this.isVariantNode = Tu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && ve(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Nu.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (oo.current || Su(), this.shouldReduceMotion = Si.current), process.env.NODE_ENV !== "production" && Ii(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Yr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: f } = n.accelerate, d = new tu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Fe(f)
      }), h = s(d);
      this.valueSubscriptions.set(t, () => {
        h(), d.cancel();
      });
      return;
    }
    const i = gt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && se.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Ci) {
      const n = Ci[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ge();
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
    for (let i = 0; i < ma.length; i++) {
      const r = ma[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = og(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i != null && (typeof i == "string" && (Ms(i) || Es(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !ze.test(i) && ze.test(n) && (i = _s(t, n))
    ), this.setBaseTarget(t, ve(i) ? i.get() : i)), ve(i) ? i.get() : i;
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
      const o = qs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ve(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new bi()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    io.render(this.render);
  }
}
class Au extends cg {
  constructor() {
    super(...arguments), this.KeyframeResolver = cu;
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
    ve(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class Nt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Mu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function ga(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const dn = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (_.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = ga(e, t.target.x), i = ga(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, ug = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = ze.parse(e);
    if (r.length > 5)
      return i;
    const o = ze.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = le(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, ts = {
  borderRadius: {
    ...dn,
    applyTo: [...Ys]
  },
  borderTopLeftRadius: dn,
  borderTopRightRadius: dn,
  borderBottomLeftRadius: dn,
  borderBottomRightRadius: dn,
  boxShadow: ug
};
function Pu(e, { layout: t, layoutId: n }) {
  return gt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!ts[e] || e === "opacity");
}
function ao(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ve(i[s]) || r && ve(r[s]) || Pu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function dg(e) {
  return window.getComputedStyle(e);
}
class fg extends Au {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Mu;
  }
  mount(t) {
    _e(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (gt.has(n))
      return this.projection?.isProjecting ? Ur(n) : Kc(t, n);
    {
      const i = dg(t), r = (Pc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return no(t, n);
  }
  build(t, n, i) {
    eo(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ao(t, n, i);
  }
}
const Eu = /* @__PURE__ */ new Set([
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
]), Du = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function hg(e, t, n, i) {
  Mu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Eu.has(r) ? r : _n(r), t.attrs[r]);
}
function Ru(e, t, n) {
  const i = ao(e, t, n);
  for (const r in e)
    if (ve(e[r]) || ve(t[r])) {
      const o = kt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class pg extends Au {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ge;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (gt.has(n)) {
      const i = qc(n);
      return i && i.default || 0;
    }
    if (to.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Eu.has(n) ? n : _n(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ru(t, n, i);
  }
  build(t, n, i) {
    pu(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    hg(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Du(t.tagName), super.mount(t);
  }
}
const mg = Ti.length;
function Lu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Lu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < mg; n++) {
    const i = Ti[n], r = e.props[i];
    (En(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Vu(e, t) {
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
const gg = [...so].reverse(), xg = so.length;
function yg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => sm(e, n, i)));
}
function bg(e) {
  let t = yg(e), n = xa(), i = !0, r = !1;
  const o = (c) => (f, d) => {
    const h = Ft(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      f = { ...f, ...x, ...m };
    }
    return f;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: f } = e, d = Lu(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < xg; w++) {
      const N = gg[w], k = n[N], T = f[N] !== void 0 ? f[N] : d[N], E = En(T), D = N === c ? k.isActive : null;
      D === !1 && (x = w);
      let C = T === d[N] && T !== f[N] && E;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && D === null || // If we didn't and don't have any defined prop for this animation type
      !T && !k.prevProp || // Or if the prop doesn't define an animation
      Bi(T) || typeof T == "boolean")
        continue;
      if (N === "exit" && k.isActive && D !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const S = vg(k.prevProp, T);
      let R = S || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !C && E || // If we removed a higher-priority variant (i is in reverse order)
      w > x && E, v = !1;
      const O = Array.isArray(T) ? T : [T];
      let H = O.reduce(o(N), {});
      D === !1 && (H = {});
      const { prevResolvedValues: B = {} } = k, Q = {
        ...B,
        ...H
      }, j = (q) => {
        R = !0, p.has(q) && (v = !0, p.delete(q)), k.needsAnimating[q] = !0;
        const $ = e.getValue(q);
        $ && ($.liveStyle = !1);
      };
      for (const q in Q) {
        const $ = H[q], K = B[q];
        if (m.hasOwnProperty(q))
          continue;
        let te = !1;
        Xr($) && Xr(K) ? te = !Vu($, K) || S : te = $ !== K, te ? $ != null ? j(q) : p.add(q) : $ !== void 0 && p.has(q) ? j(q) : k.protectedKeys[q] = !0;
      }
      k.prevProp = T, k.prevResolvedValues = H, k.isActive && (m = { ...m, ...H }), (i || r) && e.blockInitialAnimation && (R = !1);
      const ae = C && S;
      R && (!ae || v) && h.push(...O.map((q) => {
        const $ = { type: N };
        if (typeof q == "string" && (i || r) && !ae && e.manuallyAnimateOnMount && e.parent) {
          const { parent: K } = e, te = Ft(K, q);
          if (K.enteringChildren && te) {
            const { delayChildren: pe } = te.transition || {};
            $.delay = iu(K.enteringChildren, e, pe);
          }
        }
        return {
          animation: q,
          options: $
        };
      }));
    }
    if (p.size) {
      const w = {};
      if (typeof f.initial != "boolean") {
        const N = Ft(e, Array.isArray(f.initial) ? f.initial[0] : f.initial);
        N && N.transition && (w.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), T = e.getValue(N);
        T && (T.liveStyle = !0), w[N] = k ?? null;
      }), h.push({ animation: w });
    }
    let b = !!h.length;
    return i && (f.initial === !1 || f.initial === f.animate) && !e.manuallyAnimateOnMount && (b = !1), i = !1, r = !1, b ? t(h) : Promise.resolve();
  }
  function l(c, f) {
    if (n[c].isActive === f)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(c, f)), n[c].isActive = f;
    const d = a(c);
    for (const h in n)
      n[h].protectedKeys = {};
    return d;
  }
  return {
    animateChanges: a,
    setActive: l,
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = xa(), r = !0;
    }
  };
}
function vg(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Vu(t, e) : !1;
}
function Ct(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function xa() {
  return {
    animate: Ct(!0),
    whileInView: Ct(),
    whileHover: Ct(),
    whileTap: Ct(),
    whileDrag: Ct(),
    whileFocus: Ct(),
    exit: Ct()
  };
}
function ns(e, t) {
  e.min = t.min, e.max = t.max;
}
function Ge(e, t) {
  ns(e.x, t.x), ns(e.y, t.y);
}
function ya(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Fu = 1e-4, wg = 1 - Fu, kg = 1 + Fu, Iu = 0.01, Ng = 0 - Iu, Tg = 0 + Iu;
function Re(e) {
  return e.max - e.min;
}
function Sg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ba(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = le(t.min, t.max, e.origin), e.scale = Re(n) / Re(t), e.translate = le(n.min, n.max, e.origin) - e.originPoint, (e.scale >= wg && e.scale <= kg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Ng && e.translate <= Tg || isNaN(e.translate)) && (e.translate = 0);
}
function Nn(e, t, n, i) {
  ba(e.x, t.x, n.x, i ? i.originX : void 0), ba(e.y, t.y, n.y, i ? i.originY : void 0);
}
function va(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Re(t);
}
function Cg(e, t, n, i) {
  va(e.x, t.x, n.x, i?.x), va(e.y, t.y, n.y, i?.y);
}
function wa(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Re(t);
}
function Ai(e, t, n, i) {
  wa(e.x, t.x, n.x, i?.x), wa(e.y, t.y, n.y, i?.y);
}
function ka(e, t, n, i, r) {
  return e -= t, e = Ni(e, 1 / n, i), r !== void 0 && (e = Ni(e, 1 / r, i)), e;
}
function Ag(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (it.test(t) && (t = parseFloat(t), t = le(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = le(o.min, o.max, i);
  e === o && (a -= t), e.min = ka(e.min, t, n, a, r), e.max = ka(e.max, t, n, a, r);
}
function Na(e, t, [n, i, r], o, s) {
  Ag(e, t[n], t[i], t[r], t.scale, o, s);
}
const Mg = ["x", "scaleX", "originX"], Pg = ["y", "scaleY", "originY"];
function Ta(e, t, n, i) {
  Na(e.x, t, Mg, n ? n.x : void 0, i ? i.x : void 0), Na(e.y, t, Pg, n ? n.y : void 0, i ? i.y : void 0);
}
function Sa(e) {
  return e.translate === 0 && e.scale === 1;
}
function $u(e) {
  return Sa(e.x) && Sa(e.y);
}
function Ca(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Eg(e, t) {
  return Ca(e.x, t.x) && Ca(e.y, t.y);
}
function Aa(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Ou(e, t) {
  return Aa(e.x, t.x) && Aa(e.y, t.y);
}
function Ma(e) {
  return Re(e.x) / Re(e.y);
}
function Pa(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function et(e) {
  return [e("x"), e("y")];
}
function Dg(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: f, pathRotation: d, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), f && (i += `rotate(${f}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Rg = Ys.length, Ea = (e) => typeof e == "string" ? parseFloat(e) : e, Da = (e) => typeof e == "number" || _.test(e);
function Lg(e, t, n, i, r, o) {
  r ? (e.opacity = le(0, n.opacity ?? 1, Vg(i)), e.opacityExit = le(t.opacity ?? 1, 0, Fg(i))) : o && (e.opacity = le(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Rg; s++) {
    const a = Ys[s];
    let l = Ra(t, a), c = Ra(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Da(l) === Da(c) ? (e[a] = Math.max(le(Ea(l), Ea(c), i), 0), (it.test(c) || it.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = le(t.rotate || 0, n.rotate || 0, i));
}
function Ra(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Vg = /* @__PURE__ */ Bu(0, 0.5, wc), Fg = /* @__PURE__ */ Bu(0.5, 0.95, Ye);
function Bu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ on(e, t, i));
}
function ju(e, t, n) {
  const i = ve(e) ? e : pt(e);
  return i.start(Oi("", i, t, n)), i.animation;
}
function Dn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Ig = (e, t) => e.depth - t.depth;
class $g {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    As(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    $t(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Ig), this.isDirty = !1, this.children.forEach(t);
  }
}
function Og(e, t) {
  const n = Me.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (ht(i), e(o - t));
  };
  return se.setup(i, !0), () => ht(i);
}
function mi(e) {
  return ve(e) ? e.get() : e;
}
class Bg {
  constructor() {
    this.members = [];
  }
  add(t) {
    As(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && ($t(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if ($t(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const gi = {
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
}, cr = ["", "X", "Y", "Z"], jg = 1e3;
let zg = 0;
function ur(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function zu(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = au(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", se, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && zu(i);
}
function _u({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = zg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Wg), this.nodes.forEach(Xg), this.nodes.forEach(Qg), this.nodes.forEach(Hg);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new $g());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new bi()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = un(s) && !rg(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let f, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        se.read(() => {
          d = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, f && f(), f = Og(h, 250), gi.hasAnimatedSinceResize && (gi.hasAnimatedSinceResize = !1, this.nodes.forEach(Fa)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: f, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || n0, { onLayoutAnimationStart: x, onLayoutAnimationComplete: b } = c.getProps(), w = !this.targetLayout || !Ou(this.targetLayout, p), N = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || N || d && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...Gs(m, "layout"),
            onPlay: x,
            onComplete: b
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(f, N, k.path);
        } else
          d || Fa(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Zg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && zu(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
        d.shouldResetTransform = !0, (typeof d.latestValues.x == "string" || typeof d.latestValues.y == "string") && (d.isLayoutDirty = !0), d.updateScroll("snapshot"), d.options.layoutRoot && d.willUpdate(!1);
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(qg), this.nodes.forEach(La);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Va);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Kg), this.nodes.forEach(Yg), this.nodes.forEach(_g), this.nodes.forEach(Ug)) : this.nodes.forEach(Va), this.clearAllSnapshots();
      const a = Me.now();
      xe.delta = Xe(0, 1e3 / 60, a - xe.timestamp), xe.timestamp = a, xe.isProcessing = !0, er.update.process(xe), er.preRender.process(xe), er.render.process(xe), xe.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, io.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Gg), this.sharedNodes.forEach(Jg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, se.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      se.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Re(this.snapshot.measuredBox.x) && !Re(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ge()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !$u(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, f = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Pt(this.latestValues) || f) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), i0(l), {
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
        return ge();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(r0))) {
        const { scroll: c } = this.root;
        c && (tt(a.x, c.offset.x), tt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = ge();
      if (Ge(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: f, options: d } = c;
        c !== this.root && f && d.layoutScroll && (f.wasRoot && Ge(a, s), tt(a.x, f.offset.x), tt(a.y, f.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || ge();
      Ge(c, s);
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (tt(c.x, -d.scroll.offset.x), tt(c.y, -d.scroll.offset.y)), Pt(d.latestValues) && ui(c, d.latestValues, d.layout?.layoutBox);
      }
      return Pt(this.latestValues) && ui(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = ge();
      Ge(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Pt(c.latestValues))
          continue;
        let f;
        c.instance && (Jr(c.latestValues) && c.updateSnapshot(), f = ge(), Ge(f, c.measurePageBox())), Ta(a, c.latestValues, c.snapshot?.layoutBox, f);
      }
      return Pt(this.latestValues) && Ta(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== xe.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: f, layoutId: d } = this.options;
      if (!this.layout || !(f || d))
        return;
      this.resolvedRelativeTargetAt = xe.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ge(), this.targetWithTransforms = ge()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Cg(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ge(this.target, this.layout.layoutBox), yu(this.target, this.targetDelta)) : Ge(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Jr(this.parent.latestValues) || xu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ge(), this.relativeTargetOrigin = ge(), Ai(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Ge(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === xe.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: f } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || f))
        return;
      Ge(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      Vm(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ge());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (ya(this.prevProjectionDelta.x, this.projectionDelta.x), ya(this.prevProjectionDelta.y, this.projectionDelta.y)), Nn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !Pa(this.projectionDelta.x, this.prevProjectionDelta.x) || !Pa(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Zt(), this.projectionDelta = Zt(), this.projectionDeltaWithTransform = Zt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, f = c ? c.latestValues : {}, d = { ...this.latestValues }, h = Zt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = ge(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, b = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(b && !N && this.options.crossfade === !0 && !this.path.some(t0));
      this.animationProgress = 0;
      let T;
      const E = l?.interpolateProjection(s);
      this.mixTargetDelta = (D) => {
        const C = D / 1e3, S = E?.(C);
        S ? (h.x.translate = S.x, h.x.scale = le(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = S.y, h.y.scale = le(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Ia(h.x, s.x, C), Ia(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Ai(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), e0(this.relativeTarget, this.relativeTargetOrigin, p, C), T && Eg(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = ge()), Ge(T, this.relativeTarget)), b && (this.animationValues = d, Lg(d, f, this.latestValues, C, k, N)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (ht(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = se.update(() => {
        gi.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = pt(0)), this.motionValue.jump(0, !1), this.currentAnimation = ju(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), op(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(jg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: f } = s;
      if (!(!a || !f || !l)) {
        if (this !== s && this.layout && l && Uu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          f = this.target || ge();
          const d = Re(this.layout.layoutBox.x);
          f.x.min = s.target.x.min, f.x.max = f.x.min + d;
          const h = Re(this.layout.layoutBox.y);
          f.y.min = s.target.y.min, f.y.max = f.y.min + h;
        }
        Ge(a, f), ui(a, c), Nn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Bg()), this.sharedNodes.get(s).add(a);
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
      l.z && ur("z", s, c, this.animationValues);
      for (let f = 0; f < cr.length; f++)
        ur(`rotate${cr[f]}`, s, c, this.animationValues), ur(`skew${cr[f]}`, s, c, this.animationValues);
      s.render();
      for (const f in c)
        s.setStaticValue(f, c[f]), this.animationValues && (this.animationValues[f] = c[f]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = mi(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = mi(a?.pointerEvents) || ""), this.hasProjected && !Pt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const f = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Dg(this.projectionDeltaWithTransform, this.treeScale, f);
      l && (d = l(f, d)), s.transform = d;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? f.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : f.opacityExit : s.opacity = c === this ? f.opacity !== void 0 ? f.opacity : "" : f.opacityExit !== void 0 ? f.opacityExit : 0;
      for (const m in ts) {
        if (f[m] === void 0)
          continue;
        const { correct: x, applyTo: b, isCSSVariable: w } = ts[m], N = d === "none" ? f[m] : x(f[m], c);
        if (b) {
          const k = b.length;
          for (let T = 0; T < k; T++)
            s[b[T]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? mi(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(La), this.root.sharedNodes.clear();
    }
  };
}
function _g(e) {
  e.updateLayout();
}
function Ug(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      et((f) => {
        const d = o ? t.measuredBox[f] : t.layoutBox[f], h = Re(d);
        d.min = n[f].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const f = r === "x" ? "y" : "x";
      ns(o ? t.measuredBox[f] : t.layoutBox[f], n[f]);
    } else Uu(r, t.layoutBox, n) && et((f) => {
      const d = o ? t.measuredBox[f] : t.layoutBox[f], h = Re(n[f]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[f].max = e.relativeTarget[f].min + h);
    });
    const s = Zt();
    Nn(s, n, t.layoutBox);
    const a = Zt();
    o ? Nn(a, e.applyTransform(i, !0), t.measuredBox) : Nn(a, n, t.layoutBox);
    const l = !$u(s);
    let c = !1;
    if (!e.resumeFrom) {
      const f = e.getClosestProjectingParent();
      if (f && !f.resumeFrom) {
        const { snapshot: d, layout: h } = f;
        if (d && h) {
          const p = e.options.layoutAnchor || void 0, m = ge();
          Ai(m, t.layoutBox, d.layoutBox, p);
          const x = ge();
          Ai(x, n, h.layoutBox, p), Ou(m, x) || (c = !0), f.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = f);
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
function Wg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Hg(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Gg(e) {
  e.clearSnapshot();
}
function La(e) {
  e.clearMeasurements();
}
function qg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Va(e) {
  e.isLayoutDirty = !1;
}
function Kg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Yg(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Fa(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Xg(e) {
  e.resolveTargetDelta();
}
function Qg(e) {
  e.calcProjection();
}
function Zg(e) {
  e.resetSkewAndRotation();
}
function Jg(e) {
  e.removeLeadSnapshot();
}
function Ia(e, t, n) {
  e.translate = le(t.translate, 0, n), e.scale = le(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function $a(e, t, n, i) {
  e.min = le(t.min, n.min, i), e.max = le(t.max, n.max, i);
}
function e0(e, t, n, i) {
  $a(e.x, t.x, n.x, i), $a(e.y, t.y, n.y, i);
}
function t0(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const n0 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Oa = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Ba = Oa("applewebkit/") && !Oa("chrome/") ? Math.round : Ye;
function ja(e) {
  e.min = Ba(e.min), e.max = Ba(e.max);
}
function i0(e) {
  ja(e.x), ja(e.y);
}
function Uu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Sg(Ma(t), Ma(n), 0.2);
}
function r0(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const s0 = _u({
  attachResizeListener: (e, t) => Dn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), dr = {
  current: void 0
}, Wu = _u({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!dr.current) {
      const e = new s0({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), dr.current = e;
    }
    return dr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), zi = ln({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function za(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function o0(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = za(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : za(e[r], null);
        }
      };
  };
}
function a0(...e) {
  return Vi.useCallback(o0(...e), e);
}
class l0 extends Vi.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (nn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = nn(i) && i.offsetWidth || 0, o = nn(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function c0({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Ue(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ne(zi), f = o !== !1 ? e.props?.ref ?? e?.ref : void 0, d = a0(a, f);
  return gs(() => {
    const { width: h, height: p, top: m, left: x, right: b, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", T = n === "left" ? k ? `right: ${b}` : `left: ${x}` : k ? `left: ${x}` : `right: ${b}`, E = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const D = document.createElement("style");
    c && (D.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(D), D.sheet && D.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${T}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(D) && C.removeChild(D);
    };
  }, [t]), u(l0, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Vi.cloneElement(e, { ref: d }) });
}
const u0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const f = $n(d0), d = Ue(), h = V(n), p = V(i);
  Cn(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = be(() => (m = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (b) => {
      f.set(b, !0);
      for (const w of f.values())
        if (!w)
          return;
      i && i();
    },
    register: (b) => (f.set(b, !1), () => {
      f.delete(b), !h.current && !f.size && p.current?.();
    })
  }), [n, f, i]);
  return o && m && (x = { ...x }), be(() => {
    f.forEach((b, w) => f.set(w, !1));
  }, [n]), Vi.useEffect(() => {
    !n && !f.size && i && i();
  }, [n]), e = u(c0, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(On.Provider, { value: x, children: e });
};
function d0() {
  return /* @__PURE__ */ new Map();
}
function Hu(e = !0) {
  const t = Ne(On);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Ue();
  z(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ue(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function f0() {
  return h0(Ne(On));
}
function h0(e) {
  return e === null ? !0 : e.isPresent;
}
const Zn = (e) => e.key || "";
function _a(e) {
  const t = [];
  return wf.forEach(e, (n) => {
    kf(n) && t.push(n);
  }), t;
}
const Pe = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [f, d] = Hu(s), h = be(() => _a(e), [e]), p = s && !f ? [] : h.map(Zn), m = V(!0), x = V(h), b = $n(() => /* @__PURE__ */ new Map()), w = V(/* @__PURE__ */ new Set()), [N, k] = F(h), [T, E] = F(h);
  Cn(() => {
    s && !f && !T.length && d?.();
  }, [f, s, T.length, d]), Cn(() => {
    m.current = !1, x.current = h;
    for (let S = 0; S < T.length; S++) {
      const R = Zn(T[S]);
      p.includes(R) ? (b.delete(R), w.current.delete(R)) : b.get(R) !== !0 && b.set(R, !1);
    }
  }, [T, p.length, p.join("-")]);
  const D = [];
  if (h !== N) {
    let S = [...h], R = 0;
    for (const v of T) {
      const O = p.indexOf(Zn(v));
      O === -1 ? (S.splice(R++, 0, v), D.push(v)) : R = O + D.length + 1;
    }
    return o === "wait" && D.length && (S = D), E(_a(S)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ne(Cs);
  return u(X, { children: T.map((S) => {
    const R = Zn(S), v = s && !f ? !1 : h === T || p.includes(R), O = () => {
      if (w.current.has(R))
        return;
      if (b.has(R))
        w.current.add(R), b.set(R, !0);
      else
        return;
      let H = !0;
      b.forEach((B) => {
        B || (H = !1);
      }), H && (C?.(), E(x.current), s && d?.(), i && i());
    };
    return u(u0, { isPresent: v, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: v ? void 0 : O, anchorX: a, anchorY: l, children: S }, R);
  }) });
}, Gu = ln({ strict: !1 }), Ua = {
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
let Wa = !1;
function p0() {
  if (Wa)
    return;
  const e = {};
  for (const t in Ua)
    e[t] = {
      isEnabled: (n) => Ua[t].some((i) => !!n[i])
    };
  Cu(e), Wa = !0;
}
function qu() {
  return p0(), lg();
}
function m0(e) {
  const t = qu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Cu(t);
}
const _i = /* @__PURE__ */ ln({});
function g0(e, t) {
  if (ji(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || En(n) ? n : void 0,
      animate: En(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function x0(e) {
  const { initial: t, animate: n } = g0(e, Ne(_i));
  return be(() => ({ initial: t, animate: n }), [Ha(t), Ha(n)]);
}
function Ha(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const lo = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Ku(e, t, n) {
  for (const i in t)
    !ve(t[i]) && !Pu(i, n) && (e[i] = t[i]);
}
function y0({ transformTemplate: e }, t) {
  return be(() => {
    const n = lo();
    return eo(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function b0(e, t) {
  const n = e.style || {}, i = {};
  return Ku(i, n, e), Object.assign(i, y0(e, t)), i;
}
function v0(e, t) {
  const n = {}, i = b0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Yu = () => ({
  ...lo(),
  attrs: {}
});
function w0(e, t, n, i) {
  const r = be(() => {
    const o = Yu();
    return pu(o, t, Du(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Ku(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const k0 = /* @__PURE__ */ new Set([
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
function Mi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || k0.has(e);
}
function N0(e, t) {
  return e.startsWith("on") ? !Mi(e) : t?.(e) ?? !Mi(e);
}
function T0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ve(e[o]) || (N0(o, i) || n === !0 && Mi(o) || !t && !Mi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const S0 = [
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
function co(e) {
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
      !!(S0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function C0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? co(e) ? w0 : v0)(t, i, r, e), f = T0(t, typeof e == "string", o, a), d = e !== xs ? { ...f, ...c, ref: n } : {}, { children: h } = t, p = be(() => ve(h) ? h.get() : h, [h]);
  return Nf(e, {
    ...d,
    children: p
  });
}
function A0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: M0(n, i, r, e),
    renderState: t()
  };
}
function M0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = mi(o[h]);
  let { initial: s, animate: a } = e;
  const l = ji(e), c = Tu(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let f = n ? n.initial === !1 : !1;
  f = f || s === !1;
  const d = f ? a : s;
  if (d && typeof d != "boolean" && !Bi(d)) {
    const h = Array.isArray(d) ? d : [d];
    for (let p = 0; p < h.length; p++) {
      const m = qs(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: b, ...w } = m;
        for (const N in w) {
          let k = w[N];
          if (Array.isArray(k)) {
            const T = f ? k.length - 1 : 0;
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
const Xu = (e) => (t, n) => {
  const i = Ne(_i), r = Ne(On), o = () => A0(e, t, i, r);
  return n ? o() : $n(o);
}, P0 = /* @__PURE__ */ Xu({
  scrapeMotionValuesFromProps: ao,
  createRenderState: lo
}), E0 = /* @__PURE__ */ Xu({
  scrapeMotionValuesFromProps: Ru,
  createRenderState: Yu
}), D0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function R0(e, t, n) {
  const i = V(n);
  gs(() => {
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
const Qu = ln({});
function Gt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function L0(e, t, n, i, r, o) {
  const { visualElement: s } = Ne(_i), a = Ne(Gu), l = Ne(On), c = Ne(zi), f = c.reducedMotion, d = c.skipAnimations, h = V(null), p = V(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: f,
    skipAnimations: d,
    isSVG: o
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, x = Ne(Qu);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && V0(h.current, n, r, x);
  const b = V(!1);
  gs(() => {
    m && b.current && m.update(n, l);
  });
  const w = n[ou], N = V(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return Cn(() => {
    p.current = !0, m && (b.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), z(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function V0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: f, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Zu(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Gt(a),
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
    crossfade: d,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: f
  });
}
function Zu(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Zu(e.parent);
}
function fr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && m0(i);
  const o = n ? n === "svg" : co(e), s = o ? E0 : P0;
  function a(c, f) {
    let d;
    const h = {
      ...Ne(zi),
      ...c,
      layoutId: F0(c)
    }, { isStatic: p, isValidProp: m } = h, x = x0(c), b = s(c, p);
    if (!p && typeof window < "u") {
      I0(h, i);
      const w = $0(h);
      d = w.MeasureLayout, x.visualElement = L0(e, b, h, r, w.ProjectionNode, o);
    }
    return g(_i.Provider, { value: x, children: [d && x.visualElement ? u(d, { visualElement: x.visualElement, ...h }) : null, C0(e, c, R0(b, x.visualElement, f), b, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = ys(a);
  return l[D0] = e, l;
}
function F0({ layoutId: e }) {
  const t = Ne(Cs).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function I0(e, t) {
  const n = Ne(Gu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Bt(!1, i, "lazy-strict-mode") : _e(!1, i, "lazy-strict-mode");
  }
}
function $0(e) {
  const t = qu(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function O0(e, t) {
  if (typeof Proxy > "u")
    return fr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => fr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Ii(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, fr(s, void 0, e, t)), n.get(s))
  });
}
const B0 = (e, t) => t.isSVG ?? co(e) ? new pg(t) : new fg(t, {
  allowProjection: e !== xs
});
class j0 extends Nt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = bg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Bi(t) && (this.unmountControls = t.subscribe(this.node));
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
let z0 = 0;
class _0 extends Nt {
  constructor() {
    super(...arguments), this.id = z0++, this.isExitComplete = !1;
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
          const a = Ft(this.node, o, s);
          if (a) {
            const { transition: l, transitionEnd: c, ...f } = a;
            for (const d in f)
              this.node.getValue(d)?.jump(f[d]);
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
const U0 = {
  animation: {
    Feature: j0
  },
  exit: {
    Feature: _0
  }
};
function Un(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const W0 = (e) => (t) => ro(t) && e(t, Un(t));
function Tn(e, t, n, i) {
  return Dn(e, t, W0(n), i);
}
const Ju = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Ga = (e, t) => Math.abs(e - t);
function H0(e, t) {
  const n = Ga(e.x, t.x), i = Ga(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const qa = /* @__PURE__ */ new Set(["auto", "scroll"]);
class ed {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Jn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = hr(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, b = H0(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !b)
        return;
      const { point: w } = m, { timestamp: N } = xe;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: T } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Jn(x, this.transformPagePoint), se.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: b, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = hr(m.type === "pointercancel" ? this.lastMoveEventInfo : Jn(x, this.transformPagePoint), this.history);
      this.startEvent && b && b(m, k), w && w(m, k);
    }, !ro(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = Un(t), c = Jn(l, this.transformPagePoint), { point: f } = c, { timestamp: d } = xe;
    this.history = [{ ...f, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, hr(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Bn(Tn(this.contextWindow, "pointermove", this.handlePointerMove, p), Tn(this.contextWindow, "pointerup", this.handlePointerUp, p), Tn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (qa.has(i.overflowX) || qa.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), se.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), ht(this.updatePoint);
  }
}
function Jn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Ka(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function hr({ point: e }, t) {
  return {
    point: e,
    delta: Ka(e, td(t)),
    offset: Ka(e, G0(t)),
    velocity: q0(t, 0.1)
  };
}
function G0(e) {
  return e[0];
}
function td(e) {
  return e[e.length - 1];
}
function q0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = td(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Fe(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Fe(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ je(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function K0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? le(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? le(n, e, i.max) : Math.min(e, n)), e;
}
function Ya(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Y0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Ya(e.x, n, r),
    y: Ya(e.y, t, i)
  };
}
function Xa(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function X0(e, t) {
  return {
    x: Xa(e.x, t.x),
    y: Xa(e.y, t.y)
  };
}
function Q0(e, t) {
  let n = 0.5;
  const i = Re(e), r = Re(t);
  return r > i ? n = /* @__PURE__ */ on(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ on(e.min, e.max - r, t.min)), Xe(0, 1, n);
}
function Z0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const is = 0.35;
function J0(e = is) {
  return e === !1 ? e = 0 : e === !0 && (e = is), {
    x: Qa(e, "left", "right"),
    y: Qa(e, "top", "bottom")
  };
}
function Qa(e, t, n) {
  return {
    min: Za(e, t),
    max: Za(e, n)
  };
}
function Za(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const ex = /* @__PURE__ */ new WeakMap();
class tx {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ge(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (d) => {
      n && this.snapToCursor(Un(d).point), this.stopAnimation();
    }, s = (d, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = zm(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), et((w) => {
        let N = this.getAxisMotionValue(w).get() || 0;
        if (it.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const T = k.layout.layoutBox[w];
            T && (N = Re(T) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[w] = N;
      }), x && se.update(() => x(d, h), !1, !0), Qr(this.visualElement, "transform");
      const { animationState: b } = this.visualElement;
      b && b.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: b } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = ix(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), b && se.update(() => b(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: f } = this.getProps();
    this.panSession = new ed(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: f,
      distanceThreshold: i,
      contextWindow: Ju(this.visualElement),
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
    a && se.postRender(() => a(i, r));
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
    if (!i || !ei(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = K0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Gt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Y0(i.layoutBox, t) : this.constraints = !1, this.elastic = J0(n), r !== this.constraints && !Gt(t) && i && this.constraints && !this.hasMutatedConstraints && et((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Z0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Gt(t))
      return !1;
    const i = t.current;
    _e(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Fm(i, r.root, this.visualElement.getTransformPagePoint());
    let s = X0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Rm(s));
      this.hasMutatedConstraints = !!a, a && (s = gu(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = et((f) => {
      if (!ei(f, n, this.currentDirection))
        return;
      let d = l && l[f] || {};
      (s === !0 || s === f) && (d = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[f] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...d
      };
      return this.startAxisValueAnimation(f, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Qr(this.visualElement, t), i.start(Oi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    et((t) => this.getAxisMotionValue(t).stop());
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
    et((n) => {
      const { drag: i } = this.getProps();
      if (!ei(n, i, this.currentDirection))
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
    if (!Gt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    et((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = Q0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), et((s) => {
      if (!ei(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(le(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    ex.set(this.visualElement, this);
    const t = this.visualElement.current, n = Tn(t, "pointerdown", (c) => {
      const { drag: f, dragListener: d = !0 } = this.getProps(), h = c.target, p = h !== t && qm(h);
      f && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Gt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = nx(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), se.read(r);
    const a = Dn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: f }) => {
      this.isDragging && f && (et((d) => {
        const h = this.getAxisMotionValue(d);
        h && (this.originPoint[d] += c[d].translate, h.set(h.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = is, dragMomentum: a = !0 } = t;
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
function Ja(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function nx(e, t, n) {
  const i = fa(e, Ja(n)), r = fa(t, Ja(n));
  return () => {
    i(), r();
  };
}
function ei(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function ix(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class rx extends Nt {
  constructor(t) {
    super(t), this.removeGroupControls = Ye, this.removeListeners = Ye, this.controls = new tx(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Ye;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const pr = (e) => (t, n) => {
  e && se.update(() => e(t, n), !1, !0);
};
class sx extends Nt {
  constructor() {
    super(...arguments), this.removePointerDownListener = Ye;
  }
  onPointerDown(t) {
    this.session = new ed(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Ju(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: pr(t),
      onStart: pr(n),
      onMove: pr(i),
      onEnd: (o, s) => {
        delete this.session, r && se.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Tn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let mr = !1;
class ox extends Tf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), mr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), gi.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), mr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || se.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), io.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    mr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function nd(e) {
  const [t, n] = Hu(), i = Ne(Cs);
  return u(ox, { ...e, layoutGroup: i, switchLayoutGroup: Ne(Qu), isPresent: t, safeToRemove: n });
}
const ax = {
  pan: {
    Feature: sx
  },
  drag: {
    Feature: rx,
    ProjectionNode: Wu,
    MeasureLayout: nd
  }
};
function el(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && se.postRender(() => o(t, Un(t)));
}
class lx extends Nt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Um(t, (n, i) => (el(this.node, i, "Start"), (r) => el(this.node, r, "End"))));
  }
  unmount() {
  }
}
class cx extends Nt {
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
    this.unmount = Bn(Dn(this.node.current, "focus", () => this.onFocus()), Dn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function tl(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && se.postRender(() => o(t, Un(t)));
}
class ux extends Nt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Ym(t, (r, o) => (tl(this.node, o, "Start"), (s, { success: a }) => tl(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const rs = /* @__PURE__ */ new WeakMap(), gr = /* @__PURE__ */ new WeakMap(), dx = (e) => {
  const t = rs.get(e.target);
  t && t(e);
}, fx = (e) => {
  e.forEach(dx);
};
function hx({ root: e, ...t }) {
  const n = e || document;
  gr.has(n) || gr.set(n, {});
  const i = gr.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(fx, { root: e, ...t })), i[r];
}
function px(e, t, n) {
  const i = hx(t);
  return rs.set(e, n), i.observe(e), () => {
    rs.delete(e), i.unobserve(e);
  };
}
const mx = {
  some: 0,
  all: 1
};
class gx extends Nt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : mx[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: f, onViewportLeave: d } = this.node.getProps(), h = c ? f : d;
      h && h(l);
    };
    this.stopObserver = px(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(xx(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function xx({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const yx = {
  inView: {
    Feature: gx
  },
  tap: {
    Feature: ux
  },
  focus: {
    Feature: cx
  },
  hover: {
    Feature: lx
  }
}, bx = {
  layout: {
    ProjectionNode: Wu,
    MeasureLayout: nd
  }
}, vx = {
  ...U0,
  ...yx,
  ...ax,
  ...bx
}, wx = /* @__PURE__ */ O0(vx, B0);
function id(e) {
  const t = $n(() => pt(e)), { isStatic: n } = Ne(zi);
  if (n) {
    const [, i] = F(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function rd(e, t) {
  const n = id(t()), i = () => n.set(t());
  return i(), Cn(() => {
    const r = () => se.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), ht(i);
    };
  }), n;
}
function kx(e) {
  wn.current = [], e();
  const t = rd(wn.current, e);
  return wn.current = void 0, t;
}
function Nx(e, t, n, i) {
  if (typeof e == "function")
    return kx(e);
  const o = typeof t == "function" ? t : sg(t, n, i), s = Array.isArray(e) ? nl(e, o) : nl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function nl(e, t) {
  const n = $n(() => []);
  return rd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function he() {
  !oo.current && Su();
  const [e] = F(Si.current);
  return process.env.NODE_ENV !== "production" && Ii(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function uo(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function sd(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && uo(t) ? Qs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Tx(e, t, n) {
  return e * (t + 1) + n * t;
}
function il(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Sx(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && ($t(e, r), i--);
  }
}
function Cx(e, t, n, i, r, o) {
  Sx(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: le(r, o, i[s]),
      easing: /* @__PURE__ */ Sc(n, s)
    });
}
function Ax(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Mx(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Px = "easeInOut", xr = 20;
function Ex(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let f = 0, d = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, il(d, m.at, f, c));
      continue;
    }
    let [x, b, w = {}] = m;
    w.at !== void 0 && (d = il(d, w.at, f, c));
    let N = 0;
    const k = (T, E, D, C = 0, S = 0) => {
      const R = Dx(T), { delay: v = 0, times: O = Uc(R), type: H = t.type || "keyframes", repeat: B, repeatType: Q, repeatDelay: j = 0, ...ae } = E;
      let { ease: J = t.ease || "easeOut", duration: q } = E;
      const $ = typeof v == "function" ? v(C, S) : v, K = R.length, te = Hs(H) ? H : r?.[H || "keyframes"];
      if (K <= 2 && te) {
        let ce = 100;
        if (K === 2 && Vx(R)) {
          const L = R[1] - R[0];
          ce = Math.abs(L);
        }
        const y = {
          ...t,
          ...ae
        };
        q !== void 0 && (y.duration = /* @__PURE__ */ Fe(q));
        const A = Oc(y, ce, te);
        J = A.ease, q = A.duration;
      }
      q ?? (q = o);
      const pe = d + $;
      O.length === 1 && O[0] === 0 && (O[1] = 1);
      const $e = O.length - R.length;
      if ($e > 0 && _c(O, $e), R.length === 1 && R.unshift(null), B && Bt(B < xr, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${xr} or apply repeat at the sequence level instead.`), B && B < xr) {
        const ce = q > 0 ? j / q : 0;
        q = Tx(q, B, j);
        const y = [...R], A = [...O];
        J = Array.isArray(J) ? [...J] : [J];
        const L = [...J], U = Q === "reverse" || Q === "mirror";
        let M = y, W = L;
        U && (M = [...y].reverse(), Q === "reverse" && (W = [...L].reverse().map((P) => typeof P == "function" ? /* @__PURE__ */ Ds(P) : P)));
        for (let P = 0; P < B; P++) {
          const re = U && P % 2 === 0, oe = re ? M : y, we = re ? W : L, Qe = (P + 1) * (1 + ce);
          ce > 0 && (R.push(R[R.length - 1]), O.push(Qe), J.push("linear")), R.push(...oe);
          for (let Oe = 0; Oe < oe.length; Oe++)
            O.push(A[Oe] + Qe), J.push(Oe === 0 ? "linear" : /* @__PURE__ */ Sc(we, Oe - 1));
        }
        Ax(O, B, ce);
      }
      const me = pe + q;
      Cx(D, R, J, O, pe, me), N = Math.max($ + q, N), h = Math.max(me, h);
    };
    if (ve(x)) {
      const T = rl(x, a);
      k(b, w, sl("default", T));
    } else {
      const T = sd(x, b, i, l), E = T.length;
      for (let D = 0; D < E; D++) {
        b = b, w = w;
        const C = T[D], S = rl(C, a);
        for (const R in b)
          k(b[R], Rx(w, R), sl(R, S), D, E);
      }
    }
    f = d, d += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const b = p[x];
      b.sort(Mx);
      const w = [], N = [], k = [];
      for (let C = 0; C < b.length; C++) {
        const { at: S, value: R, easing: v } = b[C];
        w.push(R), N.push(/* @__PURE__ */ on(0, h, S)), k.push(v || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(Px)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const T = s.get(m);
      T.keyframes[x] = w;
      const { type: E, ...D } = t;
      T.transition[x] = {
        ...D,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function rl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function sl(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Dx(e) {
  return Array.isArray(e) ? e : [e];
}
function Rx(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Lx = (e) => typeof e == "number", Vx = (e) => e.every(Lx);
function Fx(e, t) {
  return ve(e) || typeof e == "number" || typeof e == "string" && !uo(t);
}
function od(e, t, n, i) {
  const r = [];
  if (Fx(e, t))
    r.push(ju(e, uo(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = sd(e, t, i), s = o.length;
    _e(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Bm(l, t, c, Nu.get(l))) : r.push(...fu(hm(l) ?? jm, l, t, c));
    }
  }
  return r;
}
function Ix(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = pt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return Ex(r, t, n, { spring: Pn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...od(l, s, a));
  }), i;
}
function $x(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Ox(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const f = {};
    if (n !== void 0 && (f.reduceMotion = n), i !== void 0 && (f.skipAnimations = i), $x(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = Ix(o, { ...f, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = od(o, s, { ...f, ...p }, t);
    }
    const d = new Bp(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      $t(t.animations, d);
    })), d;
  }
  return r;
}
const yr = Object.assign(Ox(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: fm,
  removeEffect: uu
}), Y = wx;
function Rn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function W2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function ad(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Wn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : ad(t);
}
function ld(e, t = Date.now()) {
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
function Bx(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function H2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ee(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const jx = typeof window > "u" ? z : Ke, zx = de.out;
function fo(e) {
  const t = V(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), jx(() => {
    const f = t.current;
    if (!f) return;
    const d = () => {
      const p = f.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (d(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(d);
    return h.observe(f), () => h.disconnect();
  }, []);
  const c = he();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Z.settle, ease: zx },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const _x = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Pi(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Ux({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Wn(r) });
}
function cd({ open: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u(
    Y.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: de.out },
      children: /* @__PURE__ */ u(G, { name: "chevron-down" })
    }
  );
}
function ud({ open: e, id: t, className: n, children: i }) {
  const r = fo(e);
  return /* @__PURE__ */ u(Y.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Wx(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Pi(e, Date.now()))} seconds`;
  const n = Pi(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function dd({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ue(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((f) => !f) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: I(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(G, { name: _x[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(Ux, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Wn(Pi(e, Date.now())) }),
          c ? /* @__PURE__ */ u(cd, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: Wx(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(ud, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Hx(e) {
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
function Gx({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = Ue();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Pi(a, Date.now()), 0);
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
            Wn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(cd, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(ud, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(dd, { step: s }, s.id)) })
  ] });
}
function qx({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: Hx(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Gx, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(dd, { step: n.step }, n.step.id)
  ) });
}
function Kx({ findings: e, passed: t }) {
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
      /* @__PURE__ */ u("span", { className: I("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(G, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function Yx({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: Wn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function G2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? Rn(e.revision) : null,
    n ? /* @__PURE__ */ u(Yx, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? ad(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ u(qx, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(Kx, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function ol(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Ln = Wi(/[A-Za-z]/), ho = Wi(/[\dA-Za-z]/);
function Xx(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Jt(e) {
  return e !== null && e < -2;
}
function Ie(e) {
  return e !== null && (e < 0 || e === 32);
}
function ut(e) {
  return e === -2 || e === -1 || e === 32;
}
const Ui = Wi(new RegExp("\\p{P}|\\p{S}", "u")), Ot = Wi(/\s/);
function Wi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Qx(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Hi = (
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
      return t1;
    if (typeof e == "function")
      return Gi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Zx(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Jx(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return e1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Zx(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Hi(e[n]);
  return Gi(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function Jx(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Gi(n);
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
function e1(e) {
  return Gi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Gi(e) {
  return t;
  function t(n, i, r) {
    return !!(n1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function t1() {
  return !0;
}
function n1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const fd = [], i1 = !0, Sn = !1, ss = "skip";
function hd(e, t, n, i) {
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
  const c = Hi(o), f = r ? 1 : -1;
  d(e, void 0, [])();
  function d(h, p, m) {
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
      Object.defineProperty(b, "name", {
        value: "node (" + (h.type + (w ? "<" + w + ">" : "")) + ")"
      });
    }
    return b;
    function b() {
      const w = !o || c(h, p, m[m.length - 1] || void 0);
      let N = fd;
      if (a && w && (N = al(a(h, m, p)), N[0] === Sn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== ss) {
          let T = (r ? -1 : k.children.length) + f;
          const E = [...m, k];
          for (; T > -1 && T < k.children.length; ) {
            const D = k.children[T], C = d(D, T, E)();
            if (C[0] === Sn)
              return C;
            T = typeof C[1] == "number" ? C[1] : T + f;
          }
        }
      }
      if (l && w) {
        const k = al(l(h, m, p));
        if (k[0] === ss)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Sn || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function al(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [i1, e] : e == null ? fd : [e];
}
function r1(e, t, n) {
  const r = Hi((n || {}).ignore || []), o = s1(t);
  let s = -1;
  for (; ++s < o.length; )
    hd(e, a);
  function a(c, f, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, f, d);
    if (r(c, d, f[f.length - 1])) return ss;
  }
  function l(c, f, d) {
    const h = f[f.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, b = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const T = N.index, E = {
        index: N.index,
        input: N.input,
        stack: [...f, c]
      };
      let D = m(...N, E);
      if (typeof D == "string" && (D = D.length > 0 ? { type: "text", value: D } : void 0), D === !1)
        p.lastIndex = T + 1;
      else {
        if (x !== T && k({ type: "text", value: c.value.slice(x, T) }), Array.isArray(D))
          for (const C of D) k(C);
        else D && k(D);
        x = T + N[0].length, b = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return b ? (x < c.value.length && k({ type: "text", value: c.value.slice(x) }), h.children.splice(d, 1, ...w)) : w = [c], d + w.length;
    function k(T) {
      const E = w[w.length - 1];
      E && E.type === "text" && T.type === "text" ? E.value += T.value : w.push(T);
    }
  }
}
function s1(e) {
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
    t.push([o1(r[0]), a1(r[1])]);
  }
  return t;
}
function o1(e) {
  return typeof e == "string" ? new RegExp(Qx(e), "g") : e;
}
function a1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const br = "phrasing", vr = ["autolink", "link", "image", "label"];
function l1() {
  return {
    transforms: [m1],
    enter: {
      literalAutolink: u1,
      literalAutolinkEmail: wr,
      literalAutolinkHttp: wr,
      literalAutolinkWww: wr
    },
    exit: {
      literalAutolink: p1,
      literalAutolinkEmail: h1,
      literalAutolinkHttp: d1,
      literalAutolinkWww: f1
    }
  };
}
function c1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: br,
        notInConstruct: vr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: br,
        notInConstruct: vr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: br,
        notInConstruct: vr
      }
    ]
  };
}
function u1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function wr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function d1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function f1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function h1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function p1(e) {
  this.exit(e);
}
function m1(e) {
  r1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, g1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, x1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function g1(e, t, n, i, r) {
  let o = "";
  if (!pd(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !y1(n)))
    return !1;
  const s = b1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function x1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !pd(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function y1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function b1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = ol(e, "(");
  let o = ol(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function pd(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Ot(n) || Ui(n)) && (!t || n !== 47);
}
function Hn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
md.peek = M1;
function v1() {
  this.buffer();
}
function w1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function k1() {
  this.buffer();
}
function N1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function T1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Hn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function S1(e) {
  this.exit(e);
}
function C1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Hn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function A1(e) {
  this.exit(e);
}
function M1() {
  return "[";
}
function md(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function P1() {
  return {
    enter: {
      gfmFootnoteCallString: v1,
      gfmFootnoteCall: w1,
      gfmFootnoteDefinitionLabelString: k1,
      gfmFootnoteDefinition: N1
    },
    exit: {
      gfmFootnoteCallString: T1,
      gfmFootnoteCall: S1,
      gfmFootnoteDefinitionLabelString: C1,
      gfmFootnoteDefinition: A1
    }
  };
}
function E1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: md },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), f = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), f(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? gd : D1
      )
    )), c(), l;
  }
}
function D1(e, t, n) {
  return t === 0 ? e : gd(e, t, n);
}
function gd(e, t, n) {
  return (n ? "" : "    ") + e;
}
const R1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
po.attention = $1;
po.peek = O1;
function L1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: F1 },
    exit: { strikethrough: I1 }
  };
}
function V1() {
  return {
    handlers: { delete: po },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: R1
      }
    ]
  };
}
function F1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function I1(e) {
  this.exit(e);
}
function po(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function $1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function O1() {
  return "~";
}
function B1(e) {
  return e.length;
}
function j1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || B1, o = [], s = [], a = [], l = [];
  let c = 0, f = -1;
  for (; ++f < e.length; ) {
    const x = [], b = [];
    let w = -1;
    for (e[f].length > c && (c = e[f].length); ++w < e[f].length; ) {
      const N = z1(e[f][w]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        b[w] = k, (l[w] === void 0 || k > l[w]) && (l[w] = k);
      }
      x.push(N);
    }
    s[f] = x, a[f] = b;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      o[d] = ll(i[d]);
  else {
    const x = ll(i);
    for (; ++d < c; )
      o[d] = x;
  }
  d = -1;
  const h = [], p = [];
  for (; ++d < c; ) {
    const x = o[d];
    let b = "", w = "";
    x === 99 ? (b = ":", w = ":") : x === 108 ? b = ":" : x === 114 && (w = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - b.length - w.length
    );
    const k = b + "-".repeat(N) + w;
    n.alignDelimiters !== !1 && (N = b.length + N + w.length, N > l[d] && (l[d] = N), p[d] = N), h[d] = k;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), f = -1;
  const m = [];
  for (; ++f < s.length; ) {
    const x = s[f], b = a[f], w = n.fillRows === !1 ? Math.max(1, s[f === 1 ? 0 : f].length) : c;
    d = -1;
    const N = [];
    for (; ++d < w; ) {
      const k = x[d] || "";
      let T = "", E = "";
      if (n.alignDelimiters !== !1) {
        const D = l[d] - (b[d] || 0), C = o[d];
        if (C === 114)
          T = " ".repeat(D);
        else if (C === 99) {
          const S = D / 2;
          D % 2 ? (T = " ".repeat(S + 0.5), E = " ".repeat(S - 0.5)) : (T = " ".repeat(S), E = T);
        } else
          E = " ".repeat(D);
      }
      n.delimiterStart !== !1 && !d && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || d) && N.push(" "), n.alignDelimiters !== !1 && N.push(T), N.push(k), n.alignDelimiters !== !1 && N.push(E), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || d !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function z1(e) {
  return e == null ? "" : String(e);
}
function ll(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function _1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    U1
  );
  return r(), s;
}
function U1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function W1(e, t) {
  return cl(e, t.inConstruct, !0) && !cl(e, t.notInConstruct, !1);
}
function cl(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ul(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && W1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function H1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function G1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function q1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function K1(e, t, n, i) {
  const r = q1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (G1(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(o, Y1);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(H1(o, r) + 1, 3)), c = n.enter("codeFenced");
  let f = a.move(l);
  if (e.lang) {
    const d = n.enter(`codeFencedLang${s}`);
    f += a.move(
      n.safe(e.lang, {
        before: f,
        after: " ",
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  if (e.lang && e.meta) {
    const d = n.enter(`codeFencedMeta${s}`);
    f += a.move(" "), f += a.move(
      n.safe(e.meta, {
        before: f,
        after: `
`,
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  return f += a.move(`
`), o && (f += a.move(o + `
`)), f += a.move(l), c(), f;
}
function Y1(e, t, n) {
  return (n ? "" : "    ") + e;
}
function mo(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function X1(e, t, n, i) {
  const r = mo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function Q1(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Vn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Ei(e) {
  if (e === null || Ie(e) || Ot(e))
    return 1;
  if (Ui(e))
    return 2;
}
function Di(e, t, n) {
  const i = Ei(e), r = Ei(t);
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
xd.peek = Z1;
function xd(e, t, n, i) {
  const r = Q1(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = Di(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = Vn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Di(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Vn(d));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + p;
}
function Z1(e, t, n) {
  return n.options.emphasis || "*";
}
function yd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), hd(e, o, a, r);
  function a(l, c) {
    const f = c[c.length - 1], d = f ? f.children.indexOf(l) : void 0;
    return s(l, d, f);
  }
}
const J1 = {};
function go(e, t) {
  const n = J1, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return bd(e, i, r);
}
function bd(e, t, n) {
  if (ey(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return dl(e.children, t, n);
  }
  return Array.isArray(e) ? dl(e, t, n) : "";
}
function dl(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = bd(e[r], t, n);
  return i.join("");
}
function ey(e) {
  return !!(e && typeof e == "object");
}
function ty(e, t) {
  let n = !1;
  return yd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Sn;
  }), !!((!e.depth || e.depth < 3) && go(e) && (t.options.setext || n));
}
function ny(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (ty(e, n)) {
    const f = n.enter("headingSetext"), d = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...o.current(),
      before: `
`,
      after: `
`
    });
    return d(), f(), h + `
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
  return /^[\t ]/.test(c) && (c = Vn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
vd.peek = iy;
function vd(e) {
  return e.value || "";
}
function iy() {
  return "<";
}
wd.peek = ry;
function wd(e, t, n, i) {
  const r = mo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function ry() {
  return "!";
}
kd.peek = sy;
function kd(e, t, n, i) {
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
  const f = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = f, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function sy() {
  return "!";
}
Nd.peek = oy;
function Nd(e, t, n) {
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
function oy() {
  return "`";
}
function Td(e, t) {
  const n = go(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Sd.peek = ay;
function Sd(e, t, n, i) {
  const r = mo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Td(e, n)) {
    const f = n.stack;
    n.stack = [], a = n.enter("autolink");
    let d = s.move("<");
    return d += s.move(
      n.containerPhrasing(e, {
        before: d,
        after: ">",
        ...s.current()
      })
    ), d += s.move(">"), a(), n.stack = f, d;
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
function ay(e, t, n) {
  return Td(e, n) ? "<" : "[";
}
Cd.peek = ly;
function Cd(e, t, n, i) {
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
  const f = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = f, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function ly() {
  return "[";
}
function xo(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function cy(e) {
  const t = xo(e), n = e.options.bulletOther;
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
function uy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Ad(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function dy(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? uy(n) : xo(n);
  const a = e.ordered ? s === "." ? ")" : "." : cy(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const f = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      f && (!f.children || !f.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Ad(n) === s && f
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
  l && (s = a), n.bulletCurrent = s;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), c;
}
function fy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function hy(e, t, n, i) {
  const r = fy(n);
  let o = n.bulletCurrent || xo(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    f
  );
  return l(), c;
  function f(d, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + d : (p ? o : o + " ".repeat(s - o.length)) + d;
  }
}
function py(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const my = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Hi([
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
function gy(e, t, n, i) {
  return (e.children.some(function(s) {
    return my(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function xy(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Md.peek = yy;
function Md(e, t, n, i) {
  const r = xy(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = Di(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = Vn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Di(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Vn(d));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + p;
}
function yy(e, t, n) {
  return n.options.strong || "*";
}
function by(e, t, n, i) {
  return n.safe(e.value, i);
}
function vy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function wy(e, t, n) {
  const i = (Ad(n) + (n.options.ruleSpaces ? " " : "")).repeat(vy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const os = {
  blockquote: _1,
  break: ul,
  code: K1,
  definition: X1,
  emphasis: xd,
  hardBreak: ul,
  heading: ny,
  html: vd,
  image: wd,
  imageReference: kd,
  inlineCode: Nd,
  link: Sd,
  linkReference: Cd,
  list: dy,
  listItem: hy,
  paragraph: py,
  root: gy,
  strong: Md,
  text: by,
  thematicBreak: wy
};
function ky() {
  return {
    enter: {
      table: Ny,
      tableData: fl,
      tableHeader: fl,
      tableRow: Sy
    },
    exit: {
      codeText: Cy,
      table: Ty,
      tableData: kr,
      tableHeader: kr,
      tableRow: kr
    }
  };
}
function Ny(e) {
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
function Ty(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Sy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function kr(e) {
  this.exit(e);
}
function fl(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Cy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ay));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ay(e, t) {
  return t === "|" ? t : e;
}
function My(e) {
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
    join: [Py],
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
  function s(p, m, x, b) {
    const w = f(p, x, b), N = w[0];
    if (N) {
      let k = p.align ? p.align.length : 0, T = -1;
      if (!k)
        for (; ++T < w.length; )
          w[T].length > k && (k = w[T].length);
      for (; N.length < k; ) N.push("");
    }
    return c(w, p.align);
  }
  function a(p, m, x, b) {
    const w = d(p, x, b), N = c([w]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, x, b) {
    const w = x.enter("tableCell"), N = x.enter("phrasing"), k = x.containerPhrasing(p, {
      ...b,
      before: o,
      after: o
    });
    return N(), w(), k;
  }
  function c(p, m) {
    return j1(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function f(p, m, x) {
    const { children: b } = p;
    let w = -1;
    const N = [], k = m.enter("table");
    for (; ++w < b.length; )
      N[w] = d(b[w], m, x);
    return k(), N;
  }
  function d(p, m, x) {
    const { children: b } = p;
    let w = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++w < b.length; )
      N[w] = l(b[w], p, m, x);
    return k(), N;
  }
  function h(p, m, x) {
    const b = os.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return b;
    const w = [];
    let N = 0, k = b.indexOf("|");
    for (; k !== -1; ) {
      let T = k;
      for (; T > N && b.charCodeAt(T - 1) === 92; )
        T--;
      w.push(b.slice(N, k)), (k - T) % 2 === 0 && w.push("\\"), N = k, k = b.indexOf("|", k + 1);
    }
    return w.push(b.slice(N)), w.join("");
  }
}
function Py(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ey(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ey(e, t) {
  let n = !1;
  return yd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Sn;
  }), !!((!e.depth || e.depth < 3) && go(e) && (t.options.setext || n));
}
function Dy() {
  return {
    exit: {
      taskListCheckValueChecked: hl,
      taskListCheckValueUnchecked: hl,
      paragraph: Ly
    }
  };
}
function Ry() {
  return {
    handlers: { paragraph: Vy },
    join: [Fy]
  };
}
function hl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ly(e) {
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
function Vy(e, t, n, i) {
  if (!t || t.type !== "listItem" || Pd(t) !== e)
    return os.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = os.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Fy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Pd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Pd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Iy() {
  return [
    l1(),
    P1(),
    L1(),
    ky(),
    Dy()
  ];
}
function $y(e) {
  return {
    extensions: [
      c1(),
      E1(e),
      V1(),
      My(e),
      Ry()
    ]
  };
}
function xi(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const pl = {}.hasOwnProperty;
function Oy(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    By(t, e[n]);
  return t;
}
function By(e, t) {
  let n;
  for (n in t) {
    const r = (pl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        pl.call(r, s) || (r[s] = []);
        const a = o[s];
        jy(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function jy(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  xi(e, 0, 0, i);
}
const zy = {
  tokenize: qy,
  partial: !0
}, Ed = {
  tokenize: Ky,
  partial: !0
}, Dd = {
  tokenize: Yy,
  partial: !0
}, Rd = {
  tokenize: Xy,
  partial: !0
}, _y = {
  tokenize: Qy,
  partial: !0
}, Ld = {
  name: "wwwAutolink",
  tokenize: Hy,
  previous: Fd
}, Vd = {
  name: "protocolAutolink",
  tokenize: Gy,
  previous: Id
}, xt = {
  name: "emailAutolink",
  tokenize: Wy,
  previous: $d
}, ot = {};
function Uy() {
  return {
    text: ot
  };
}
let At = 48;
for (; At < 123; )
  ot[At] = xt, At++, At === 58 ? At = 65 : At === 91 && (At = 97);
ot[43] = xt;
ot[45] = xt;
ot[46] = xt;
ot[95] = xt;
ot[72] = [xt, Vd];
ot[104] = [xt, Vd];
ot[87] = [xt, Ld];
ot[119] = [xt, Ld];
function Wy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(d) {
    return !as(d) || !$d.call(i, i.previous) || yo(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return as(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(_y, f, c)(d) : d === 45 || d === 95 || ho(d) ? (o = !0, e.consume(d), l) : f(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function f(d) {
    return o && r && Ln(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Hy(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Fd.call(i, i.previous) || yo(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(zy, e.attempt(Ed, e.attempt(Dd, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Gy(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(d) {
    return (d === 72 || d === 104) && Id.call(i, i.previous) && !yo(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Ln(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), o ? c : (o = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || Xx(d) || Ie(d) || Ot(d) || Ui(d) ? n(d) : e.attempt(Ed, e.attempt(Dd, f), n)(d);
  }
  function f(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function qy(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function Ky(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(Rd, l, a)(c) : c === null || Ie(c) || Ot(c) || c !== 45 && Ui(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Yy(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Rd, t, o)(s) : s === null || Ie(s) || Ot(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Xy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Ie(a) || Ot(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Ie(a) || Ot(a) ? t(a) : i(a);
  }
  function o(a) {
    return Ln(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Ln(a) ? (e.consume(a), s) : n(a);
  }
}
function Qy(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return ho(o) ? n(o) : t(o);
  }
}
function Fd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Ie(e);
}
function Id(e) {
  return !Ln(e);
}
function $d(e) {
  return !(e === 47 || as(e));
}
function as(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ho(e);
}
function yo(e) {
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
function Zy(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function dt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return ut(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return ut(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Jy = {
  partial: !0,
  tokenize: eb
};
function eb(e, t, n) {
  return i;
  function i(o) {
    return ut(o) ? dt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Jt(o) ? t(o) : n(o);
  }
}
const tb = {
  tokenize: cb,
  partial: !0
};
function nb() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: ob,
        continuation: {
          tokenize: ab
        },
        exit: lb
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: sb
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: ib,
        resolveTo: rb
      }
    }
  };
}
function ib(e, t, n) {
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
    const c = Hn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function rb(e, t) {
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
function sb(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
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
      o > 999 || // Closing brace with nothing.
      d === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      d === null || d === 91 || Ie(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Hn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Ie(d) || (s = !0), o++, e.consume(d), d === 92 ? f : c;
  }
  function f(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, c) : c(d);
  }
}
function ob(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", f) : n(m);
  }
  function f(m) {
    if (
      // Too long.
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || Ie(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Hn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Ie(m) || (a = !0), s++, e.consume(m), m === 92 ? d : f;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, f) : f(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), dt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function ab(e, t, n) {
  return e.check(Jy, t, e.attempt(tb, t, n));
}
function lb(e) {
  e.exit("gfmFootnoteDefinition");
}
function cb(e, t, n) {
  const i = this;
  return dt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function ub(e) {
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
            const f = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, d = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", f, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", d, a]], p = a.parser.constructs.insideSpan.null;
            p && xi(h, h.length, 0, Zy(p, s.slice(c + 1, l), a)), xi(h, h.length, 0, [["exit", d, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", f, a]]), xi(s, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, f = this.events;
    let d = 0;
    return h;
    function h(m) {
      return c === 126 && f[f.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const x = Ei(c);
      if (m === 126)
        return d > 1 ? l(m) : (s.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const b = s.exit("strikethroughSequenceTemporary"), w = Ei(m);
      return b._open = !w || w === 2 && !!x, b._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class db {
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
    fb(this, t, n, i);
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
function fb(e, t, n, i) {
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
function hb(e, t) {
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
function pb() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: mb,
        resolveAll: gb
      }
    }
  };
}
function mb(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(v) {
    let O = i.events.length - 1;
    for (; O > -1; ) {
      const {
        type: Q
      } = i.events[O][1];
      if (Q === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      Q === "linePrefix")
        O--;
      else
        break;
    }
    const H = O > -1 ? i.events[O][1].type : null, B = H === "tableHead" || H === "tableRow" ? D : l;
    return B === D && i.parser.lazy[i.now().line] ? n(v) : B(v);
  }
  function l(v) {
    return e.enter("tableHead"), e.enter("tableRow"), c(v);
  }
  function c(v) {
    return v === 124 || (s = !0, o += 1), f(v);
  }
  function f(v) {
    return v === null ? n(v) : Jt(v) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(v), e.exit("lineEnding"), p) : n(v) : ut(v) ? dt(e, f, "whitespace")(v) : (o += 1, s && (s = !1, r += 1), v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), s = !0, f) : (e.enter("data"), d(v)));
  }
  function d(v) {
    return v === null || v === 124 || Ie(v) ? (e.exit("data"), f(v)) : (e.consume(v), v === 92 ? h : d);
  }
  function h(v) {
    return v === 92 || v === 124 ? (e.consume(v), d) : d(v);
  }
  function p(v) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(v) : (e.enter("tableDelimiterRow"), s = !1, ut(v) ? dt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(v) : m(v));
  }
  function m(v) {
    return v === 45 || v === 58 ? b(v) : v === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), x) : E(v);
  }
  function x(v) {
    return ut(v) ? dt(e, b, "whitespace")(v) : b(v);
  }
  function b(v) {
    return v === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), w) : v === 45 ? (o += 1, w(v)) : v === null || Jt(v) ? T(v) : E(v);
  }
  function w(v) {
    return v === 45 ? (e.enter("tableDelimiterFiller"), N(v)) : E(v);
  }
  function N(v) {
    return v === 45 ? (e.consume(v), N) : v === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(v));
  }
  function k(v) {
    return ut(v) ? dt(e, T, "whitespace")(v) : T(v);
  }
  function T(v) {
    return v === 124 ? m(v) : v === null || Jt(v) ? !s || r !== o ? E(v) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(v)) : E(v);
  }
  function E(v) {
    return n(v);
  }
  function D(v) {
    return e.enter("tableRow"), C(v);
  }
  function C(v) {
    return v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), C) : v === null || Jt(v) ? (e.exit("tableRow"), t(v)) : ut(v) ? dt(e, C, "whitespace")(v) : (e.enter("data"), S(v));
  }
  function S(v) {
    return v === null || v === 124 || Ie(v) ? (e.exit("data"), C(v)) : (e.consume(v), v === 92 ? R : S);
  }
  function R(v) {
    return v === 92 || v === 124 ? (e.consume(v), S) : S(v);
  }
}
function gb(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, f, d;
  const h = new db();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (ml(h, t, l, c, f), f = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, f = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", f, t]])), r = m.type === "tableDelimiterRow" ? 2 : f ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], d = ti(h, t, o, r, void 0, d), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], d = ti(h, t, o, r, void 0, d)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], d = ti(h, t, o, r, n, d)) : s[1] !== 0 && (d = ti(h, t, s, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && ml(h, t, l, c, f), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = hb(t.events, n));
  }
  return e;
}
function ti(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, qt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = qt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = qt(t.events, n[2]), f = qt(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, f)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, x = n[3] - n[2] - 1;
        e.add(m, x, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, qt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function ml(e, t, n, i, r) {
  const o = [], s = qt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function qt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const xb = {
  name: "tasklistCheck",
  tokenize: bb
};
function yb() {
  return {
    text: {
      91: xb
    }
  };
}
function bb(e, t, n) {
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
    return Ie(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Jt(l) ? t(l) : ut(l) ? e.check({
      tokenize: vb
    }, t, n)(l) : n(l);
  }
}
function vb(e, t, n) {
  return dt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function wb(e) {
  return Oy([
    Uy(),
    nb(),
    ub(e),
    pb(),
    yb()
  ]);
}
const kb = {};
function Nb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || kb, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(wb(n)), o.push(Iy()), s.push($y(n));
}
const Tb = ["img"], Sb = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: I("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Cb = [Nb];
function q2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ u(
    Sf,
    {
      skipHtml: !0,
      remarkPlugins: Cb,
      disallowedElements: Tb,
      components: Sb,
      children: e
    }
  ) });
}
const Ab = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Mb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function gl({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function K2({ spec: e }) {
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
            Ee(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: Ee(t.name) }),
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
                Ee(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = Mb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ee(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Ab[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(gl, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(gl, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Ee(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Pb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function Y2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((f) => t.includes(f)) : s, l = Pb(e), c = e.provisional && n;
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
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ee(e.name) }),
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
const Eb = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Db = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Te = ys(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: I(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Eb[t],
        Db[n],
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
function qi({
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
      className: I(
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
const Rb = de.out;
function ls({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Ue(), s = he(), a = V([]), [l, c] = F(null), f = e.findIndex((x) => x.value === n), d = f < 0 && n ? 0 : f, h = l ?? Math.max(d, 0), p = (x) => {
    const b = (x + e.length) % e.length;
    a.current[b]?.focus();
  }, m = (x) => {
    x !== n && (wt("toggle"), i(x));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || c(null);
      },
      className: I(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((x, b) => /* @__PURE__ */ g(
        "button",
        {
          ref: (w) => {
            a.current[b] = w;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === d,
          tabIndex: b === h ? 0 : -1,
          onFocus: () => c(b),
          onClick: () => m(x.value),
          onKeyDown: (w) => {
            if (w.key === "ArrowRight" || w.key === "ArrowDown") p(b + 1);
            else if (w.key === "ArrowLeft" || w.key === "ArrowUp") p(b - 1);
            else if (w.key === "Home") p(0);
            else if (w.key === "End") p(e.length - 1);
            else if (w.key === "Enter" || w.key === " ") m(x.value);
            else return;
            w.preventDefault();
          },
          className: I(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            b === d ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === d ? /* @__PURE__ */ u(
              Y.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Z.settle, ease: Rb },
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
const Lb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Vb = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function X2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function Q2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [f, d] = F(null), [h, p] = F(null), m = e.filter((D) => D.state !== "open"), x = e.find((D) => D.state === "open"), [b, w] = F(x?.id);
  if (x && b !== x.id && (w(x.id), o(""), d(null)), !x) return null;
  const N = s ?? x.unit, k = h === x.id || !!i, T = async (D) => {
    if (!(!t || k)) {
      p(x.id), d(null);
      try {
        await t(x, D);
      } catch (C) {
        d(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, E = (D) => {
    D.preventDefault(), r.trim() && T({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Ee(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((D) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ee(D.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        D.state === "guessed" ? "~" : "",
        D.value_mm,
        " mm"
      ] })
    ] }, D.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Ee(x.name) }),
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
              "aria-label": `Skip ${Ee(x.name)}`,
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
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Ee(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Ee(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": f ? !0 : void 0,
                  "aria-describedby": f ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (D) => {
                    o(D.target.value), d(null);
                  },
                  className: I(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    f ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(ls, { label: "Unit", options: Lb, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            f ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: f }) : null
          ] }),
          /* @__PURE__ */ u(ls, { label: "Measured with", options: Vb, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Te, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(Te, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Te, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function Fb(e, t) {
  const n = new oc();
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
function Od(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Z2(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Od) ? "mm" : "°";
}
function Ib(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Od(a)) {
    const l = a[0], c = a[a.length - 1], f = new ee(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(f)).project(r), h = n.clone().project(r), p = new vn((d.x - h.x) * o / 2, (h.y - d.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new vn(Math.min(260, o * 0.45), 0);
}
function xl(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function $b(e, t, n) {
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
    const [x, b] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![x, b].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = xl(x, b);
    a && !p && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", c, r);
  function f(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = xl(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function d(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: x } = h, b = { x: p, y: m, span: x };
    h.type === "gesturechange" && s && !o && l(s, b), s = h.type === "gestureend" ? null : b;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, f, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, d, r);
  return () => i.abort();
}
const yl = new ee(0, 1, 0);
class Ob extends _f {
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
    this._quat.setFromUnitVectors(this.object.up, yl), this._quatInverse.copy(this._quat).invert();
    const n = super.update(t);
    return this.free && this.object.up.copy(yl).applyQuaternion(this.object.quaternion), n;
  }
}
const Bb = de.out;
function Ki({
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
  triggerClassName: f,
  onOpenChange: d,
  filter: h
}) {
  const [p, m] = F(!1), [x, b] = F(""), [w, N] = F(), k = V(null), T = V(null), E = V(null), D = Ue(), C = V(d);
  C.current = d, z(() => {
    C.current?.(p), p || b("");
  }, [p]);
  const S = x.trim().toLowerCase(), R = S ? t.filter((v) => typeof v.label == "string" && v.label.toLowerCase().includes(S)) : t;
  return Ke(() => {
    if (!p || !l) return;
    const v = E.current?.getBoundingClientRect();
    v && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - v.top + 4 } : { top: v.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - v.right } : { left: v.left }
    });
  }, [p, l, n, i]), z(() => {
    if (!p) return;
    const v = (H) => {
      const B = H.target;
      !k.current?.contains(B) && !T.current?.contains(B) && m(!1);
    }, O = (H) => {
      H.key === "Escape" && (m(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", v), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", v), document.removeEventListener("keydown", O);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: I("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": D,
        disabled: c,
        onClick: (v) => {
          v.preventDefault(), v.stopPropagation(), m((O) => !O);
        },
        onKeyDown: (v) => {
          v.stopPropagation(), v.key === "Escape" && m(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          f ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(G, { name: "dots" })
      }
    ),
    _d(
      l,
      /* @__PURE__ */ u(Pe, { children: p ? /* @__PURE__ */ g(
        zd,
        {
          id: D,
          ref: T,
          style: l ? w ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: I(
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
                  ref: jb,
                  value: x,
                  onChange: (v) => b(v.target.value),
                  onKeyDown: (v) => {
                    v.key === "Enter" && R[0] && (R[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && R.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              jd,
              {
                items: R,
                onPick: (v) => {
                  v.onSelect(), v.keepOpen || m(!1);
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
function Bd() {
  const [e, t] = F(null), [n, i] = F(), r = V(null), o = Ue();
  Ke(() => {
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
    }, c = (d) => d.key === "Escape" && t(null), f = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", f), window.addEventListener("scroll", f, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", f), window.removeEventListener("scroll", f, !0);
    };
  }, [e]);
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = _d(
    !0,
    /* @__PURE__ */ u(Pe, { children: e ? /* @__PURE__ */ u(
      zd,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          jd,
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
function jd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ g(xs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(X, { children: [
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
        className: I(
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
function zd({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = f0();
  return /* @__PURE__ */ u(
    Y.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Z.tick, ease: Bb },
      style: n,
      className: i,
      children: r
    }
  );
}
function jb(e) {
  e?.focus({ preventScroll: !0 });
}
function _d(e, t) {
  return e && typeof document < "u" ? lc(t, document.body) : t;
}
const Ce = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Ud = Object.keys(Ce);
function _t(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Ce[e].map((d, h) => d + a * n[h] + l * i[h]), f = Ud.filter((d) => Ce[d].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: f, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const zb = [
  _t("Front", "rotateY(0deg)", Ce.Right, Ce.Top),
  _t("Right", "rotateY(90deg)", Ce.Back, Ce.Top),
  _t("Back", "rotateY(180deg)", Ce.Left, Ce.Top),
  _t("Left", "rotateY(-90deg)", Ce.Front, Ce.Top),
  _t("Top", "rotateX(90deg)", Ce.Right, Ce.Back),
  _t("Bottom", "rotateX(-90deg)", Ce.Right, Ce.Front)
];
function _b(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Ub({ cube: e, snap: t, free: n }) {
  const [i, r] = F("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (o) => o.stopPropagation(),
      onPointerUp: (o) => o.stopPropagation(),
      onPointerMove: (o) => o.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: zb.map(({ name: o, rotation: s, cells: a }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${s} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: a.map(({ label: l, direction: c, center: f }) => /* @__PURE__ */ u(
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
                children: f && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: o })
              },
              l
            ))
          },
          o
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "btn-label h-6 px-2 hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Ki,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(G, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: [
                ...Ud.map((o) => ({ label: o, onSelect: () => t(Ce[o]) })),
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
const Wd = (e, t) => Math.min(e / 5, t / 110);
function Wb(e, t, n) {
  const i = e.diameter / 2, r = Wd(i, n);
  return [-1, 1].map((o) => {
    const s = new ee().setComponent(e.axis, o), a = new We(
      new Cf(i - r / 2, i + r / 2, 96),
      new st({
        color: 1517367,
        side: Fi,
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
function Hb(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const c = t.clone().sub(new ee(...s)), f = Math.abs(c.getComponent(o)), d = c.setComponent(o, 0), h = l / 2, p = Wd(h, i);
    return Math.abs(d.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(f - a / 2) < 1e-3 : Math.abs(f - a / 2) <= p && n.dot(d.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const De = {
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
}, Ri = () => fc() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: De.stage, gridMinor: De.gridMinor, gridMajor: De.gridMajor, gridBorder: De.gridBorder }, Gb = { fail: 0.4, warn: 0.38 }, qb = 0.62, bl = 25, Hd = (e, t) => e === "fail" ? t.fail : t.warn;
function Kb() {
  const e = new Af(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new Mf(16777215, De.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const ni = (e, t) => {
  const n = new Fn();
  return n.setAttribute("position", new In(new Float32Array(e), 3)), new It(n, t);
};
function Yb([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
  const c = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], f = [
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
  ], d = Ri(), h = new vt();
  return h.add(
    ni(a, new nt({ color: d.gridMinor })),
    ni(l, new nt({ color: d.gridMajor })),
    ni(f, new nt({ color: d.gridBorder })),
    ni(c, new nt({ color: De.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
function Xb(e) {
  const t = new vt(), n = new st({ color: Ri().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1 });
  for (const [i, r, o, s] of e) {
    const a = new We(new ac(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const ii = 1.2;
function Qb(e) {
  const t = new We(
    new Ff(1, ii, ii),
    new st({ color: De.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + ii * 2, ii / 2), t;
}
const Gd = (e) => {
  const t = e.getSize(new ee());
  return Math.max(t.x, t.y, t.z) || 10;
};
function qd(e, t, n) {
  const i = n.getCenter(new ee()), r = Gd(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Zb(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Kd(e, t, n) {
  const i = Gd(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Yd(e, t) {
  return e.updateMatrixWorld(), new Df().setFromProjectionMatrix(
    new oc().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Jb = /^color-([0-9a-f]{6})-/, ev = /^piece-\d+-1$/, tv = /^hardware-(brass|steel|rubber|bulb)$/, bo = (e) => tv.test(e), rn = (e) => e === "context" || bo(e);
function nv(e) {
  const t = Jb.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const iv = 0.4, vl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function rv(e, t, n) {
  const i = [];
  e.traverse((s) => {
    s.isMesh && i.push(s);
  });
  const r = new vt(), o = /* @__PURE__ */ new Map();
  for (const s of i) {
    const a = s.geometry;
    a.attributes.normal || a.computeVertexNormals();
    const l = new bs({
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
    a.attributes.color && (l.vertexColors = !0);
    const c = new We(a, l);
    for (const p of [].concat(s.material)) p.dispose();
    const [f, d, h] = (s.userData.name || s.name || s.parent?.name || "").split("@");
    if (c.name = f, s.updateWorldMatrix(!0, !1), c.applyMatrix4(s.matrixWorld), h !== void 0 && (c.userData.piece = { part: d, index: Number(h) }), bo(c.name)) {
      const p = c.name === "hardware-bulb", m = c.name === "hardware-brass" ? n.brass : c.name === "hardware-rubber" ? n.rubber : p ? n.bulb : n.steel;
      l.color.setHex(m), l.roughness = c.name === "hardware-rubber" ? 0.8 : 0.45, p && (l.transparent = !0, l.opacity = 0.45, l.depthWrite = !1, l.emissive.setHex(n.bulb), l.emissiveIntensity = 0.4), c.add(
        new It(
          new Mr(a, bl),
          new nt({ color: vl(m), transparent: !0, opacity: cs, clippingPlanes: [t] })
        )
      );
      const x = new We(
        a,
        new st({ color: m, transparent: !0, opacity: 0.35, depthFunc: Ef, depthWrite: !1, clippingPlanes: [t] })
      );
      x.renderOrder = 2, c.add(x);
    } else if (c.name === "context")
      l.color.setHex(n.context), l.transparent = !0, l.opacity = 0.3;
    else {
      const p = nv(c.name);
      if (c.name === "text" && l.color.setHex(n.text), ev.test(c.name) && l.color.setHex(n.pieceAlt), p !== null && l.color.setHex(p).multiplyScalar(iv), s.userData.sculpted) {
        r.add(c);
        continue;
      }
      o.has(a) || o.set(a, new Mr(a, bl));
      const m = new It(
        o.get(a),
        new nt({
          color: p !== null ? vl(p) : c.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: cs,
          clippingPlanes: [t]
        })
      );
      c.add(m);
    }
    r.add(c);
  }
  return r;
}
const vo = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function sv(e) {
  return new Set(vo(e).map((t) => t.userData.piece.index)).size;
}
const ov = 0.06, av = 0.25, ri = 1e-3;
function lv(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new ee();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? s.x : o.x, c & 2 ? s.y : o.y, c & 4 ? s.z : o.z), t.forEach((f, d) => {
        const h = i.dot(f);
        l.lo[d] = Math.min(l.lo[d], h), l.hi[d] = Math.max(l.hi[d], h);
      });
    n.set(a, l);
  }
  return n;
}
const cv = (e, t) => e.lo[0] < t.hi[0] - ri && t.lo[0] < e.hi[0] - ri && e.lo[1] < t.hi[1] - ri && t.lo[1] < e.hi[1] - ri, wl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Xd(e, t, n = [0, 0, 1]) {
  const i = vo(e), r = new ee(...n).normalize(), o = new ee().crossVectors(r, Math.abs(r.z) < 0.9 ? new ee(0, 0, 1) : new ee(1, 0, 0)).normalize(), s = [o, new ee().crossVectors(r, o), r], a = lv(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((b) => b.lo[x]))), f = [0, 1, 2].map((x) => Math.max(...l.map((b) => b.hi[x]))), d = ov * Math.hypot(f[0] - c[0], f[1] - c[1], f[2] - c[2]), h = [...a].sort(
    ([x, b], [w, N]) => b.lo[2] - N.lo[2] || wl(N) - wl(b) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, b] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const T = a.get(N);
      cv(b, T) && (w = Math.max(w, T.hi[2] + k + d - b.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(c[0] + f[0]) / 2, (c[1] + f[1]) / 2];
  for (const x of i) {
    const b = x.userData.piece.index, w = a.get(b), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * av);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(b)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function kl(e, t, n, i) {
  return t.intersectObjects(wo(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const uv = 5592405, cs = 0.35, dv = 1;
function fv(e, t) {
  for (const n of vo(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? uv : 0);
    for (const r of n.children) r.material.opacity = i ? dv : cs;
  }
}
const wo = (e) => e.children.filter((t) => t.isMesh && !rn(t.name) && t.name !== "target");
function hv(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new sn();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new sn();
  for (const a of wo(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new ee()), o = new ee(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new Mo()) : new Mo();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Qd(e) {
  const t = new sn();
  for (const n of wo(e)) t.expandByObject(n);
  return t;
}
const Nl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Lf
};
function pv(e, t) {
  const n = new st({
    ...Nl,
    clippingPlanes: [t],
    side: Rf,
    stencilFail: Qi,
    stencilZFail: Qi,
    stencilZPass: Qi
  }), i = new st({
    ...Nl,
    clippingPlanes: [t],
    side: Vf,
    stencilFail: Zi,
    stencilZFail: Zi,
    stencilZPass: Zi
  });
  return [n, i].map((r) => {
    const o = new We(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function mv() {
  const e = new We(
    new ac(1, 1),
    new bs({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: De.cap,
      metalness: 0,
      roughness: 0.85,
      side: Fi,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Pf,
      stencilFail: Xi,
      stencilZFail: Xi,
      stencilZPass: Xi
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function gv(e, t, n, i) {
  const r = new Fn();
  r.setAttribute("position", new In(new Float32Array(e), 3));
  const o = new st({
    color: Hd(t, i),
    transparent: !0,
    opacity: Gb[t],
    side: Fi,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new We(r, o);
}
function xv(e, t, n) {
  const i = new Fn();
  i.setAttribute("position", new In(new Float32Array(e), 3));
  const r = new It(
    new Mr(i, 1),
    new nt({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function yv(e, t, n, i, r) {
  const o = [];
  for (let d = 0; d + 5 < e.length; d += 3) o.push(...e.slice(d, d + 6));
  const s = new Fn();
  s.setAttribute("position", new In(new Float32Array(o), 3));
  const a = new vt(), l = new It(s, new nt({ color: r.sharp, clippingPlanes: [i] })), c = new It(
    s,
    new nt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const f = new We(new vs(1, 12, 8), new st({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return f.position.set(t[0], t[1], t[2]), f.scale.setScalar(n * 0.8), f.renderOrder = 999, a.add(l, c, f), a;
}
function bv(e, t, n, i) {
  const r = new vt();
  if (e.length === 0) return r;
  const o = new vs(1, 12, 8), s = new st({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new We(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Fn();
    c.setAttribute("position", new In(new Float32Array([...a, ...l]), 3));
    const f = new It(
      c,
      new nt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    f.renderOrder = 998, r.add(f);
  }
  return r;
}
function vv(e, t, n, i) {
  const r = new st({ color: Hd(t, i), depthTest: !1, depthWrite: !1 }), o = new We(new vs(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const wv = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ae(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), wv(n.material));
  });
}
const us = 1e6, kv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Tl = 10, Nv = 42, Tv = 4e3, Sl = Math.PI / 12, Cl = 1.8, Sv = 2, Al = 0.9, Cv = 320, ko = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function ds(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, f) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * f + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const f = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(f) < 1e-6) break;
    a -= c / f;
  }
  return s(a, i, o);
}
const Ml = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Pl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Av(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? Ml(t) : [], a = e ? Ml(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let f = 0, d = !0;
  const h = () => {
    if (f = 0, !d) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      f = r(h);
      return;
    }
    d = !1, Pl(s), n.onDone();
  };
  return f = r(h), () => {
    d && (d = !1, f && o(f), Pl(s));
  };
}
const Mv = (e, t) => !e || !t ? e === t : e.up?.join() === t.up?.join() && e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Pv = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Zd(e, t, n) {
  if (!e.controls) return !1;
  const i = new ee().fromArray(t.position), r = new ee().fromArray(t.target);
  if (!Kd(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.up.set(0, 0, 1), e.controls.free && t.up && e.camera.up.fromArray(t.up).normalize(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new ee()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Yd(e.camera, n);
}
function Ev(e, t) {
  return !e.controls || !Kd(e.camera.position, e.controls.target, t) ? !1 : Yd(e.camera, t);
}
function Ut(e, t) {
  e.plate && (e.scene.remove(e.plate), Ae(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? Dv(e) : null;
  e.plateSize = n, n && (e.plate = Yb(n, e.pitch), e.keptClear && e.plate.add(Xb(e.keptClear)), e.scene.add(e.plate));
}
function Dv(e) {
  if (!e.part) return null;
  const t = new sn().setFromObject(e.part).getSize(new ee()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Nr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Xd(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0, To(e), Jd(e);
}
function El(e, t) {
  !e.part || e.explode || !t && !e.previewing || (Fb(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing, To(e), e.render());
}
const Rv = 1.1;
function No(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new ee(), added: 0 };
}
function Jd(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, No(e), e.explode) {
    const t = Qd(e.part), n = t.getCenter(new ee()).sub(e.box.getCenter(new ee())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new zf()).radius / Math.sin(r) * Rv, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Dl(e, t) {
  if (!e.part) return;
  No(e), e.explode && Xd(e.part, 0), e.box = hv(e.part, !!e.keptClear), e.size = e.box.getSize(new ee()).length(), e.quiet = !0, !(e.framed ? Ev(e, e.box) : t && Zd(e, t, e.box)) && e.controls && (e.keptClear && e.plateSize ? Zb(e.camera, e.controls, e.plateSize) : qd(e.camera, e.controls, e.box)), e.quiet = !1, e.framed = !0;
}
function Rl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ae(t.group));
}
function Lv(e) {
  const t = e.controls;
  if (!t || ko()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone(), o = new ee(0, 0, 1), s = performance.now(), a = Z.coast * 1e3;
  e.quiet = !0;
  const l = () => {
    e.nudgeRaf = 0;
    const c = Math.min(1, (performance.now() - s) / a);
    c >= 1 && (e.quiet = !1), e.camera.up.copy(r).applyAxisAngle(o, Sl * ds(c, de.out)), e.camera.position.copy(i).applyAxisAngle(o, Sl * ds(c, de.out)).add(n), t.update(), e.render(), c < 1 && (e.nudgeRaf = requestAnimationFrame(l));
  };
  e.nudgeRaf = requestAnimationFrame(l);
}
function fs(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ae(e.purge), e.purge = null);
}
function Vv(e) {
  if (!e.plate || !e.plateSize || ko()) return !1;
  const [t, n] = e.plateSize, i = Qb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * ds(a / Cl, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Cl - Sv;
    if (r.opacity = c <= 0 ? Al : Al * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    fs(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Ll(e, t, n) {
  !t || n.current || (n.current = Vv(e));
}
function bn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Fv(e) {
  if (bn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || rn(t.name) || t.name === "target"))
        for (const n of pv(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function fn(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const f of e.writers) f.visible = !1;
    e.plane.constant = us, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = us, e.render();
    return;
  }
  e.writers.length || Fv(e);
  const n = Qd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = kv[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const f of e.writers) f.visible = !0;
  const c = n.getSize(new ee()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new ee()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Tr(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Ae(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...Wb(r, e.plane, e.size));
    }
    e.render();
  }
}
function hn(e, t, n, i, r) {
  for (const a of e.marks.children) Ae(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const f = gv(a.face, a.severity, e.plane, De);
      f.position.copy(o), f.userData.finding = l, l === n && (f.material.opacity = qb, f.add(xv(a.face, e.plane, De))), e.marks.add(f), e.glows.push(f);
    }
    if (!a.where) return;
    const c = vv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      De
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = yv(a.line, a.at, s, e.plane, De);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = bv(r, s, e.plane, De);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Vl(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Fl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function To(e) {
  const t = e.hardware && e.explode === 0 && !e.previewing;
  for (const n of e.part?.children ?? []) bo(n.name) && (n.visible = t);
}
function Iv(e) {
  const t = new sn();
  for (const n of e.children) {
    if (!n.isMesh || rn(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const $v = 10;
function Ov(e, t, n, i, r) {
  const o = (p) => e.localToWorld(p).project(n), s = new ee(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, d = (l ? [0, 1, 2].filter((p) => p !== t.axis) : [t.axis]).map((p) => {
    const m = o(s.clone().add(new ee().setComponent(p, l ? 1 : t.travel))), x = (m.x - a.x) * i / 2, b = (a.y - m.y) * r / 2, w = Math.hypot(x, b), N = (l && x < 0 ? -w : w) || 1;
    return { dir: [x / N, b / N], pxPerMm: w };
  }).sort((p, m) => m.pxPerMm - p.pxPerMm)[0];
  d.pxPerMm < 0.1 && (d.pxPerMm = 0);
  const h = l ? t.diameter * d.pxPerMm / 2 : 0;
  return { ...d, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function Bv(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((T) => T !== s), l = t.min.toArray(), c = t.max.toArray(), f = (T) => {
    const E = e.localToWorld(new ee(T[0], T[1], T[2])).project(i);
    return { x: (E.x + 1) / 2 * r, y: (1 - E.y) / 2 * o, z: E.z, world: e.localToWorld(new ee(T[0], T[1], T[2])) };
  }, d = f([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const T of [l, c])
    for (const E of [l, c]) {
      const D = (O) => {
        const H = [0, 0, 0];
        return H[s] = O[s], H[a[0]] = T[a[0]], H[a[1]] = E[a[1]], H;
      }, C = f(D(l)), S = f(D(c)), R = f(D(l.map((O, H) => (O + c[H]) / 2)));
      if (R.z > 1) continue;
      const v = n === "z" ? R.x : E === l ? -R.world.distanceTo(i.position) : -1 / 0;
      (!h || v > h.score) && (h = { a: C, b: S, mid: R, score: v });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const b = Math.hypot(m, x);
  if (!p || b < 1) return null;
  m /= b, x /= b, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let w = h.mid.x - d.x, N = h.mid.y - d.y;
  const k = Math.hypot(w, N) || 1;
  return w /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [w, N],
    dir: [m, x],
    pxPerMm: b / p
  };
}
function J2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: f, camera: d, settleKey: h, purge: p, explode: m, className: x } = e, [b, w] = F(!1), N = b || !!e.gridfinity, k = V(null), T = V(null), E = V(null), D = V(!1), C = V(null), S = V(null), R = V(null), v = V(e);
  v.current = e;
  const O = V(!1), H = V([]), B = V([]), Q = V(null), j = e.anchors ?? [], ae = e.sizes ?? [], J = [...j.map((y) => `${y.key}@${y.point.join(",")}`), ...ae.map((y) => `${y.key}@${y.axis}:${y.feature?.center}`)].join("|");
  Ke(() => {
    e.anchors?.length && E.current?.place();
  }, [e.anchors]), z(() => {
    E.current?.render();
  }, [J]), z(() => {
    const y = T.current;
    if (!y) return;
    const A = new If();
    A.background = new Po(Ri().stage);
    const L = new $f(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const U = new vt(), M = new vt();
    U.add(M), A.add(U);
    for (const ne of Kb()) A.add(ne);
    const W = mv();
    A.add(W);
    const P = {
      renderer: null,
      scene: A,
      camera: L,
      controls: null,
      plane: new Of(new ee(0, 0, -1), us),
      root: U,
      rims: new vt(),
      marks: M,
      cap: W,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      keptClear: e.keptClear,
      plateSize: null,
      pitch: Tl,
      purge: null,
      writers: [],
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new ee(), added: 0 },
      box: new sn(),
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
    E.current = P, y.__nurbViewer = P;
    const re = document.createElement("canvas");
    re.addEventListener("webglcontextrestored", (ne) => {
      P.renderer?.getContext().isContextLost() ? ne.stopImmediatePropagation() : P.render();
    });
    try {
      P.renderer = new Bf({ canvas: re, antialias: !0, stencil: !0 });
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const oe = P.renderer?.domElement ?? null;
    let we;
    P.renderer && oe && (P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, oe.className = "block h-full w-full", y.appendChild(oe), P.controls = new Ob(L, oe), we = $b(oe, P.controls, () => {
      C.current = S.current = null;
    }));
    const Qe = () => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      const ne = P.controls.update();
      ne || P.controls.stopMotion(), P.renderer.render(A, L), k.current && _b(k.current, L), P.place(), ne && P.render();
    };
    P.place = () => {
      const ne = P.part?.children.find((ke) => ke.isMesh && !rn(ke.name));
      for (const [ke, Se] of (v.current.anchors ?? []).entries()) {
        const ie = H.current[ke];
        if (!ie) continue;
        const Le = ne ? ne.localToWorld(new ee(...Se.point)).project(L) : null;
        if (!Le || Le.z > 1 || P.explode || P.loaded !== P.generation) {
          ie.style.visibility = "hidden";
          continue;
        }
        const lt = (Le.x + 1) / 2 * P.lastW, Tt = lt > P.lastW - Cv;
        ie.toggleAttribute("data-flip", Tt), ie.style.visibility = "visible";
        const yt = (1 - Le.y) / 2 * P.lastH;
        if (Se.keepVisible) {
          const St = lt - (Tt ? ie.offsetWidth : 0), zt = Math.max(10, Math.min(St, P.lastW - ie.offsetWidth - 10)), qn = yt + ie.offsetHeight + 24 < P.lastH, Kn = St === zt ? 0 : qn ? 20 : -ie.offsetHeight - 10, Ao = Math.max(12, Math.min(yt + Kn, P.lastH - ie.offsetHeight - 10));
          ie.style.setProperty("--pin-x", `${St - zt}px`), ie.style.setProperty("--pin-y", `${yt - Ao}px`), ie.style.transform = `translate(${zt}px, ${Ao}px)`;
        } else
          ie.style.transform = `translate(${lt}px, ${yt}px)${Tt ? " translateX(-100%)" : ""}`;
      }
      for (const [ke, Se] of (v.current.sizes ?? []).entries()) {
        const ie = B.current[ke];
        if (!ie) continue;
        const Le = !ne || !P.localBox || P.explode ? null : Se.feature ? Ov(ne, Se.feature, L, P.lastW, P.lastH) : Bv(ne, P.localBox, Se.axis, L, P.lastW, P.lastH);
        if (!Le) {
          ie.style.visibility = "hidden";
          continue;
        }
        ie.style.visibility = "visible", ie.dataset.dx = String(Le.dir[0]), ie.dataset.dy = String(Le.dir[1]), ie.dataset.pxMm = String(Le.pxPerMm);
        const [lt, Tt] = Le.out, yt = ie.offsetWidth / 2, St = ie.offsetHeight / 2, zt = $v + Math.min(lt ? yt / Math.abs(lt) : 1 / 0, Tt ? St / Math.abs(Tt) : 1 / 0), qn = Le.edge[0] + lt * zt - yt, Kn = Le.edge[1] + Tt * zt - St;
        ie.style.transform = Se.feature ? `translate(${Math.max(4, Math.min(qn, P.lastW - 2 * yt - 4))}px, ${Math.max(4, Math.min(Kn, P.lastH - 2 * St - 4))}px)` : `translate(${qn}px, ${Kn}px)`;
      }
    }, P.render = () => {
      !P.renderer || P.raf || (P.raf = requestAnimationFrame(Qe));
    };
    const Oe = (ne, ke) => {
      const Se = Math.floor(ne), ie = Math.floor(ke);
      !Se || !ie || Se === P.lastW && ie === P.lastH || (P.lastW = Se, P.lastH = ie, P.renderer?.setSize(Se, ie, !1), L.aspect = Se / ie, L.updateProjectionMatrix(), P.render());
    }, at = new ResizeObserver((ne) => {
      const ke = ne[ne.length - 1].contentRect;
      Oe(ke.width, ke.height);
    });
    at.observe(y), Oe(y.clientWidth, y.clientHeight);
    const He = () => {
      P.camTimer = null, P.controls && v.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray(),
        up: P.camera.up.toArray()
      });
    }, Be = () => {
      P.render(), !P.quiet && (P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(He, 250));
    };
    P.controls?.addEventListener("change", Be);
    const Ze = new MutationObserver(() => {
      A.background = new Po(Ri().stage), P.plateSize && Ut(P, P.plateSize), P.render();
    });
    return Ze.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Ze.disconnect(), at.disconnect(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), He()), P.generation++, P.targetGeneration++, Ae(P.rims), P.controls?.removeEventListener("change", Be), we?.(), P.controls?.dispose(), bn(P), fs(P);
      for (const ne of M.children) Ae(ne);
      Rl(P), P.part && Ae(P.part), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && Ae(P.plate), Ae(W), P.renderer?.setAnimationLoop(null), P.renderer?.forceContextLoss(), P.renderer?.dispose(), oe?.remove(), delete y.__nurbViewer, E.current = null;
    };
  }, []), z(() => {
    const y = E.current;
    if (!y || !y.controls) return;
    const A = ++y.generation;
    Rl(y);
    const L = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), Ae(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      L(), ce(y, null), y.pieces = 0, v.current.onPieces?.(0), Ut(y, v.current.bed), bn(y), hn(y, [], null, null), fn(y, v.current.section);
      return;
    }
    const U = new Eo();
    (e.comparison ? U.parseAsync(Uint8Array.from(atob(e.comparison.glb), (W) => W.charCodeAt(0)).buffer, "") : U.loadAsync(t)).then((W) => {
      if (A !== y.generation) {
        Ae(W.scene);
        return;
      }
      const P = rv(W.scene, y.plane, De);
      if (y.loaded = A, y.loadedUrl = t ?? void 0, !P.children.length) {
        L(), Ae(P), bn(y), hn(y, [], null, null), fn(y, v.current.section);
        return;
      }
      const re = y.part;
      re && y.ghost && re.remove(y.ghost), y.ghost && P.add(y.ghost), Fl(P, v.current.scenery ?? !0), v.current.comparison && Vl(P, v.current.comparison.layer), y.hardware = v.current.hardware ?? !0, y.root.add(P, y.rims), y.part = P, y.localBox = Iv(P), ce(y, null), y.pieces = sv(P), Dl(y, v.current.camera), Nr(y, v.current.explode ?? 0, v.current.up), El(y, v.current.playback), v.current.onPieces?.(y.pieces), Ut(y, v.current.bed), Ll(y, v.current.purge, O), R.current = v.current.camera ?? null, bn(y), fn(y, v.current.section), Tr(y, v.current), hn(y, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges, v.current.measure), re && (v.current.instantSwap || ko()) ? (y.root.remove(re), Ae(re)) : re && (y.fading = {
        group: re,
        cancel: Av(re, P, {
          seconds: Z.settle,
          render: y.render,
          onDone: () => {
            y.fading = null, y.root.remove(re), Ae(re), y.render();
          }
        })
      }), y.render();
    }).catch((W) => {
      A === y.generation && (v.current.comparison?.failed(), console.warn(`ViewerIsland: could not load ${t}`, W));
    });
  }, [t, e.comparison?.glb]), z(() => {
    const y = E.current;
    !y || !e.comparison || (Vl(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]);
  const q = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const y = E.current;
    if (!y || !y.controls) return;
    const A = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new Eo().loadAsync(n).then((L) => {
      if (A !== y.targetGeneration) {
        Ae(L.scene);
        return;
      }
      const U = Pv(L.scene);
      if (!U) return;
      U.attributes.normal || U.computeVertexNormals();
      const M = new We(
        U,
        new bs({
          color: De.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Fi,
          clippingPlanes: [y.plane]
        })
      );
      M.name = "target";
      const W = q.split(",").map(Number);
      M.position.set(W[0], W[1], W[2]), y.ghost = M, y.part?.add(M), y.render();
    }).catch(() => {
    });
  }, [n, q]), Ke(() => {
    const y = E.current;
    y && Tr(y, v.current);
  }, [t, e.holes, e.activeSize]), Ke(() => {
    C.current = S.current = null, T.current && (T.current.style.cursor = "");
  }, [t, !!e.playback]), Ke(() => {
    const y = E.current;
    y && El(y, y.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), z(() => {
    const y = E.current;
    !y || y.loaded !== y.generation || hn(y, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const y = E.current;
    y && (Fl(y.part, e.scenery ?? !0), y.render());
  }, [e.scenery]), z(() => {
    const y = E.current;
    y && (y.hardware = e.hardware ?? !0, To(y), y.render());
  }, [e.hardware]), z(() => {
    const y = E.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.keptClear = e.keptClear, y.floorGrid || fs(y), Ut(y, l), y.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]), z(() => {
    const y = E.current;
    y?.controls && (y.controls.setFree(!!e.freeOrbit), y.render());
  }, [e.freeOrbit]);
  const $ = V(h);
  z(() => {
    const y = E.current, A = $.current;
    $.current = h, !(!y || h === void 0 || h === A) && Lv(y);
  }, [h]), z(() => {
    const y = E.current;
    y && Ll(y, p, O);
  }, [p, l?.[0], l?.[1]]), z(() => {
    let y = null;
    const A = () => {
      w(!0), y && clearTimeout(y), y = setTimeout(() => w(!1), Tv);
    };
    return window.addEventListener("nurb:gridfinity", A), () => {
      window.removeEventListener("nurb:gridfinity", A), y && clearTimeout(y);
    };
  }, []), z(() => {
    const y = E.current;
    y && (y.pitch = N ? Nv : Tl, Ut(y, v.current.bed), y.render());
  }, [N]);
  const K = (c ?? [0, 0, 1]).join(",");
  z(() => {
    const y = E.current;
    if (!y) return;
    const A = new ee(...K.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(A, new ee(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (Dl(y, v.current.camera), Nr(y, y.explode, v.current.up), Ut(y, v.current.bed), fn(y, v.current.section), Tr(y, v.current), hn(y, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges, v.current.measure)), y.render();
  }, [K]), z(() => {
    const y = E.current;
    y && fn(y, f);
  }, [f]), z(() => {
    const y = E.current;
    y && Nr(y, m ?? 0, v.current.up);
  }, [m]);
  const te = !!e.onPick;
  z(() => {
    const y = E.current;
    y && te && ce(y, null);
  }, [te]), z(() => {
    const y = E.current;
    if (!y || !y.part || !d || Mv(d, R.current)) return;
    R.current = d, y.quiet = !0;
    const A = Zd(y, d, y.box);
    y.quiet = !1, A && y.render();
  }, [d]);
  function pe(y) {
    const A = E.current;
    if (!(!A?.controls || !A.part)) {
      if (A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1, A.controls.stopMotion(), No(A), y === "home")
        qd(A.camera, A.controls, A.box);
      else if (typeof y == "string") {
        const L = A.camera.position.clone().sub(A.controls.target).normalize();
        A.camera.up.applyAxisAngle(L, y === "clockwise" ? Math.PI / 2 : -Math.PI / 2), A.controls.update();
      } else {
        const L = A.camera.position.distanceTo(A.controls.target);
        A.box.getCenter(A.controls.target);
        const U = y[0] === 0 && y[1] === 0 ? y[2] : 0;
        A.camera.position.fromArray(y), U && !A.controls.free && (A.camera.position.y = -U * 1e-6), A.camera.position.setLength(L).add(A.controls.target), U && A.controls.free ? A.camera.up.set(0, U, 0) : A.camera.up.set(0, 0, 1), A.controls.update();
      }
      Jd(A);
    }
  }
  const $e = (y, A) => {
    const L = T.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const U = new jf();
    return U.setFromCamera(
      new vn((y.clientX - L.left) / L.width * 2 - 1, -((y.clientY - L.top) / L.height) * 2 + 1),
      A.camera
    ), U;
  };
  function me(y, A) {
    const L = v.current.playback;
    if (!L || !A || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const U = A.intersectObjects(y.part.children.filter((P) => P.visible && P.isMesh), !1).find((P) => !y.cutting || y.plane.distanceToPoint(P.point) >= 0), M = U?.object.userData.piece;
    if (!U || !M) return;
    const W = L.tracks.findIndex((P) => P.pieces.includes(M.index));
    if (W >= 0) return { index: W, piece: M, point: U.point };
  }
  const ce = (y, A, L) => {
    const U = Q.current, M = T.current?.getBoundingClientRect();
    U && M && A && L ? (U.textContent = `Open ${Ee(A)}`, U.style.transform = `translate(${L.clientX - M.left + 14}px, ${L.clientY - M.top + 14}px)`, U.style.visibility = "visible") : U && (U.style.visibility = "hidden"), T.current && (T.current.style.cursor = A ? "pointer" : ""), !(A === y.lit || !y.part) && (y.lit = A, fv(y.part, A), y.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: T,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (y) => {
        D.current && y.preventDefault();
      },
      onPointerDown: (y) => {
        D.current = !1;
        const A = E.current, L = v.current.playback;
        if (C.current = null, S.current = y.isPrimary === !1 || A?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !S.current || !L || !A?.part || y.target !== A.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const U = me(A, $e(y, A));
        if (!U) return;
        A.controls?.stopMotion();
        const M = L.tracks[U.index], { width: W, height: P } = y.currentTarget.getBoundingClientRect();
        C.current = {
          id: y.pointerId,
          origin: new vn(y.clientX, y.clientY),
          index: U.index,
          active: !1,
          start: M === L.track ? L.frame : M.positions.indexOf(M.at),
          path: Ib(M, U.piece.index, U.point, A.part, A.camera, W, P)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = S.current = null;
      },
      onPointerMove: (y) => {
        const A = E.current, L = C.current, { onPiece: U, onPick: M, playback: W } = v.current;
        if (L && W && L.id === y.pointerId) {
          const oe = new vn(y.clientX, y.clientY).sub(L.origin);
          if (!L.active) {
            if (oe.length() <= 5) return y.stopPropagation();
            if (S.current = null, A && ce(A, null), Math.abs(oe.cross(L.path)) > Math.abs(oe.dot(L.path))) {
              C.current = null;
              return;
            }
            L.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const we = W.tracks[L.index], Qe = we.positions.length - 1, Oe = Math.round(oe.dot(L.path) / L.path.lengthSq() * Qe);
          W.seek(we, Math.max(0, Math.min(Qe, L.start + Oe)), !0);
          return;
        }
        if (!A?.part || !A.pieces || !U && !W || M || y.buttons) return;
        const P = $e(y, A), re = me(A, P);
        re ? (ce(A, re.piece.part || null, y), y.currentTarget.style.cursor = "grab", Q.current && re.piece.part && (Q.current.textContent = `Drag to move · Click to open ${Ee(re.piece.part)}`)) : ce(A, P && U ? kl(A.part, P, A.plane, A.cutting) : null, y);
      },
      onPointerLeave: () => {
        const y = E.current;
        y && ce(y, null);
      },
      onPointerUp: (y) => {
        C.current && (y.currentTarget.style.cursor = ""), C.current = null;
        const A = S.current;
        S.current = null;
        const L = E.current, { onHighlight: U, onPick: M, onPiece: W, holes: P, faces: re, onFeature: oe } = v.current;
        if (!A || !L || !U && !M && !W && !oe || Math.hypot(y.clientX - A[0], y.clientY - A[1]) > 5) return;
        const we = $e(y, L);
        if (!we) return;
        if (M) {
          if (L.loaded !== L.generation) return;
          const at = (L.part?.children ?? []).filter((ne) => ne.isMesh), He = (ne) => !L.cutting || L.plane.distanceToPoint(ne.point) >= 0, Be = we.intersectObjects(at.filter((ne) => !rn(ne.name)), !1).find(He), Ze = Be ?? we.intersectObjects(at.filter((ne) => ne.name === "context" && ne.visible), !1).find(He);
          if (Ze?.face) {
            const ne = Ze.object.worldToLocal(Ze.point.clone()), ke = Ze.face.normal;
            M({ point: [ne.x, ne.y, ne.z], normal: [ke.x, ke.y, ke.z], on: Be ? "part" : "object" });
          }
          return;
        }
        const Qe = L.marks.visible ? we.intersectObjects(L.glows, !1).find((at) => !L.cutting || L.plane.distanceToPoint(at.point) >= 0) : void 0;
        if (Qe) {
          U?.(Qe.object.userData.finding);
          return;
        }
        const Oe = W && L.part ? kl(L.part, we, L.plane, L.cutting) : null;
        if (Oe && W) {
          ce(L, null), W(Oe);
          return;
        }
        if (oe && (P?.length || re?.length) && L.part && L.loadedUrl === t && L.loaded === L.generation && !L.explode && y.button === 0) {
          const at = L.part.children.filter((Be) => Be.isMesh && Be.visible), He = we.intersectObjects(at, !1).find((Be) => !L.cutting || L.plane.distanceToPoint(Be.point) >= 0);
          if (He?.face && !rn(He.object.name)) {
            const Be = He.object.worldToLocal(He.point.clone()), Ze = He.face.normal, ne = Hb(P ?? [], Be, Ze, L.size), ke = re?.filter(({ axis: ie, center: Le, sign: lt }) => lt * Ze.getComponent(ie) > 0.999 && Math.abs(Be.getComponent(ie) - Le[ie]) < 1e-3), Se = ne ?? (ke?.length === 1 ? ke[0] : null);
            if (Se) {
              D.current = y.pointerType === "touch", oe(Se);
              return;
            }
          }
        }
        oe?.(null), U?.(null);
      },
      children: [
        j.map((y, A) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              H.current[A] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        ae.map((y, A) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              B.current[A] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => {
              D.current = !1, L.stopPropagation();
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
            ref: Q,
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
          e.viewCube && /* @__PURE__ */ u(Ub, { cube: k, snap: pe, free: !!e.freeOrbit })
        ] })
      ]
    }
  );
}
const jv = de.out, zv = { duration: Z.settle, ease: jv }, _v = { duration: 0 };
function Uv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = ue(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), f = ue(() => {
    if (r.current === "pending") return;
    c();
    const d = ++o.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || d !== o.current || (r.current = p, i(p), s.current = setTimeout(() => {
        !a.current || d !== o.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return z(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: f, pending: n === "pending" };
}
function Wv({ still: e }) {
  return /* @__PURE__ */ g(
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
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Il({ d: e, extra: t }) {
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
function Hv({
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
  const c = he(), { status: f, run: d, pending: h } = Uv({ action: r, resetAfter: o }), p = c ? _v : zv, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Wv, { still: c === !0 || f !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Il, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Il, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((b) => b.key === f) ?? m[0];
  return /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u(
      Te,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (wt("press"), d());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((b) => /* @__PURE__ */ g(
          Y.span,
          {
            initial: !1,
            animate: b.key === f ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: b.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              b.icon,
              b.text
            ]
          },
          b.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f === "success" ? n : f === "error" ? i : "" })
  ] });
}
function pn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Gv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = be(() => o.map((b) => typeof b == "number" ? { value: b } : b), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const f = be(() => a.findIndex((b) => pn(b.value) === pn(e)), [a, e]), d = V(f);
  d.current = f;
  const h = V(!1), p = ue(
    (b) => {
      let w = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const T = Math.abs(b - a[k].value);
        T <= N && (N = T, w = k);
      }
      return w >= 0 ? a[w].value : n + Math.round((b - n) / r) * r;
    },
    [l, a, n, r]
  ), m = ue(
    (b) => {
      const w = Number(b.target.value);
      if (!Number.isFinite(w)) return;
      const N = h.current;
      h.current = !1;
      const k = pn(Math.min(i, Math.max(n, N ? w : p(w)))), T = a.findIndex((E) => pn(E.value) === k);
      T >= 0 && T !== d.current && wt("tick"), k !== pn(e) && c.current(k);
    },
    [a, i, n, p, e]
  ), x = ue((b) => {
    (b.key.startsWith("Arrow") || b.key === "PageUp" || b.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: f, detents: a, activeLabel: a[f]?.label };
}
function qv({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: I("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: I(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const Kv = 9, Sr = /* @__PURE__ */ new Set();
function ef(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function tf(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: ef(e) };
}
function Yv({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = F(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? tf(e, t) : void 0, children: i });
}
function Xv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Sr.has(t.name) || (Sr.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(ef(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Sr.delete(t.name)));
}
function Qv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), [f, d] = F(""), h = V(null), p = V(null), m = be(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), x = be(() => [...new Set(m.map((S) => S.kind))], [m]), b = m.length >= Kv && x.length > 1, w = f.trim().toLowerCase(), N = m.filter((S) => (!b || !l || S.kind === l) && (!w || S.name.toLowerCase().includes(w))), k = n.find((S) => S.name === i), T = n.length > 0 && !k;
  z(() => Xv(m), [m]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const S = (R) => {
      h.current?.contains(R.target) || a(!1);
    };
    return document.addEventListener("pointerdown", S), () => document.removeEventListener("pointerdown", S);
  }, [s]);
  const E = (S) => r.trim() || S, D = (S) => {
    S.error || (o(S.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (S) => {
    const R = [...p.current?.querySelectorAll('[role="option"]') ?? []], v = R.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const O = S.key === "ArrowDown" ? Math.min(v + 1, R.length - 1) : Math.max(v - 1, 0);
      R[O]?.focus();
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
        className: I(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: tf(T ? "Standard" : i, k), children: E(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: T ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(G, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      b ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: f,
          onChange: (S) => d(S.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      b ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((S) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === S,
          onClick: () => c(S),
          className: I(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === S ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: S ? S[0].toUpperCase() + S.slice(1) : "All"
        },
        S ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((S, R) => {
          const v = S.name === i, O = S.kind === "installed" && N[R - 1]?.kind !== "installed" && R > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            O ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": v,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => D(S),
                onKeyDown: (H) => {
                  (H.key === "Enter" || H.key === " ") && (H.preventDefault(), D(S));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  v ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Yv, { name: S.name, font: S, className: I("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: E(S.name) }),
                    /* @__PURE__ */ u("span", { className: I("text-xs leading-4", v ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: v ? /* @__PURE__ */ u(G, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const nf = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", So = 12;
function Zv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !nf.includes(i)) ? null : Gn(n).every((i) => ew(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const Jv = (e) => e.map((t) => t.join("")).join("/");
function Gn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function ew(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function rf(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Gn(e);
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
function tw(e, t) {
  return Gn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function nw(e, t) {
  const n = rf(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function Co(e, t) {
  const n = new Set(e.flat()), i = [...nf].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function iw(e, t) {
  const n = Gn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = Co(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function rw(e, t) {
  const n = e[0].length;
  if (t < 1 || t > So) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = Co(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function sw(e, t) {
  const n = e.length;
  if (t < 1 || t > So) return null;
  if (t <= n) return e.slice(0, t);
  const i = Co(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const ow = 256, aw = 220, Je = 4;
function lw({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = be(() => Zv(t), [t]), [l, c] = F(null), f = V(null), d = V(null);
  if (z(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], b = Math.min(ow / m, aw / x), w = Math.round(m * b), N = Math.round(x * b), k = (w - Je) / h, T = (N - Je) / p, E = Gn(a), D = l ? rf(a, l) : null, C = D ? tw(a, D) : [], S = C.length > 1, R = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, v = ($) => C.some((K) => K.name === $), O = ($) => {
    const K = o?.[$];
    return K ? `${Math.round(K[0])} × ${Math.round(K[1])}` : null;
  }, H = C.length === 1 ? O(C[0].name) : null, B = ($) => {
    if (!$) return;
    c(null);
    const K = Jv($);
    K !== t && s(K);
  }, Q = ($) => {
    const K = d.current.getBoundingClientRect(), te = Math.min(h - 1, Math.max(0, Math.floor(($.clientX - K.left - Je / 2) / k))), pe = Math.min(p - 1, Math.max(0, Math.floor(($.clientY - K.top - Je / 2) / T)));
    return { col: te, row: pe };
  }, j = ($) => {
    if ($.button !== 0) return;
    const K = Q($), te = $.shiftKey && l ? { col: l.c0, row: l.r0 } : K;
    f.current = te, c({ c0: te.col, r0: te.row, c1: K.col, r1: K.row }), $.currentTarget.setPointerCapture?.($.pointerId);
  }, ae = ($) => {
    if (!f.current || !$.buttons) return;
    const K = Q($);
    c({ c0: f.current.col, r0: f.current.row, c1: K.col, r1: K.row });
  }, J = () => {
    f.current = null;
  }, q = ($, K, te) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${$}`,
        disabled: K <= 1,
        onClick: () => B(te(K - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      K,
      " ",
      $
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${$}`,
        disabled: K >= So,
        onClick: () => B(te(K + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${E.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: I("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        E.length,
        " ",
        E.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: d,
          "data-testid": "layout-plan",
          onPointerDown: j,
          onPointerMove: ae,
          onPointerUp: J,
          onPointerCancel: J,
          onKeyDown: ($) => {
            $.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: E.map(($) => {
            const K = $.cols * k - Je, te = $.rows * T - Je, pe = O($.name), $e = pe && K >= pe.length * 6 + 8 && te >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": v($.name),
                "aria-label": pe ? `Compartment ${pe} mm` : `Compartment ${$.cols} by ${$.rows} ${$.cols * $.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (me) => {
                  if (me.key !== "Enter" && me.key !== " ") return;
                  me.preventDefault();
                  const ce = { c0: $.col, r0: $.row, c1: $.col + $.cols - 1, r1: $.row + $.rows - 1 };
                  c(me.shiftKey && l ? { c0: Math.min(l.c0, ce.c0), r0: Math.min(l.r0, ce.r0), c1: Math.max(l.c1, ce.c1), r1: Math.max(l.r1, ce.r1) } : ce);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  v($.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Je / 2 + $.col * k + Je / 2,
                  top: Je / 2 + $.row * T + Je / 2,
                  width: K,
                  height: te
                },
                children: $e ? pe : null
              },
              $.name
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
          onClick: () => D && B(nw(a, D)),
          className: I(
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
          onClick: () => R && B(iw(a, R.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            R ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      q("across", h, ($) => rw(a, $)),
      q("deep", p, ($) => sw(a, $))
    ] }),
    H ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      H,
      " mm inside"
    ] }) : null,
    D ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const sf = de.out, of = 2.5, si = 20, cw = 10;
function uw({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = V("idle"), l = V(!1), c = V(0), f = V(0), d = V(0), h = V(null), p = V(e);
  p.current = e;
  const m = ue((k) => {
    a.current = k, s(k);
  }, []), x = ue(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), b = ue(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), wt("press"), d.current)) return;
      f.current = performance.now();
      const T = (E) => {
        const D = Math.min(64, E - f.current);
        if (f.current = E, c.current += l.current ? D : -D * of, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(si), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          d.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(si, Math.floor(c.current / t * si));
        r((S) => S === C ? S : C), d.current = requestAnimationFrame(T);
      };
      d.current = requestAnimationFrame(T);
    },
    [n, t, m]
  ), w = ue(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return z(() => {
    const k = () => w(), T = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), b({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const T = h.current;
      a.current !== "holding" || !T || Math.hypot(k.clientX - T.x, k.clientY - T.y) > cw && w();
    },
    onPointerUp: w,
    onPointerCancel: w,
    onPointerLeave: w,
    onKeyDown: (k) => {
      if (k.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (k.preventDefault(), x());
        return;
      }
      k.repeat || (k.key === " " || k.key === "Enter") && (k.preventDefault(), b());
    },
    onKeyUp: (k) => {
      (k.key === " " || k.key === "Enter") && w();
    },
    onBlur: w,
    onClick: (k) => k.preventDefault(),
    onContextMenu: (k) => k.preventDefault()
  }, phase: o, progress: i / si, reset: x };
}
function dw({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = uw({ onConfirm: i, holdMs: n, disabled: o }), f = he(), d = Ue(), h = l === "committed", p = Math.round(n / 100) / 10, m = id(0), x = Nx(m, (b) => `inset(0 ${(1 - b) * 100}% 0 0)`);
  return z(() => {
    if (!h) return;
    const b = setTimeout(c, 1600);
    return () => clearTimeout(b);
  }, [h, c]), z(() => {
    if (f) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = yr(m, 1, { duration: Z.tick, ease: "linear" });
      return () => N.stop();
    }
    const b = m.get();
    if (l === "holding") {
      const N = yr(m, 1, { duration: n * (1 - b) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = yr(m, 0, { duration: n * b / of / 1e3, ease: sf });
    return () => w.stop();
  }, [l, n, f, m]), /* @__PURE__ */ g(
    Te,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u($l, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          Y.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u($l, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function $l({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: sf };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      Y.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      Y.span,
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
const fw = de.out;
function hw({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return z(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    Y.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: fw },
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
          /* @__PURE__ */ u(Te, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(dw, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Te, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function ek({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = F(null);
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
  return /* @__PURE__ */ g(X, { children: [
    o ? /* @__PURE__ */ u(
      hw,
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
      Ki,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ u("span", { className: I("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(G, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function pw({ variants: e, onSave: t, onDone: n }) {
  const i = V(null), [r, o] = F(""), [s, a] = F(!1), [l, c] = F(null), f = r.trim(), d = e.some((p) => p.name === f);
  z(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!f || s)) {
      a(!0), c(null);
      try {
        await t(f), n();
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
          disabled: !f,
          "aria-disabled": s || void 0,
          "aria-busy": s || void 0,
          className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: s ? "Saving" : d ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: I("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (d ? `${f} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function mw(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -lf(e));
  return { lo: an(Math.floor(n / r) * r, r), hi: an(Math.ceil(i / r) * r, r), step: r };
}
function af(e, t) {
  const n = mw(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function lf(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function an(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const gw = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Li(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : gw.has(e.kind);
}
const Cr = 200;
function xw(e, t) {
  const n = {};
  for (const i of e) {
    if (!Li(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function tk(e, t, n, i) {
  const r = e.filter(Li), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const yw = /wall|thickness|lip|rim|shell/;
function bw(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = af(e, !1), a = (f) => Number.isFinite(f) && f >= r && f <= o, l = [{ value: e.default, label: i }];
  for (const f of t ?? [])
    a(f.value_mm) && l.push({ value: f.value_mm, label: "measured" });
  if (yw.test(e.name.toLowerCase()) && n > 0)
    for (let f = 2; f * n <= o; f += 1) {
      const d = an(f * n, 1e-3);
      a(d) && l.push({ value: d, label: `${f} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const f of l) {
    const d = an(f.value, s);
    c.has(d) || c.set(d, f);
  }
  return [...c.values()].sort((f, d) => f.value - d.value);
}
const Ol = "More";
function vw(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Ol, [...t.get(Ol) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const hs = de.out, Bl = "mm", jl = 4, ww = 60, zl = 6;
function Wt(e, t, n) {
  return String(t ? Math.round(e) : an(e, n));
}
function kw(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ve(e) {
  return e.replace(/_/g, " ");
}
function oi({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Nw({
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
          /* @__PURE__ */ u("span", { className: I("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(G, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Pe, { initial: !1, children: t ? /* @__PURE__ */ u(
      Y.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches(".param-slider[aria-describedby]") && document.getElementById(s)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Z.settle, ease: hs },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function jt({ param: e, onReset: t }) {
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
function Tw({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  unit: a,
  invalid: l,
  holeCount: c,
  onSizeHighlight: f,
  onValue: d
}) {
  const h = t.kind === "int", p = af(t, h), m = Math.min(p.lo, n), x = Math.max(p.hi, n), b = h ? 1 : Math.min(p.step, 10 ** -lf(n)), [w, N] = F(() => Wt(n, h, b)), k = V(!1);
  if (!k.current) {
    const A = Wt(n, h, b);
    A !== w && N(A);
  }
  const T = he(), E = be(
    () => bw(t, r, o, s),
    [t, r, o, s]
  ), D = Gv({
    value: n,
    onValueChange: d,
    min: m,
    max: x,
    step: b,
    detents: E,
    pull: (x - m) * 0.045
  }), [C, S] = F(null), [R, v] = F(0);
  z(() => {
    if (!C) return;
    v(C.end === "max" ? 3 : -3);
    const A = setTimeout(() => v(0), T ? 0 : Z.tick * 1e3), L = setTimeout(() => S(null), 1200);
    return () => {
      clearTimeout(A), clearTimeout(L);
    };
  }, [C, T]);
  const O = (A) => S({ end: A }), H = (A) => {
    if (h) {
      d(Math.round(Number(A.target.value)));
      return;
    }
    D.onChange(A);
  }, B = V(!1), Q = V(!1), j = (A) => {
    A.button === 0 && (B.current = !0, Q.current = !1);
  }, ae = (A) => {
    if (!B.current) return;
    const L = A.currentTarget.getBoundingClientRect(), U = A.clientX > L.right + zl ? "max" : A.clientX < L.left - zl ? "min" : null;
    if (!U) {
      Q.current = !1;
      return;
    }
    Q.current || (U === "max" && n >= x ? (Q.current = !0, O("max")) : U === "min" && n <= m && (Q.current = !0, O("min")));
  }, J = () => {
    B.current = !1, Q.current = !1;
  }, q = (A) => {
    const L = A.key === "ArrowRight" || A.key === "ArrowUp" || A.key === "PageUp", U = A.key === "ArrowLeft" || A.key === "ArrowDown" || A.key === "PageDown";
    L && n >= x ? O("max") : U && n <= m && O("min"), D.onKeyDown(A);
  }, $ = () => {
    k.current = !1;
    const A = Number(w), L = h ? Math.round(A) : A;
    if (w.trim() === "" || !Number.isFinite(A) || L === n) {
      N(Wt(n, h, b));
      return;
    }
    d(L);
  }, K = (A, L, U) => {
    const M = h ? Math.round(A + L * U) : an(A + L * U, U);
    return M !== n && d(M), M;
  }, te = V(null), pe = V(0), $e = (A) => {
    A.button === 0 && (te.current = { x: A.clientX, from: n, step: b, scrubbing: !1 });
  }, me = (A) => {
    const L = te.current;
    if (!L) return;
    const U = A.clientX - L.x;
    if (!L.scrubbing) {
      if (Math.abs(U) < jl) return;
      L.scrubbing = !0, A.currentTarget.setPointerCapture?.(A.pointerId);
    }
    const M = n;
    if (K(L.from, Math.round(U / jl), L.step) === M) return;
    const P = Date.now();
    P - pe.current >= ww && (pe.current = P, wt("tick"));
  }, ce = (A) => {
    const L = te.current;
    te.current = null, L?.scrubbing && A.currentTarget.hasPointerCapture?.(A.pointerId) && A.currentTarget.releasePointerCapture(A.pointerId);
  }, y = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-4",
      onFocus: () => f?.("focus", t.name),
      onBlur: (A) => {
        A.currentTarget.contains(A.relatedTarget) || f?.("focus");
      },
      onPointerEnter: (A) => {
        A.pointerType !== "touch" && f?.("hover", t.name);
      },
      onPointerLeave: (A) => {
        A.pointerType !== "touch" && f?.("hover");
      },
      children: [
        y && /* @__PURE__ */ g("span", { className: "sr-only", id: y, children: [
          "Sizes ",
          c === 1 ? "one through hole" : `${c} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
            /* @__PURE__ */ u(
              "label",
              {
                htmlFor: e,
                title: t.description,
                className: I("mono-caption min-w-0 truncate", l ? "text-fail" : i ? "font-medium text-ink" : "text-muted"),
                children: Ve(t.name)
              }
            ),
            i ? /* @__PURE__ */ u(jt, { param: t, onReset: () => d(t.default) }) : null
          ] }),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            D.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: D.activeLabel }) : null,
            /* @__PURE__ */ u(
              "input",
              {
                value: w,
                onChange: (A) => {
                  k.current = !0, N(A.target.value);
                },
                onBlur: $,
                onPointerDown: $e,
                onPointerMove: me,
                onPointerUp: ce,
                onPointerCancel: ce,
                onKeyDown: (A) => {
                  if (A.key === "Enter" && $(), A.key === "Escape") {
                    const L = te.current;
                    te.current = null, k.current = !1, L?.scrubbing ? d(L.from) : N(Wt(n, h, b));
                  }
                  (A.key === "ArrowUp" || A.key === "ArrowDown") && (A.preventDefault(), K(n, (A.key === "ArrowUp" ? 1 : -1) * (A.shiftKey ? 10 : 1), b));
                },
                "aria-describedby": a ? `${e}-unit` : y,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: I(
                  "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
                  l ? "text-fail" : i ? "text-accent-ink" : "text-ink"
                )
              }
            ),
            a && /* @__PURE__ */ u("span", { id: `${e}-unit`, className: "mono-caption text-muted", children: a })
          ] })
        ] }),
        /* @__PURE__ */ g(
          Y.div,
          {
            className: "relative",
            animate: { x: R },
            transition: { duration: T ? 0 : Z.tick, ease: hs },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": y,
                  min: m,
                  max: x,
                  step: b,
                  value: n,
                  onChange: H,
                  onKeyDown: q,
                  onPointerDown: j,
                  onPointerMove: ae,
                  onPointerUp: J,
                  onPointerCancel: J,
                  onLostPointerCapture: J,
                  "aria-label": Ve(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": x === m ? 0 : (n - m) / (x - m) }
                }
              ),
              /* @__PURE__ */ u(qv, { detents: D.detents, min: m, max: x, activeDetent: D.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Pe, { children: C ? /* @__PURE__ */ u(
          Y.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: T ? 0 : Z.settle, ease: hs },
            className: "mono-caption text-accent-ink",
            children: C.end === "max" ? `${Wt(x, h, b)} ${a ?? Bl} · widest this will go` : `${Wt(m, h, b)} ${a ?? Bl} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function _l({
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
        className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Ve(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(jt, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Ve(t.name),
        onClick: () => r(!n),
        className: I(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: I(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function Ul({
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
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ve(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(jt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Cr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Cr
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: Cr,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: I(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Wl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((f) => f.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Ve(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(jt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Qv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((f, d) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": f === n,
            onClick: () => r(f),
            className: I(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              d > 0 && "border-l border-line",
              f === n ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
            ),
            children: f
          },
          f
        ))
      }
    ) : /* @__PURE__ */ u(
      "select",
      {
        id: e,
        value: n,
        onChange: (f) => r(f.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: a.map((f) => /* @__PURE__ */ u("option", { value: f, children: f }, f))
      }
    )
  ] });
}
const Hl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Gl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Hl.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ve(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(jt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Hl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: I(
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
          className: I(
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
              "aria-label": `${Ve(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function ql({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), f = r?.kept ?? [], d = V(o);
  d.current = o;
  const h = V(!0);
  z(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const b = x.target.files?.[0];
    if (x.target.value = "", !(!b || !r)) {
      a(!0), c(null);
      try {
        const w = await r.onAdd(b);
        h.current && d.current(w);
      } catch (w) {
        h.current && c(`${b.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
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
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ve(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(jt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Ve(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      f.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Ve(x.name),
          title: Ve(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: I(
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
          className: I(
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
                "aria-label": `${Ve(t.name)}, add a logo or drawing`,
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
const Sw = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function nk({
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
  building: f,
  stats: d,
  error: h,
  note: p,
  artwork: m,
  onSuggestColors: x,
  onChooseJoint: b,
  variants: w = [],
  onSaveVariant: N,
  fonts: k
}) {
  const T = be(() => i.filter(Li), [i]), E = be(() => i.filter((M) => !Li(M)), [i]), { lead: D, folds: C } = be(() => vw(T), [T]), S = D.filter((M) => M.kind === "bool"), R = D.filter((M) => M.kind === "int" || M.kind === "float"), v = [
    ...D.filter((M) => M.kind === "layout"),
    ...D.filter((M) => M.kind === "artwork"),
    ...D.filter((M) => M.kind === "str"),
    ...D.filter((M) => M.kind === "choice")
  ], O = D.filter((M) => M.kind === "color"), [H, B] = F({}), Q = (M) => H[M] ?? D.length === 0, j = T.find((M) => M.kind === "str" && M.name === "text") ?? T.find((M) => M.kind === "str"), ae = j ? String(s[j.name] ?? j.default) : "", J = be(() => xw(i, s), [i, s]), q = Object.keys(J).length, [$, K] = F(!1), te = $ ? null : p, pe = V(null), $e = ue((M) => {
    if (M)
      return () => {
        M.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && pe.current?.textContent && pe.current.focus();
        });
      };
  }, []);
  $ && q === 0 && K(!1);
  const me = Ue(), ce = V(void 0);
  Ke(() => {
    if (!t || ce.current === t) return;
    const M = C.find((P) => P.params.some((re) => re.name === t.param));
    if (M && !Q(M.name)) {
      B((P) => ({ ...P, [M.name]: !0 }));
      return;
    }
    ce.current = t;
    const W = document.getElementById(me + t.param);
    W?.focus({ preventScroll: !0 }), W?.scrollIntoView?.({ block: "nearest" });
  }, [t, C, H, me]);
  const y = (M, W) => {
    a({ ...s, [M]: W });
  }, A = d?.size_mm ? [d.size_mm[0], d.size_mm[1]] : null, L = (M, W) => {
    const P = String(s[M.name] ?? M.default);
    return /* @__PURE__ */ u(
      lw,
      {
        param: M,
        value: P,
        dirty: W,
        footprint: A,
        sizes: d?.compartments?.find((re) => re.layout === P)?.cells ?? null,
        reset: W ? /* @__PURE__ */ u(jt, { param: M, onReset: () => y(M.name, M.default) }) : null,
        onValue: (re) => y(M.name, re)
      },
      M.name
    );
  }, U = (M) => {
    const W = { id: `${me}${M.name}`, param: M, dirty: M.name in J }, P = s[M.name] ?? M.default;
    if (M.kind === "bool") return /* @__PURE__ */ u(_l, { ...W, value: P, onValue: (oe) => y(M.name, oe) }, M.name);
    if (M.kind === "int" || M.kind === "float") {
      const oe = e?.filter((we) => we.param === M.name).length;
      return /* @__PURE__ */ u(
        Tw,
        {
          ...W,
          holeCount: oe,
          onSizeHighlight: oe ? n : void 0,
          value: P,
          measurements: r,
          nozzle: o,
          onValue: (we) => y(M.name, we)
        },
        M.name
      );
    }
    if (M.kind === "choice")
      return /* @__PURE__ */ u(Wl, { ...W, value: String(P), onValue: (oe) => y(M.name, oe), fonts: k, sample: ae }, M.name);
    if (M.kind === "artwork")
      return /* @__PURE__ */ u(ql, { ...W, value: String(P), source: m, onValue: (oe) => y(M.name, oe) }, M.name);
    if (M.kind === "layout") return L(M, W.dirty);
    const re = M.kind === "str" ? Ul : Gl;
    return /* @__PURE__ */ u(re, { ...W, value: String(P), onValue: (oe) => y(M.name, oe) }, M.name);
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
        className: I("flex flex-1 flex-col overflow-y-auto pb-3", x ? "min-h-36" : "min-h-20"),
        onPointerUp: (M) => {
          M.target instanceof HTMLInputElement && M.target.type === "range" && l?.();
        },
        children: [
          E.length > 0 ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(oi, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: E.map((M) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: M.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(G, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ve(M.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[M.name] ?? M.default) })
            ] }, M.name)) })
          ] }) : null,
          v.length > 0 ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(oi, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: v.map((M) => {
              const W = {
                id: `${me}${M.name}`,
                param: M,
                value: String(s[M.name] ?? M.default),
                dirty: M.name in J,
                onValue: (P) => y(M.name, P)
              };
              return M.kind === "artwork" ? /* @__PURE__ */ u(ql, { ...W, source: m }, M.name) : M.kind === "layout" ? L(M, W.dirty) : M.kind === "str" ? /* @__PURE__ */ u(Ul, { ...W }, M.name) : /* @__PURE__ */ u(Wl, { ...W, fonts: k, sample: ae }, M.name);
            }) })
          ] }) : null,
          O.length > 0 || x ? /* @__PURE__ */ g(X, { children: [
            /* @__PURE__ */ u(oi, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              O.map((M) => /* @__PURE__ */ u(
                Gl,
                {
                  id: `${me}${M.name}`,
                  param: M,
                  value: String(s[M.name] ?? M.default),
                  dirty: M.name in J,
                  onValue: (W) => y(M.name, W)
                },
                M.name
              )),
              x ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => x(O.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(G, { name: "chat" }),
                    O.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          S.length + R.length > 0 ? /* @__PURE__ */ u(oi, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            S.map((M) => /* @__PURE__ */ u(
              _l,
              {
                id: `${me}${M.name}`,
                param: M,
                value: s[M.name] ?? M.default,
                dirty: M.name in J,
                onValue: (W) => y(M.name, W)
              },
              M.name
            )),
            R.map(U)
          ] }),
          C.length > 0 ? /* @__PURE__ */ u("div", { className: I(D.length > 0 || E.length > 0 ? "mt-4" : "mt-1"), children: C.map((M) => /* @__PURE__ */ u(
            Nw,
            {
              fold: M,
              open: Q(M.name),
              changed: M.params.some((W) => W.name in J),
              onToggle: () => B((W) => ({ ...W, [M.name]: !Q(M.name) })),
              children: M.params.map(U)
            },
            M.name
          )) }) : null
        ]
      }
    ),
    d?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        d.size_mm.map((M) => Math.round(M * 10) / 10).join(" × "),
        " mm",
        d.pieces && d.pieces > 1 ? ` · prints in ${d.pieces} pieces` : null,
        d.pieces && d.pieces > 1 && d.joint ? `, ${Sw[d.joint]}` : null,
        f ? " · rebuilding" : null
      ] }),
      d.pieces && d.pieces > 1 && d.joint && b && !i.some((M) => M.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: b,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(G, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      d.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          kw(d.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        ref: pe,
        tabIndex: -1,
        role: "status",
        className: te ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: te
      }
    ),
    q > 0 && $ && N ? /* @__PURE__ */ u("div", { ref: $e, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      pw,
      {
        variants: w,
        onSave: N,
        onDone: () => K(!1)
      }
    ) }) : q > 0 ? /* @__PURE__ */ g("div", { ref: $e, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          q,
          " ",
          q === 1 ? "change" : "changes"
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
        Hv,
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
          onClick: () => K(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const cf = ys(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, f] = F(null), d = ue(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    f({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Ke(d, [d]), z(() => (window.addEventListener("resize", d), window.addEventListener("scroll", d, !0), () => {
    window.removeEventListener("resize", d), window.removeEventListener("scroll", d, !0);
  }), [d]), typeof document > "u" ? null : lc(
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
}), uf = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function Cw(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const df = "nurb.exportFormat";
function Aw() {
  try {
    const e = localStorage.getItem(df);
    if (uf.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function ik({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o, onComparePrint: s, disabled: a }) {
  const [l, c] = F(Aw), [f, d] = F(!1), [h, p] = F(null), [m, x] = F(null), b = V(null), w = V(null), N = V(null), k = V(null), T = V(0), E = V({ partId: e, revision: i, runId: r });
  z(() => {
    const R = E.current;
    R.partId === e && Object.is(R.revision, i) && Object.is(R.runId, r) || (E.current = { partId: e, revision: i, runId: r }, T.current += 1, p(null), x(null));
  }, [e, i, r]), z(() => {
    if (!f) return;
    const R = (O) => {
      const H = O.target;
      b.current?.contains(H) || k.current?.contains(H) || d(!1);
    }, v = (O) => {
      if (O.key === "Escape") {
        d(!1), w.current?.focus();
        return;
      }
      if (O.key !== "ArrowDown" && O.key !== "ArrowUp") return;
      const H = Array.from(N.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (H.length === 0) return;
      O.preventDefault();
      const B = O.key === "ArrowDown" ? 1 : -1, Q = H.indexOf(document.activeElement), j = Q === -1 ? B === 1 ? 0 : H.length - 1 : (Q + B + H.length) % H.length;
      H[j].focus();
    };
    return document.addEventListener("pointerdown", R), document.addEventListener("keydown", v), () => {
      document.removeEventListener("pointerdown", R), document.removeEventListener("keydown", v);
    };
  }, [f]);
  const D = async (R, v) => {
    const O = ++T.current;
    p(R), x(null);
    try {
      await v(), O === T.current && d(!1);
    } catch (H) {
      if (O !== T.current) return;
      x(H instanceof Error ? H.message : "The export did not finish."), d(!0);
    } finally {
      O === T.current && p(null);
    }
  }, C = (R) => D(R, () => t(R)), S = (R) => {
    c(R);
    try {
      localStorage.setItem(df, R);
    } catch {
    }
    C(R);
  };
  return /* @__PURE__ */ g("div", { ref: b, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: I("flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", a && "opacity-50"), children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: a || h !== null,
          onClick: () => {
            C(l);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(G, { name: "download" }),
            h ? "Preparing…" : `Download ${l.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: w,
          type: "button",
          disabled: a,
          "aria-haspopup": "menu",
          "aria-expanded": f,
          "aria-label": "Choose file type",
          title: "Choose file type",
          onClick: () => d((R) => !R),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(G, { name: "chevron-down" })
        }
      )
    ] }),
    f ? /* @__PURE__ */ g(
      cf,
      {
        ref: k,
        anchor: w,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Rn(i) }) : null
          ] }),
          m ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: N,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                uf.map((R) => {
                  const v = h === R.format, O = l === R.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: h !== null,
                      "aria-current": O || void 0,
                      onClick: () => S(R.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        O && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: R.format }),
                          O ? /* @__PURE__ */ u(G, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          v ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : R.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: R.caption })
                      ]
                    },
                    R.format
                  );
                }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: h !== null,
                    onClick: () => {
                      D("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        h === "slicer" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                    disabled: h !== null,
                    onClick: () => {
                      C("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        h === "gif" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
                    ]
                  }
                ),
                s ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: h !== null,
                    className: "mt-1 flex items-center gap-2 border-t border-line-soft px-3 py-2.5 text-left text-[13px] font-medium text-ink hover:bg-raised focus-visible:bg-raised",
                    onClick: () => {
                      d(!1), s();
                    },
                    children: [
                      /* @__PURE__ */ u(G, { name: "ruler" }),
                      "Compare a print"
                    ]
                  }
                ) : null
              ]
            }
          ),
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Cw(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function rk({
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
  return z(() => {
    const f = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, d = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", f), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ g(
    cf,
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
        t.map((f) => {
          const d = f.name === n;
          return /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => r(f.name),
              className: I(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u(G, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: f.label }),
                f.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            f.name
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
function Yi({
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
const ps = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Ht = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ai = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function sk({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = F("catalog"), [c, f] = F(""), [d, h] = F(null), [p, m] = F(""), [x, b] = F("256"), [w, N] = F("256"), [k, T] = F("256"), [E, D] = F(""), [C, S] = F(""), [R, v] = F(null);
  z(() => {
    const j = (ae) => {
      ae.key === "Escape" && s();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [s]);
  const O = be(() => {
    const j = c.trim().toLowerCase(), ae = j ? e.filter(
      ($) => $.label.toLowerCase().includes(j) || $.brand.toLowerCase().includes(j) || ps($.bed).toLowerCase().includes(j)
    ) : e, J = [], q = /* @__PURE__ */ new Map();
    for (const $ of ae)
      q.has($.brand) || (q.set($.brand, []), J.push($.brand)), q.get($.brand).push($);
    return J.map(($) => ({ brand: $, rows: q.get($) }));
  }, [e, c]), H = (j) => {
    j && !p.trim() && m(j.trim()), v(null), l("custom");
  }, B = () => {
    if (!o) return;
    const j = p.trim();
    if (!j) {
      v("Give this printer a name.");
      return;
    }
    const ae = [Number(x), Number(w), Number(k)];
    if (ae.some((J) => !Number.isFinite(J) || J < 10 || J > 2e3)) {
      v("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    v(null), o({
      label: j,
      bed: [ae[0], ae[1], ae[2]],
      ...E.trim() ? { slicer: E.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, Q = R || i;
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
              Yi,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(qi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  ls,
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
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(G, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS OR BED SIZE",
                    value: c,
                    onChange: (j) => f(j.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(X, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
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
              ] }) : O.map((j) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: j.brand }),
                j.rows.map((ae) => {
                  const J = d === ae.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": J,
                      onClick: () => h(ae.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        J ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: J ? /* @__PURE__ */ u(G, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ae.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: ps(ae.bed) })
                      ]
                    },
                    ae.name
                  );
                })
              ] }, j.brand)) }),
              Q ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: Q }) : null,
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
                /* @__PURE__ */ u(Te, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  Te,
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
            ] }) : /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (j) => {
                  j.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ai, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Ht,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (j) => m(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ai, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Ht} font-mono tabular-nums`,
                              value: x,
                              onChange: (j) => b(j.target.value)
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
                              className: `${Ht} font-mono tabular-nums`,
                              value: w,
                              onChange: (j) => N(j.target.value)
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
                              className: `${Ht} font-mono tabular-nums`,
                              value: k,
                              onChange: (j) => T(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ai, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: Ht,
                          value: C,
                          onChange: (j) => S(j.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((j) => /* @__PURE__ */ u("option", { value: j.name, children: j.label }, j.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ai, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Ht,
                          placeholder: "e.g. Voron 2.4 300",
                          value: E,
                          onChange: (j) => D(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  Q ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: Q }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(Te, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(Te, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const Mt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", mn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function ok({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, f] = F(l), [d, h] = F(e.nozzle), [p, m] = F(String(e.bed[0] ?? 256)), [x, b] = F(String(e.bed[1] ?? 256)), [w, N] = F(String(e.bed[2] ?? 256)), [k, T] = F(e.slicer ?? ""), [E, D] = F(e.slicer_app ?? ""), [C, S] = F(null), [R, v] = F(l);
  z(() => {
    const B = (Q) => {
      Q.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const O = () => {
    const B = c.trim();
    if (!B) {
      S("Give this printer a name.");
      return;
    }
    const Q = [Number(p), Number(x), Number(w)];
    if (Q.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), v(c), o({
      ...e.id ? { name: B, nozzle: d } : { label: B },
      bed: [Q[0], Q[1], Q[2]],
      slicer: k.trim(),
      slicer_app: E
    });
  }, H = C || (R === c ? r : null);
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
              Yi,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(qi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), O();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: mn, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Mt,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              f(B.target.value), S(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: mn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Mt, value: d, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ g("option", { value: B, children: [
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
                        /* @__PURE__ */ u("span", { className: mn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          ps(e.default_bed),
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
                              className: `${Mt} font-mono tabular-nums`,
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
                              className: `${Mt} font-mono tabular-nums`,
                              value: x,
                              onChange: (B) => b(B.target.value)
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
                              className: `${Mt} font-mono tabular-nums`,
                              value: w,
                              onChange: (B) => N(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: mn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Mt,
                          value: E,
                          onChange: (B) => D(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: mn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Mt,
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
                    /* @__PURE__ */ u(Te, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(Te, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const Mw = "" + new URL("nurb-lockup.svg", import.meta.url).href, Pw = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Ew = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Dw = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Rw = "" + new URL("favicon.svg", import.meta.url).href, Lw = "" + new URL("auth-plane.svg", import.meta.url).href, Vw = "" + new URL("ghost-bracket.svg", import.meta.url).href, Fw = "" + new URL("404-squiggle.svg", import.meta.url).href, ff = { lockup: Mw, mark: Pw, markOutline: Ew, markSmall: Dw, favicon: Rw, authPlane: Lw, ghostBracket: Vw, squiggle: Fw }, hf = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), gn = 240, li = 148;
function bt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function pf({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((v) => v > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((v) => v / o), c = [
    bt(0, 0, 0),
    bt(s, 0, 0),
    bt(s, a, 0),
    bt(0, a, 0),
    bt(0, 0, l),
    bt(s, 0, l),
    bt(s, a, l),
    bt(0, a, l)
  ], f = c.map((v) => v[0]), d = c.map((v) => v[1]), h = Math.min(...f), p = Math.max(...f), m = Math.min(...d), x = Math.max(...d), b = Math.min((gn - 60) / (p - h), (li - 40) / (x - m)), w = gn / 2 - (h + p) / 2 * b, N = li / 2 - (m + x) / 2 * b, k = (v) => `${(c[v][0] * b + w).toFixed(1)},${(c[v][1] * b + N).toFixed(1)}`, T = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, E = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, D = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, C = gn / 2, S = Math.max(...c.map((v) => v[1])) * b + N + 6, R = (p - h) * b / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${gn} ${li}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: D })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${gn} ${li}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: R, ry: R * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Iw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', $w = Iw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function ak({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: $w }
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
const Ow = de.out, Bw = { duration: 0 }, jw = typeof window > "u" ? z : Ke;
function zw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = F({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, jw(() => {
    const l = i.current, c = (m, x) => o((b) => b.status === m && b.instant === x ? b : { status: m, instant: x });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let f = !0;
    const d = l.complete && l.naturalWidth > 0, h = () => {
      f && (c("ready", d), s.current?.());
    }, p = () => {
      f && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? h() : p(), () => {
      f = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", p), () => {
      f = !1, l.removeEventListener("load", h), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function _w({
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
  className: f
}) {
  const d = he() === !0, { ref: h, status: p, instant: m } = zw({ src: e, onReady: l, onError: c }), x = p === "ready", b = d || m, w = b ? Bw : { duration: Z.arrive, ease: Ow };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: I("relative w-full overflow-hidden rounded-[6px]", f),
      children: [
        /* @__PURE__ */ u(
          Y.img,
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
              b ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(G, { name: "image" }) }) : null
      ]
    }
  );
}
const Kl = 3e4;
function Uw(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Kl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Kl : !1;
}
function lk({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = Bx(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = ld(e.builtAt), l = e.status === "failed", c = e.status === "building", f = e.status === "draft", d = Uw(c, e.buildingSince), h = Bd(), p = hc(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${f ? "bg-raised/60" : "bg-ground"}`,
            children: f ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ u(
                _w,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(pf, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Ki,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Ww, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(G, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(G, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          f ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (f ? "" : Rn(e.revision)) })
        ] })
      ]
    }
  );
}
function Ww({ name: e, onDone: t }) {
  const [n, i] = F(e), r = V(!1), o = (s) => {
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
function ck({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Bd(), r = hc(), o = ld(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: I(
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
            ) : /* @__PURE__ */ u(pf, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Ki,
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
function uk({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: hf(ff.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Te, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Te, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function dk({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: hf(ff.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function fk({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: I("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Hw({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: I("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function hk({ children: e, className: t }) {
  return /* @__PURE__ */ u(Hw, { className: I("items-center justify-center", t), children: e });
}
const Yl = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Gw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function qw(e, t) {
  return Gw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function pk({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !qw(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${Yl.oring}` } : { backgroundColor: Yl[i.kind] ?? "#5A5E66" }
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
function mk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function gk({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(X, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function xk() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Kw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function yk({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Kw, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function bk({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
function vk({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Yi,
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
function Xl(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function xn({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Yw({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function wk({
  count: e,
  variantPicker: t,
  pinned: n,
  params: i,
  copies: r,
  readouts: o,
  warnCount: s = 0,
  failCount: a = 0,
  disclosures: l,
  actions: c
}) {
  const f = a > 0 ? a : s;
  return /* @__PURE__ */ g("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Yi, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-[min(10rem,40%)] flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(X, { children: [
        /* @__PURE__ */ u(Yw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(G, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Ee(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ u("div", { className: "border-b border-line-soft py-3", children: r }) : null,
      o ? /* @__PURE__ */ g("div", { className: `chrome flex items-center justify-between px-4 py-2.5 ${o.pending ? "motion-safe:animate-pulse" : ""}`, children: [
        /* @__PURE__ */ u(xn, { value: o.grams == null ? "-" : String(Math.round(o.grams)), unit: "g" }),
        /* @__PURE__ */ u(xn, { value: o.seconds == null ? "-" : Xl(o.seconds), unit: "hr" }),
        o.eachSeconds === void 0 ? /* @__PURE__ */ u(xn, { value: o.heightMm == null ? "-" : String(Math.round(o.heightMm)), unit: "mm" }) : o.eachSeconds !== null && o.eachSeconds >= 3600 ? /* @__PURE__ */ u(xn, { value: Xl(o.eachSeconds), unit: "hr each" }) : /* @__PURE__ */ u(xn, { value: o.eachSeconds === null ? "-" : String(Math.max(1, Math.round(o.eachSeconds / 60))), unit: "min each" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      f > 0 && !l ? /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: a > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(G, { name: a > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ g("span", { className: "mono-label text-ink", children: [
          f,
          " ",
          a > 0 ? f === 1 ? "fail" : "fails" : f === 1 ? "warn" : "warns"
        ] })
      ] }) : null,
      l,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: c })
    ] })
  ] });
}
const Xw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Qw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function kk({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Xw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: I("shrink-0", Qw[n]), children: /* @__PURE__ */ u(G, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: I("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(G, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const Ql = de.out;
function mf(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
  return z(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), z(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function Nk({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = mf(e, i), l = he(), c = t ? t(e) : String(e), [f, d] = F(c);
  z(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Z.settle, ease: Ql }, p = { duration: l ? 0 : Z.tick * 2, ease: Ql };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: I(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          Y.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: I(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Pe, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          Y.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Pe, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          Y.svg,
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
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${f}` : f })
      ]
    }
  );
}
const Zw = de.out;
function Tk({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = he(), o = e.length, { direction: s, flashing: a } = mf(o), l = a && !r, c = s === "up", f = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", d = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: I(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: f
    }
  );
  return o === 0 ? d : /* @__PURE__ */ g(X, { children: [
    d,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        Y.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Z.settle, ease: Zw, delay: r ? 0 : p * 0.06 },
          children: /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              "aria-pressed": n === p,
              onMouseEnter: () => i?.(p),
              onClick: () => i?.(n === p ? null : p),
              className: I(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === p && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: I("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(G, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function Sk({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: I(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: I("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(G, { name: "eye" }) }),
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
const Jw = de.out;
function Ck({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = he();
  return /* @__PURE__ */ u(Pe, { children: e ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Z.settle, ease: Jw },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(G, { name: "warning" }) }),
        /* @__PURE__ */ g("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "mono-label text-fail", children: [
            Rn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Rn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function Ak({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const e2 = de.out;
function Mk({ open: e, expected: t, top: n }) {
  return /* @__PURE__ */ u(Pe, { children: e ? /* @__PURE__ */ u(t2, { expected: t ?? null, top: n }, "building") : null });
}
function t2({ expected: e, top: t = "top-4" }) {
  const n = he(), [i] = F(() => performance.now()), [r, o] = F(0), [s, a] = F(!1);
  return z(() => {
    const l = setInterval(() => o((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ g(
    Y.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: Z.settle, ease: e2 },
      className: `${t} panel chrome pointer-events-none absolute left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-2.5 overflow-hidden rounded-full pr-3.5 pl-3`,
      children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ u("span", { className: "mono-label whitespace-nowrap text-ink", children: "Rebuilding" }),
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: Wn(r) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${s ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: n ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const n2 = de.out;
function Pk({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = he() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    Y.div,
    {
      ...s,
      transition: { duration: o ? 0 : Z.settle, ease: n2 },
      className: I("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(Te, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Te, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const i2 = de.out, Zl = [100, 93, 97, 88, 95, 91];
function r2(e, t) {
  return t > 1 && e === t - 1 ? 62 : Zl[(e * 7 + 3) % Zl.length];
}
function s2({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), o = V(0);
  return z(() => {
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
function Ek({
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
  const { showSkeleton: c } = s2({ loading: e, delay: o, minVisible: s }), f = he(), d = V(null), h = V(null), [p, m] = F(!1), x = r ?? n * i, b = { duration: f ? 0 : Z.settle, ease: i2 };
  return z(() => {
    const w = d.current;
    if (!w || typeof ResizeObserver > "u") return;
    const N = () => m(w.scrollHeight - w.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(w), h.current && k.observe(h.current), () => k.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: x },
      className: I("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          Y.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: b,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Pe, { initial: !1, children: c ? /* @__PURE__ */ u(
          Y.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: b,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${r2(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Jl = de.out, ec = 0.35, o2 = 2200;
function Dk({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = he(), l = Ue(), [c, f] = F(0), d = e === null;
  z(() => {
    if (!d || a) return;
    const k = performance.now();
    let T = requestAnimationFrame(function E() {
      const D = ec * (1 - Math.exp(-(performance.now() - k) / o2));
      f((C) => Math.max(C, D)), ec - D > 2e-3 && (T = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(T);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), b = !d && m >= 1, w = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : Z.settle, ease: Jl };
  return /* @__PURE__ */ g("div", { className: I("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          Y.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          Y.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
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
          Y.span,
          {
            "data-lit": T < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Z.tick, ease: Jl }
          },
          T
        )) }) : /* @__PURE__ */ u(
          Y.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: b ? o : d ? r : "" })
  ] });
}
const Ar = de.out, tc = { duration: 0 }, nc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function a2({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = F(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = ue((m) => {
    o(m), a.current?.(m);
  }, []), f = ue(() => c("folded"), [c]), d = ue(() => c("open"), [c]), h = ue(() => c(s === "open" ? "folded" : "open"), [c, s]), p = ue(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: f,
    expand: d,
    toggle: h,
    dismiss: p
  };
}
function Rk({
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
  dismissLabel: f = "Dismiss notice",
  className: d
}) {
  const h = he() === !0, p = Ue(), m = `${p}-body`, x = `${p}-title`, { state: b, open: w, dismissed: N, toggle: k, fold: T, dismiss: E } = a2({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), D = !!(t || n || i), C = { duration: h ? 0 : Z.settle, ease: Ar };
  return /* @__PURE__ */ g(X, { children: [
    /* @__PURE__ */ u(
      Y.div,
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
            className: I("rounded-[12px] border", nc[r].surface, d),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0", nc[r].mark), children: /* @__PURE__ */ u(G, { name: r === "neutral" ? "box" : "warning" }) }),
                D ? /* @__PURE__ */ g(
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
                        Y.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? tc : { duration: Z.tick, ease: Ar },
                          children: /* @__PURE__ */ u(G, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(qi, { icon: "xmark", label: f, onClick: E }) : null
              ] }),
              D ? /* @__PURE__ */ u(
                Y.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? tc : { height: C, opacity: { duration: Z.tick, ease: Ar, delay: w ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: b === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const l2 = de.out, ms = { duration: 0 }, c2 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function Lk({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = V(0), r = V(null), o = ue(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ue(
    (d) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...d, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ue((d) => {
    n((h) => h && { ...h, ...d });
  }, []), l = ue(() => {
    o(), n(null);
  }, [o]), c = ue(
    (d) => {
      n((h) => h && { ...h, ...d, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), f = ue(
    (d) => {
      o(), n((h) => h && { ...h, ...d, tone: "fail" });
    },
    [o]
  );
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: f, dismiss: l };
}
function Vk({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = he() === !0, [o, s] = F(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(Pe, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      Y.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: ms } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? ms : { duration: Z.settle, ease: l2 },
        style: { transformOrigin: "50% 0%" },
        className: I(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(u2, { tone: l, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: I(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(qi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function u2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(G, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(G, { name: "warning" }) }) : /* @__PURE__ */ u(
    Y.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? ms : c2,
      children: /* @__PURE__ */ u(G, { name: "loader" })
    }
  );
}
const d2 = de.out, ic = { duration: 0 }, f2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Fk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = f2,
  className: r
}) {
  const o = he() === !0, [s, a] = F(0);
  z(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const f = setTimeout(() => a(e), 700);
    return () => clearTimeout(f);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ g(
    "div",
    {
      className: I(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Pe, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          Y.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: ic } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? ic : { duration: Z.settle, ease: d2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(G, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const gf = de.out, Kt = { duration: 0 };
function h2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function p2({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    Y.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Z.settle, ease: gf }
    }
  ) });
}
function m2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function g2({ reduced: e }) {
  return /* @__PURE__ */ g(
    Y.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Kt : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const x2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Ik({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = h2({ steps: e, current: t, failed: n }), l = he() === !0, [c, f] = F("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => f(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : Z.settle, ease: gf };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Pe, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kt },
              transition: d,
              children: /* @__PURE__ */ u(p2, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kt },
              transition: d,
              children: /* @__PURE__ */ u(m2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kt },
              transition: d,
              children: /* @__PURE__ */ u(g2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kt },
              transition: Kt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: I("mono-id min-w-0 flex-1 truncate transition-colors", x2[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: I(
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
const y2 = de.out, xf = /-?\d*\.?\d+/g, b2 = "12", v2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function w2(e) {
  const t = e.match(xf);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function k2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(xf, b2);
    return { key: o, d: l, visible: !w2(l) };
  });
}
function $k({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = v2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = be(() => k2(s, a), [s, a]), f = he() ? { duration: 0 } : { duration: Z.settle, ease: y2 };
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
      children: l.map((d) => /* @__PURE__ */ u(
        Y.path,
        {
          initial: !1,
          animate: { d: d.d, opacity: d.visible ? 1 : 0 },
          transition: f
        },
        d.key
      ))
    }
  );
}
const yf = de.out;
function N2({ value: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Pe, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    Y.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: yf },
      children: e
    },
    e
  ) }) });
}
function Ok({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), o = V(!1), s = e.length;
  z(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, wt("scan"));
  }, [s]);
  const a = fo(!0), l = e[0];
  if (!l) return null;
  const c = i + s, f = Math.min(i + 1, c), d = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(N2, { value: f }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        f,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(Y.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Pe, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      Y.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: yf },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(Te, { variant: h.variant ?? "outline", onClick: () => d(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const T2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function S2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function rc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(T2);
  if (!n) return t;
  for (const i of S2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function C2(e, t) {
  const n = rc(e), i = rc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function A2(e, t) {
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
function M2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const sc = 12;
function Bk({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = fo(n !== null), a = M2(e), l = a?.before !== void 0 ? C2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], f = A2(a.before ?? "", a.after), d = r ? f : f.slice(0, sc);
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: I(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(Y.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && f.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((h, p) => /* @__PURE__ */ g(
        "span",
        {
          className: I(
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
      !r && f.length > sc ? /* @__PURE__ */ u(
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
const bf = de.out;
function jk({ active: e, label: t = "Drop the photo here" }) {
  const n = he() === !0;
  return /* @__PURE__ */ u(Pe, { initial: !1, children: e ? /* @__PURE__ */ u(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: bf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function zk({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = F(0), s = he() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Pe, { initial: !1, children: /* @__PURE__ */ u(
    Y.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Z.settle, ease: bf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function _k(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Tb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  sk as AddPrinterDialog,
  Ok as ApprovalCard,
  q2 as AssistantMarkdown,
  _w as BlurUpImage,
  G2 as BuildCard,
  Ck as BuildFailedBanner,
  Te as Button,
  vk as ChatPanel,
  Rk as CollapsibleBanner,
  hw as ConfirmDialog,
  zk as CyclingPlaceholder,
  qv as DetentMarks,
  jk as DropHint,
  Bk as EditChips,
  ok as EditPrinterDialog,
  dk as EmptyProject,
  uk as EmptyShelf,
  ik as ExportMenu,
  Tk as FindingsList,
  cf as Floating,
  gk as FloatingHeader,
  pk as HardwareList,
  Kw as HeaderCell,
  xk as HeaderDivider,
  bk as HeaderIcons,
  yk as HeaderStack,
  dw as HoldToConfirm,
  G as Icon,
  qi as IconButton,
  $k as IconMorph,
  pf as IsoBox,
  Vk as LiveActivity,
  Hv as LoadingButton,
  ak as Lockup,
  Y2 as MeasurementCard,
  Ki as Menu,
  Fk as NewItemsPill,
  Yi as PanelStrip,
  wk as ParamRail,
  Tw as ParamSlider,
  nk as ParamsPanel,
  lk as PartCard,
  rk as PrinterMenu,
  Dk as ProgressBar,
  ck as ProjectCard,
  kk as RailDisclosure,
  ls as SegmentedControl,
  Sk as SharpEdges,
  Q2 as SizeCard,
  Ek as SkeletonSwap,
  K2 as SpecCard,
  fk as Stage,
  Mk as StageBuilding,
  Hw as StageColumn,
  hk as StageEmpty,
  Ak as StageNotice,
  Ik as TaskSteps,
  dd as ToolStepCard,
  qx as ToolStepGroup,
  Pk as UpdateCard,
  Nk as ValueFlash,
  ek as VariantPicker,
  J2 as ViewerIsland,
  Li as adjustable,
  X2 as askedSizes,
  ps as bedLine,
  ff as brand,
  A2 as changedLines,
  Pb as changedSize,
  ad as clock,
  wt as cue,
  tk as currentVariant,
  lf as decimals,
  C2 as diffDefaults,
  Mb as dimensionSource,
  xw as dirtyValues,
  Z as duration,
  de as ease,
  Wn as elapsedLabel,
  Bx as formatBbox,
  H2 as initials,
  fc as isDark,
  rc as keywordDefaults,
  Z2 as motionUnit,
  _k as photoDescription,
  af as rangeFor,
  $2 as readSoundPrefs,
  rh as readThemeChoice,
  ld as relativeTime,
  Rn as rev,
  O2 as setSoundEnabled,
  B2 as setSoundVolume,
  j2 as setThemeChoice,
  mw as sliderRange,
  M2 as sourceEdit,
  W2 as stackLabel,
  z2 as startTheme,
  an as tidy,
  mk as totalHardware,
  Uv as useAsyncAction,
  fo as useAutoHeight,
  zw as useBlurUpImage,
  a2 as useCollapsibleBanner,
  Bd as useContextMenu,
  _2 as useCopyToClipboard,
  uw as useHoldToConfirm,
  hc as useIsDark,
  Lk as useLiveActivity,
  s2 as useSkeletonSwap,
  Gv as useSliderDetents,
  h2 as useTaskSteps,
  mf as useValueFlash,
  Ee as words
};
