import * as ir from "react";
import { useSyncExternalStore as lh, useState as F, useRef as V, useEffect as j, useCallback as fe, createContext as nn, useLayoutEffect as tt, useId as Ze, useContext as Ee, useInsertionEffect as Xs, useMemo as Ne, Children as ch, isValidElement as uh, Fragment as Qs, createElement as dh, forwardRef as Zs, Component as fh, useImperativeHandle as hh } from "react";
import { jsx as u, jsxs as g, Fragment as q } from "react/jsx-runtime";
import $ from "clsx";
import ph from "react-markdown";
import { Vector3 as U, Vector2 as Rt, Matrix4 as Bi, Mesh as Oe, RingGeometry as mh, MeshBasicMaterial as Xe, DoubleSide as ti, Group as He, Quaternion as is, Euler as oa, EdgesGeometry as Hn, Box3 as Vt, SphereGeometry as rr, CylinderGeometry as gh, LatheGeometry as xh, BoxGeometry as _c, DirectionalLight as yh, HemisphereLight as bh, PlaneGeometry as Js, MeshStandardMaterial as eo, ReplaceStencilOp as wr, NotEqualStencilFunc as vh, LineSegments as Jt, LineBasicMaterial as pt, GreaterDepth as wh, BufferGeometry as Cn, BufferAttribute as Sn, Frustum as kh, IncrementWrapStencilOp as kr, BackSide as Nh, AlwaysStencilFunc as Th, DecrementWrapStencilOp as Nr, FrontSide as Ch, Triangle as Sh, WebGLRenderTarget as Ah, Scene as rs, OrthographicCamera as Mh, ShaderMaterial as Ph, Color as ss, PerspectiveCamera as Eh, Plane as Dh, WebGLRenderer as Lh, Raycaster as Rh, Sphere as Vh } from "three";
import { OrbitControls as Fh } from "three/addons/controls/OrbitControls.js";
import { createPortal as Wc } from "react-dom";
import { GLTFLoader as aa } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as os } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as zi } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as Uc } from "three/addons/lines/LineSegmentsGeometry.js";
const Hc = {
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
function Ih(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Hc, e);
}
const to = 0.05, $h = 0.05, Oh = 1e-3, Bh = 4;
function zh(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + to);
}
function jh(e, t, n, i) {
  const r = n.attack + n.decay + to, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function _h(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Wh(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + to));
}
function Uh(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Oh) / Math.log(e.feedback)));
}
let Tr = null;
function Hh(e) {
  if (Tr)
    return Tr;
  const t = e.createGain();
  t.gain.value = Bh;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Tr = t, t;
}
function la(e, t, n) {
  const i = e.currentTime, r = Hh(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? _h(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? zh(e, o, l, c) : jh(e, o, l, c);
  }
  const a = (Wh(t) + Uh(t.shimmer) + $h) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let gi = null, as = !0, ls = 1;
function Gc(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Gh(e) {
  typeof e == "boolean" && (as = e);
}
function qh(e) {
  ls = Gc(e, ls);
}
function Kh() {
  if (gi)
    return gi;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    gi = new e();
  } catch {
    return null;
  }
  return gi;
}
function Yh(e = "chime", t) {
  if (!as || !Ih(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ls * Gc(t?.volume, 1);
  if (n === 0)
    return;
  const i = Kh();
  if (!i)
    return;
  const r = Hc[e];
  if (i.state === "running")
    la(i, r, n);
  else
    try {
      i.resume().then(() => {
        as && i.state === "running" && la(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const vn = "nurb-sound-enabled", no = "nurb-sound-volume", ca = "nurb-completion-sound", io = 0.6;
function Gt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ji(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ro(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : io;
}
function Jk() {
  const e = Gt(ca);
  e !== null && (e === "off" && Gt(vn) === null && ji(vn, "off"), ji(ca, null));
  const t = Gt(vn) !== "off", n = Gt(no), i = n === null ? io : ro(Number(n));
  return so(t, i), { enabled: t, volume: i };
}
function e5(e) {
  ji(vn, e ? null : "off"), so(e, Xh());
}
function t5(e) {
  const t = ro(e);
  ji(no, String(t)), so(Gt(vn) !== "off", t);
}
function Xh() {
  const e = Gt(no);
  return e === null ? io : ro(Number(e));
}
function so(e, t) {
  try {
    Gh(e), qh(t);
  } catch {
  }
}
function Ft(e, t) {
  if (!(typeof window > "u") && Gt(vn) !== "off")
    try {
      Yh(e, t);
    } catch {
    }
}
const cs = "nurb-theme", qc = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Qh() {
  let e = null;
  try {
    e = localStorage.getItem(cs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function us() {
  const e = Qh(), t = e === "dark" || e === "system" && !!qc?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function n5(e) {
  try {
    e === "system" ? localStorage.removeItem(cs) : localStorage.setItem(cs, e);
  } catch {
  }
  us();
}
function i5() {
  us(), qc?.addEventListener("change", us);
}
const sr = () => document.documentElement.dataset.theme === "dark", Zh = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Kc = () => lh(Zh, sr, () => !1), X = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function r5({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), o = V(null);
  j(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = fe(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = fe(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Jh(l)) throw new Error("clipboard unavailable");
        Ft("success"), t?.(l), s("copied");
      } catch (c) {
        Ft("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Jh(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const ep = {
  section: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ u("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ u("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ u("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(q, { children: [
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
  loader: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(q, { children: [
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
  user: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(q, { children: [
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
      children: ep[e]
    }
  );
}
const oo = nn({});
function ni(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const tp = typeof window < "u", Gn = tp ? tt : j, ii = /* @__PURE__ */ nn(null);
function ao(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function en(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const lt = (e, t, n) => n > t ? t : n < e ? e : n;
function ds(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let rn = () => {
}, Qe = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (rn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ds(t, n));
}, Qe = (e, t, n) => {
  if (!e)
    throw new Error(ds(t, n));
});
const Ct = {}, lo = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), co = (e) => typeof e == "object" && e !== null, uo = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Yc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const at = /* @__NO_SIDE_EFFECTS__ */ (e) => e, ri = (...e) => e.reduce((t, n) => (i) => n(t(i))), Nn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class _i {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ao(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    en(this.subscriptions, t);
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
const Ge = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ke = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Xc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, ua = /* @__PURE__ */ new Set();
function or(e, t, n) {
  e || ua.has(t) || (console.warn(ds(t, n)), ua.add(t));
}
const np = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Qc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, ip = 1e-7, rp = 12;
function sp(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Qc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > ip && ++a < rp);
  return s;
}
// @__NO_SIDE_EFFECTS__
function si(e, t, n, i) {
  if (e === t && n === i)
    return at;
  const r = (o) => sp(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Qc(r(o), t, i);
}
const Zc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, fo = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Jc = /* @__PURE__ */ si(0.33, 1.53, 0.69, 0.99), ho = /* @__PURE__ */ fo(Jc), eu = /* @__PURE__ */ Zc(ho), tu = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ho(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), po = (e) => 1 - Math.sin(Math.acos(e)), nu = /* @__PURE__ */ fo(po), iu = /* @__PURE__ */ Zc(po), op = /* @__PURE__ */ si(0.42, 0, 1, 1), ap = /* @__PURE__ */ si(0, 0, 0.58, 1), ru = /* @__PURE__ */ si(0.42, 0, 0.58, 1), su = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function ou(e, t) {
  return /* @__PURE__ */ su(e) ? e[np(0, e.length, t)] : e;
}
const au = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", da = {
  linear: at,
  easeIn: op,
  easeInOut: ru,
  easeOut: ap,
  circIn: po,
  circInOut: iu,
  circOut: nu,
  backIn: ho,
  backInOut: eu,
  backOut: Jc,
  anticipate: tu
}, lp = (e) => typeof e == "string", fa = (e) => {
  if (/* @__PURE__ */ au(e)) {
    Qe(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ si(t, n, i, r);
  } else if (lp(e))
    return Qe(da[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), da[e];
  return e;
}, xi = [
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
function cp(e) {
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
const up = 40;
function lu(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = xi.reduce((k, C) => (k[C] = cp(o), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = Ct.useManualTiming, C = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(C - r.timestamp, up), 1)), r.timestamp = C, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, v = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: xi.reduce((k, C) => {
    const M = s[C];
    return k[C] = (E, S = !1, T = !1) => (n || v(), M.schedule(E, S, T)), k;
  }, {}), cancel: (k) => {
    for (let C = 0; C < xi.length; C++)
      s[xi[C]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: ae, cancel: St, state: Ae, steps: Cr } = /* @__PURE__ */ lu(typeof requestAnimationFrame < "u" ? requestAnimationFrame : at, !0);
let Ei;
function dp() {
  Ei = void 0;
}
const $e = {
  now: () => (Ei === void 0 && $e.set(Ae.isProcessing || Ct.useManualTiming ? Ae.timestamp : performance.now()), Ei),
  set: (e) => {
    Ei = e, queueMicrotask(dp);
  }
}, wn = (e) => Math.round(e * 1e5) / 1e5, cu = (e) => (t) => typeof t == "string" && t.startsWith(e), uu = /* @__PURE__ */ cu("--"), fp = /* @__PURE__ */ cu("var(--"), mo = (e) => fp(e) ? hp.test(e.split("/*")[0].trim()) : !1, hp = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function ha(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const An = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, qn = {
  ...An,
  transform: (e) => lt(0, 1, e)
}, yi = {
  ...An,
  default: 1
}, go = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function pp(e) {
  return e == null;
}
const mp = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, xo = (e, t) => (n) => !!(typeof n == "string" && mp.test(n) && n.startsWith(e) || t && !pp(n) && Object.prototype.hasOwnProperty.call(n, t)), du = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(go);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, gp = (e) => lt(0, 255, e), Sr = {
  ...An,
  transform: (e) => Math.round(gp(e))
}, qt = {
  test: /* @__PURE__ */ xo("rgb", "red"),
  parse: /* @__PURE__ */ du("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Sr.transform(e) + ", " + Sr.transform(t) + ", " + Sr.transform(n) + ", " + wn(qn.transform(i)) + ")"
};
function xp(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const fs = {
  test: /* @__PURE__ */ xo("#"),
  parse: xp,
  transform: qt.transform
}, oi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), kt = /* @__PURE__ */ oi("deg"), mt = /* @__PURE__ */ oi("%"), _ = /* @__PURE__ */ oi("px"), yp = /* @__PURE__ */ oi("vh"), bp = /* @__PURE__ */ oi("vw"), pa = {
  ...mt,
  parse: (e) => mt.parse(e) / 100,
  transform: (e) => mt.transform(e * 100)
}, mn = {
  test: /* @__PURE__ */ xo("hsl", "hue"),
  parse: /* @__PURE__ */ du("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + mt.transform(wn(t)) + ", " + mt.transform(wn(n)) + ", " + wn(qn.transform(i)) + ")"
}, Pe = {
  test: (e) => qt.test(e) || fs.test(e) || mn.test(e),
  parse: (e) => qt.test(e) ? qt.parse(e) : mn.test(e) ? mn.parse(e) : fs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? qt.transform(e) : mn.transform(e),
  getAnimatableNone: (e) => {
    const t = Pe.parse(e);
    return t.alpha = 0, Pe.transform(t);
  }
}, vp = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, fu = /* @__PURE__ */ new RegExp(go.source), hu = /* @__PURE__ */ new RegExp(vp.source, "i");
function wp(e) {
  return isNaN(e) && typeof e == "string" && (fu.test(e) || hu.test(e));
}
const pu = "number", mu = "color", kp = "var", Np = "var(", ma = "${}", Tp = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Cp(e) {
  const t = e.toString();
  return fu.test(t) || hu.test(t);
}
function Kn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Tp, (l) => (Pe.test(l) ? (i.color.push(o), r.push(mu), n.push(Pe.parse(l))) : l.startsWith(Np) ? (i.var.push(o), r.push(kp), n.push(l)) : (i.number.push(o), r.push(pu), n.push(parseFloat(l))), ++o, ma)).split(ma);
  return { values: n, split: a, indexes: i, types: r };
}
function Sp(e) {
  return Kn(e).values;
}
function gu({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === pu ? r += wn(i[o]) : s === mu ? r += Pe.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Ap(e) {
  return gu(Kn(e));
}
const Mp = (e) => typeof e == "number" ? 0 : Pe.test(e) ? Pe.getAnimatableNone(e) : e, Pp = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Mp(e);
function Ep(e) {
  const t = Kn(e);
  return gu(t)(t.values.map((i, r) => Pp(i, t.split[r])));
}
const Ye = {
  test: wp,
  parse: Sp,
  createTransformer: Ap,
  getAnimatableNone: Ep
};
function Ar(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Dp({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Ar(l, a, e + 1 / 3), o = Ar(l, a, e), s = Ar(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function Wi(e, t) {
  return (n) => n > 0 ? t : e;
}
const ue = (e, t, n) => e + (t - e) * n, Mr = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Lp = [fs, qt, mn], Rp = (e) => Lp.find((t) => t.test(e));
function ga(e) {
  const t = Rp(e);
  if (!t)
    return rn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === mn && (n = Dp(n)), n;
}
const xa = (e, t) => {
  const n = ga(e), i = ga(t);
  if (!n || !i)
    return Wi(e, t);
  const r = { ...n };
  return (o) => (r.red = Mr(n.red, i.red, o), r.green = Mr(n.green, i.green, o), r.blue = Mr(n.blue, i.blue, o), r.alpha = ue(n.alpha, i.alpha, o), qt.transform(r));
}, hs = /* @__PURE__ */ new Set(["none", "hidden"]);
function Vp(e, t) {
  return hs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Fp(e, t) {
  return (n) => ue(e, t, n);
}
function yo(e) {
  return typeof e == "number" ? Fp : typeof e == "string" ? mo(e) ? Wi : Pe.test(e) ? xa : Op : Array.isArray(e) ? xu : typeof e == "object" ? Pe.test(e) ? xa : Ip : Wi;
}
function xu(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => yo(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Ip(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = yo(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function $p(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Op = (e, t) => {
  const n = Ye.createTransformer(t), i = Kn(e), r = Kn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? hs.has(e) && !r.values.length || hs.has(t) && !i.values.length ? Vp(e, t) : ri(xu($p(i, r), r.values), n) : (rn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Wi(e, t));
}, ya = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Bp(e, t) {
  const n = ya.exec(e);
  if (!n)
    return;
  const i = ya.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => wn(ue(o, s, a)) + r;
}
function bo(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return ue(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Bp(e, t);
    if (r)
      return r;
  }
  return yo(e)(e, t);
}
const zp = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ae.update(t, n),
    stop: () => St(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Ae.isProcessing ? Ae.timestamp : $e.now()
  };
}, yu = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, vo = 2e4;
function wo(e, t = 50, n = vo, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function bu(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(wo(i), vo);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ke(r)
  };
}
const xe = {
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
function ps(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const jp = 12;
function _p(e, t, n) {
  let i = n;
  for (let r = 1; r < jp; r++)
    i = i - e(i) / t(i);
  return i;
}
const Pr = 1e-3;
function Wp({ duration: e = xe.duration, bounce: t = xe.bounce, velocity: n = xe.velocity, mass: i = xe.mass }) {
  let r, o;
  rn(e <= /* @__PURE__ */ Ge(xe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = lt(xe.minDamping, xe.maxDamping, s), e = lt(xe.minDuration, xe.maxDuration, /* @__PURE__ */ Ke(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = ps(c, s), m = Math.exp(-f);
    return Pr - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), x = ps(c * c, s);
    return (-r(c) + Pr > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Pr + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = _p(r, o, a);
  if (e = /* @__PURE__ */ Ge(e), isNaN(l))
    return {
      stiffness: xe.stiffness,
      damping: xe.damping,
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
const vu = ["duration", "bounce"], wu = ["stiffness", "damping", "mass"];
function Ui(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Up(e) {
  let t = {
    velocity: xe.velocity,
    stiffness: xe.stiffness,
    damping: xe.damping,
    mass: xe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Ui(e, wu) && Ui(e, vu))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * lt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: xe.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Wp({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: xe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Yn(e = xe.visualDuration, t = xe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Up({
    ...n,
    velocity: -/* @__PURE__ */ Ke(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Ke(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, v = () => {
    const S = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (S ? xe.restSpeed.granular : xe.restSpeed.default), x.restDelta = n.restDelta || (S ? xe.restDelta.granular : xe.restDelta.default);
  };
  v();
  let w, N, k;
  if (h < 1) {
    const S = ps(p, h), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      T.A = (x.velocity + m * x.delta) / S, T.sinC = m * T.A + x.delta * S, T.cosC = m * x.delta - T.A * S;
    };
    const L = (b) => {
      b !== T.t && (T.t = b, T.env = Math.exp(-m * b), T.sin = Math.sin(S * b), T.cos = Math.cos(S * b));
    };
    w = (b) => (L(b), x.target - T.env * (T.A * T.sin + x.delta * T.cos)), N = (b) => (L(b), T.env * (T.sinC * T.sin + T.cosC * T.cos));
  } else if (h === 1) {
    w = (T) => x.target - Math.exp(-p * T) * (x.delta + (x.velocity + p * x.delta) * T);
    const S = { C: 0 };
    k = () => {
      S.C = x.velocity + p * x.delta;
    }, N = (T) => Math.exp(-p * T) * (p * S.C * T - x.velocity);
  } else {
    const S = p * Math.sqrt(h * h - 1);
    w = (L) => {
      const b = Math.exp(-m * L), O = Math.min(S * L, 300);
      return x.target - b * ((x.velocity + m * x.delta) * Math.sinh(O) + S * x.delta * Math.cosh(O)) / S;
    };
    const T = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      T.P = (x.velocity + m * x.delta) / S, T.sinh = m * T.P - x.delta * S, T.cosh = m * x.delta - T.P * S;
    }, N = (L) => {
      const b = Math.exp(-m * L), O = Math.min(S * L, 300);
      return b * (T.sinh * Math.sinh(O) + T.cosh * Math.cosh(O));
    };
  }
  k();
  const C = !Ui(n, wu) && Ui(n, vu), M = f && c || null, E = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (S, T) => {
      x.target = S[S.length - 1], x.delta = x.target - S[0], x.velocity = C ? 0 : -/* @__PURE__ */ Ke(T), n.restSpeed && n.restDelta || v(), E.calculatedDuration = M, o.done = !1, k();
    },
    velocity: (S) => /* @__PURE__ */ Ge(N(S)),
    next: (S) => {
      const T = w(S);
      if (f)
        o.done = S >= c;
      else {
        const L = /* @__PURE__ */ Ge(N(S));
        o.done = Math.abs(L) <= x.restSpeed && Math.abs(x.target - T) <= x.restDelta;
      }
      return o.value = o.done ? x.target : T, o;
    },
    toString: () => {
      const S = Math.min(wo(E), vo), T = yu((L) => E.next(S * L).value, S, 30);
      return S + "ms " + T;
    },
    toTransition: () => {
    }
  };
  return E;
}
Yn.applyToOptions = (e) => {
  const t = bu(e, 100, Yn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ge(t.duration), e.type = "keyframes", e;
};
function ms({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (S) => S < a || S > l, m = (S) => a === void 0 ? l : l === void 0 || Math.abs(a - S) < Math.abs(l - S) ? a : l;
  let x = n * t;
  const v = f + x, w = s === void 0 ? v : s(v);
  w !== v && (x = w - f);
  const N = (S) => -x * Math.exp(-S / i), k = (S) => {
    const T = N(S);
    h.done = Math.abs(T) <= c, h.value = h.done ? w : w + T;
  };
  let C, M;
  const E = (S) => {
    p(h.value) && (C = S, M = Yn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(S) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return E(0), {
    calculatedDuration: null,
    next: (S) => {
      let T = !1;
      return !M && C === void 0 && (T = !0, k(S), E(S)), C !== void 0 && S >= C ? M.next(S - C) : (!T && k(S), h);
    }
  };
}
function Hp(e, t, n) {
  const i = [], r = n || Ct.mix || bo, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || at : t;
      a = ri(l, a);
    }
    i.push(a);
  }
  return i;
}
function ku(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Qe(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Hp(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Nn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(lt(e[0], e[o - 1], d)) : c;
}
function Nu(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Nn(0, t, i);
    e.push(ue(n, 1, r));
  }
}
function Tu(e) {
  const t = [0];
  return Nu(t, e.length - 1), t;
}
function Gp(e, t) {
  return e.map((n) => n * t);
}
function qp(e, t) {
  return e.map(() => t || ru).splice(0, e.length - 1);
}
function gn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ su(i) ? i.map(fa) : fa(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Ct.mix || bo)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? lt(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Gp(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Tu(t),
    e
  ), a = ku(s, t, {
    ease: Array.isArray(r) ? r : qp(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Kp = 5;
function Yp(e, t, n) {
  const i = Math.max(t - Kp, 0);
  return /* @__PURE__ */ Xc(n - e(i), t - i);
}
function Xp(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Yp((i) => e.next(i).value, t, e.next(t).value);
}
const Qp = (e) => e !== null;
function ar(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Qp), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Zp = {
  decay: ms,
  inertia: ms,
  tween: gn,
  keyframes: gn,
  spring: Yn
};
function Cu(e) {
  typeof e.type == "string" && (e.type = Zp[e.type]);
}
function Su(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: $e.now(),
    frameTimestamp: Ae.timestamp,
    frameIsProcessing: Ae.isProcessing
  };
}
function Au(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Su("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Jp(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Su("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ko {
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
const em = (e) => e / 100;
class Hi extends ko {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== $e.now() && this.tick($e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Au(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Cu(t);
    const { type: n = gn, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || gn;
    process.env.NODE_ENV !== "production" && l !== gn && Qe(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== gn && typeof a[0] != "number" && (this.mixKeyframes = ri(em, bo(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = wo(c));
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
    let k = this.currentTime, C = i;
    if (f) {
      const T = Math.min(this.currentTime, r) / a;
      let L = Math.floor(T), b = T % 1;
      !b && T >= 1 && (b = 1), b === 1 && L--, L = Math.min(L, f + 1), L % 2 && (h === "reverse" ? (b = 1 - b, p && (b -= p / a)) : h === "mirror" && (C = s)), k = lt(0, 1, b) * a;
    }
    let M;
    N ? (this.delayState.value = d[0], M = this.delayState) : M = C.next(k), o && !N && (M.value = o(M.value));
    let { done: E } = M;
    !N && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const S = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return S && m !== ms && (M.value = ar(d, this.options, v, this.speed)), x && x(M.value), S && this.finish(), M;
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
    return /* @__PURE__ */ Ke(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ke(t);
  }
  get time() {
    return /* @__PURE__ */ Ke(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ge(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Xp(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime($e.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ke(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = zp, startTime: n } = this.options;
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
const tm = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function nm(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(go) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = tm.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const im = /\b([a-z-]*)\(.*?\)/gu, gs = {
  ...Ye,
  getAnimatableNone: (e) => {
    const t = e.match(im);
    return t ? t.map(nm).join(" ") : e;
  }
}, xs = {
  ...Ye,
  getAnimatableNone: (e) => {
    const t = Ye.parse(e);
    return Ye.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, ba = {
  ...An,
  transform: Math.round
}, ys = {
  rotate: kt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: kt,
  rotateX: kt,
  rotateY: kt,
  rotateZ: kt,
  scale: yi,
  scaleX: yi,
  scaleY: yi,
  scaleZ: yi,
  skew: kt,
  skewX: kt,
  skewY: kt,
  distance: _,
  translateX: _,
  translateY: _,
  translateZ: _,
  x: _,
  y: _,
  z: _,
  perspective: _,
  transformPerspective: _,
  opacity: qn,
  originX: pa,
  originY: pa,
  originZ: _
}, gt = {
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
  ...ys,
  zIndex: ba,
  // SVG
  fillOpacity: qn,
  strokeOpacity: qn,
  numOctaves: ba
}, rm = {
  ...gt,
  // Color props
  color: Pe,
  backgroundColor: Pe,
  outlineColor: Pe,
  fill: Pe,
  stroke: Pe,
  // Border props
  borderColor: Pe,
  borderTopColor: Pe,
  borderRightColor: Pe,
  borderBottomColor: Pe,
  borderLeftColor: Pe,
  filter: gs,
  WebkitFilter: gs,
  mask: xs,
  WebkitMask: xs
}, Mu = (e) => rm[e], sm = /* @__PURE__ */ new Set([gs, xs]);
function No(e, t) {
  let n = Mu(e);
  return sm.has(n) || (n = Ye), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function om(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Kt = (e) => e * 180 / Math.PI, bs = (e) => {
  const t = Kt(Math.atan2(e[1], e[0]));
  return vs(t);
}, am = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: bs,
  rotateZ: bs,
  skewX: (e) => Kt(Math.atan(e[1])),
  skewY: (e) => Kt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, vs = (e) => (e = e % 360, e < 0 && (e += 360), e), va = bs, wa = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ka = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), lm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: wa,
  scaleY: ka,
  scale: (e) => (wa(e) + ka(e)) / 2,
  rotateX: (e) => vs(Kt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => vs(Kt(Math.atan2(-e[2], e[0]))),
  rotateZ: va,
  rotate: va,
  skewX: (e) => Kt(Math.atan(e[4])),
  skewY: (e) => Kt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ws(e) {
  return e.includes("scale") ? 1 : 0;
}
function ks(e, t) {
  if (!e || e === "none")
    return ws(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = lm, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = am, r = a;
  }
  if (!r)
    return ws(t);
  const o = i[t], s = r[1].split(",").map(cm);
  return typeof o == "function" ? o(s) : s[o];
}
const Pu = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ks(n, t);
};
function cm(e) {
  return parseFloat(e.trim());
}
const It = [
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
], Pt = /* @__PURE__ */ new Set([...It, "pathRotation"]), Na = (e) => e === An || e === _, um = /* @__PURE__ */ new Set(["x", "y", "z"]), dm = It.filter((e) => !um.has(e));
function fm(e) {
  const t = [];
  return dm.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const hm = /* @__PURE__ */ new Set(["bottom", "right"]);
function Ta(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Yt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Ta(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Ta(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ks(e, "x"),
  y: ({ transform: e }) => ks(e, "y")
};
Yt.translateX = Yt.x;
Yt.translateY = Yt.y;
const Xt = /* @__PURE__ */ new Set();
let Ns = !1, Ts = !1, Cs = !1;
function Eu() {
  if (Ts) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Xt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), hm.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = fm(r);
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
  Ts = !1, Ns = !1, Xt.forEach((e) => e.complete(Cs)), Xt.clear();
}
function Du() {
  Xt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ts = !0);
  });
}
function pm() {
  Cs = !0, Du(), Eu(), Cs = !1;
}
function mm(e, t, n) {
  if (typeof e == "string") {
    if (lo(e) || uo(e))
      return parseFloat(e);
    if (!Ye.test(e) && Ye.test(n))
      return No(t, n);
  }
  return e ?? void 0;
}
class To {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Xt.add(this), Ns || (Ns = !0, ae.read(Du), ae.resolveKeyframes(Eu))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = mm(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    om(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Xt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Xt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Co = (e) => e.startsWith("--");
function Lu(e, t, n) {
  Co(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const gm = {};
function Ru(e, t) {
  const n = /* @__PURE__ */ Yc(e);
  return () => gm[t] ?? n();
}
const xm = /* @__PURE__ */ Ru(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Vu = /* @__PURE__ */ Ru(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), On = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Ca = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ On([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ On([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ On([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ On([0.33, 1.53, 0.69, 0.99])
};
function Fu(e, t) {
  if (e)
    return typeof e == "function" ? Vu() ? yu(e, t) : "ease-out" : /* @__PURE__ */ au(e) ? On(e) : Array.isArray(e) ? e.map((n) => Fu(n, t) || Ca.easeOut) : Ca[e];
}
function ym(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Fu(a, r);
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
function So(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function bm({ type: e, ...t }) {
  return So(e) && Vu() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Iu extends ko {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Qe(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = bm(t);
    this.animation = ym(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = ar(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Lu(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Au(this, t, c);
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
    return /* @__PURE__ */ Ke(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ke(t);
  }
  get time() {
    return /* @__PURE__ */ Ke(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ge(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && xm() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), at) : r(this);
  }
}
const $u = {
  anticipate: tu,
  backInOut: eu,
  circInOut: iu
};
function vm(e) {
  return e in $u;
}
function wm(e) {
  typeof e.ease == "string" && vm(e.ease) && (e.ease = $u[e.ease]);
}
const Er = 10;
class km extends Iu {
  constructor(t) {
    wm(t), Cu(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Hi({
      ...s,
      autoplay: !1
    }), l = Math.max(Er, $e.now() - this.startTime), c = lt(0, Er, l - Er), d = a.sample(l).value, { name: f } = this.options;
    o && f && Lu(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const Sa = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ye.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Nm(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Tm(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Sa(r, t), a = Sa(o, t);
  return !s || !a ? (s !== a && rn(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Nm(e) || (n === "spring" || So(n)) && i;
}
function Ss(e) {
  e.duration = 0, e.type = "keyframes";
}
const As = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Cm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Sm(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Cm.test(e[t]))
      return !0;
  return !1;
}
const Aa = /* @__PURE__ */ new Set([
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
]), Am = /* @__PURE__ */ Yc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Mm(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(As.has(n) || Aa.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Am() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (As.has(n) || Aa.has(n) && Sm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Pm = 40;
class Em extends ko {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = $e.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || To;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = $e.now();
    let f = !0;
    Tm(t, o, s, a) || (f = !1, (Ct.instantAnimations || !l) && d?.(ar(t, i, n)), t[0] = t[t.length - 1], Ss(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Pm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Mm(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new km(i);
      } catch {
        x = new Hi(i);
      }
    } else
      x = new Hi(i);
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
    return this._animation || (this.keyframeResolver?.resume(), pm()), this._animation;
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
class Dm {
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
    return Ma(this.animations, "duration");
  }
  get iterationDuration() {
    return Ma(this.animations, "iterationDuration");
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
function Ma(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Lm extends Dm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Ou(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Pa = 30, Rm = (e) => !isNaN(parseFloat(e)), zn = {
  current: void 0
};
class jn {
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
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = $e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Rm(this.current));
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
    return process.env.NODE_ENV !== "production" && or(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new _i())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new _i(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ae.read(() => {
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
    return zn.current && zn.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Pa)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Pa);
    return /* @__PURE__ */ Xc(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function At(e, t) {
  return new jn(e, t);
}
function Bu(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Ao(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Bu(n, e) : n;
}
const Vm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Fm = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Im = {
  type: "keyframes",
  duration: 0.8
}, $m = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Om = (e, { keyframes: t }) => t.length > 2 ? Im : Pt.has(e) ? e.startsWith("scale") ? Fm(t[1]) : Vm : $m, Bm = /* @__PURE__ */ new Set([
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
function zm(e) {
  for (const t in e)
    if (!Bm.has(t))
      return !0;
  return !1;
}
const lr = (e, t, n, i = {}, r, o) => (s) => {
  const a = Ao(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ge(l);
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
  zm(a) || Object.assign(d, Om(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ge(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ge(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Ss(d), d.delay === 0 && (f = !0)), (Ct.instantAnimations || Ct.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Ss(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = ar(d.keyframes, a);
    if (h !== void 0) {
      ae.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Hi(d) : new Em(d);
}, jm = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function _m(e) {
  const t = jm.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Wm = 4;
function zu(e, t, n = 1) {
  Qe(n <= Wm, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = _m(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return lo(s) ? parseFloat(s) : s;
  }
  return mo(r) ? zu(r, t, n + 1) : r;
}
function Ea(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Mo(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Ea(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Ea(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Qt(e, t, n) {
  const i = e.getProps();
  return Mo(i, t, n !== void 0 ? n : i.custom, e);
}
const Po = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...It
]), Ms = (e) => Array.isArray(e);
function Um(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, At(n));
}
function Hm(e) {
  return Ms(e) ? e[e.length - 1] || 0 : e;
}
function Gm(e, t) {
  const n = Qt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Hm(o[s]);
    Um(e, s, a);
  }
}
const De = (e) => !!(e && e.getVelocity);
function qm(e) {
  return !!(De(e) && e.add);
}
function Ps(e, t) {
  const n = e.getValue("willChange");
  if (qm(n))
    return n.add(t);
  if (!n && Ct.WillChange) {
    const i = new Ct.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function ai(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Km = "framerAppearId", ju = "data-" + ai(Km);
function _u(e) {
  return e.props[ju];
}
const Ym = typeof window < "u";
function Xm({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Wu(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Bu(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), v = a[m];
    if (v === void 0 || h && Xm(h, m))
      continue;
    const w = {
      delay: n,
      ...Ao(o || {}, m)
    };
    d && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(v) && v === N && !w.velocity) {
      ae.update(() => x.set(v));
      continue;
    }
    let k = !1;
    if (Ym && window.MotionHandoffAnimation) {
      const E = _u(e);
      if (E) {
        const S = window.MotionHandoffAnimation(E, m, ae);
        S !== null && (w.startTime = S, k = !0);
      }
    }
    Ps(e, m);
    const C = c ?? e.shouldReduceMotion;
    x.start(lr(m, x, v, C && Po.has(m) ? { type: !1 } : w, e, k));
    const M = x.animation;
    M && f.push(M);
  }
  if (s) {
    const m = () => ae.update(() => {
      s && Gm(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function Es(e, t, n = {}) {
  const i = Qt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Wu(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Qm(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Qm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Es(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Ou(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Zm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Es(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Es(e, t, n);
  else {
    const r = typeof t == "function" ? Qt(e, t, n.custom) : t;
    i = Promise.all(Wu(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Jm = {
  test: (e) => e === "auto",
  parse: (e) => e
}, eg = (e) => (t) => t.test(e), tg = [An, _, mt, kt, bp, yp, Jm], Da = (e) => tg.find(eg(e));
function ng(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || uo(e) : !0;
}
const ig = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function rg(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !ig.has(o) && Cp(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = No(n, r));
}
class Uu extends To {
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
      if (typeof f == "string" && (f = f.trim(), mo(f))) {
        const h = zu(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Po.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Da(r), a = Da(o), l = ha(r), c = ha(o);
    if (l !== c && Yt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Na(s) && Na(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Yt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || ng(t[r])) && i.push(r);
    i.length && rg(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Yt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Eo = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Do = [];
function sg(e) {
  Qe(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Hu(e), Do.unshift(e);
}
function Hu(e) {
  en(Do, e);
}
function og(e) {
  return Do.find((t) => t.test(e));
}
function Gu(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ae.update(() => d.set(c));
      continue;
    }
    d.start(lr(l, d, c, s && Po.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ae.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function qu(e, t, n, i, r) {
  return Gu((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = ag(l) ?? e.read(t, o, l), Qe(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = At(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function ag(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function kn(e) {
  return co(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Mn(e) {
  return co(e) && "ownerSVGElement" in e;
}
const Mt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Lo(e, t, n) {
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
class lg {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = ae.render) {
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
function Ro(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new lg(t);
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
const cg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, La = {};
function ug(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (La[s] || (La[s] = (cg[s] || s) + "(")) + Mt(a, ys[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Mt(r, ys.pathRotation) + ")"), t || "none";
}
const dg = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Dr = (e, t) => Mt(e.get(t)?.get(), gt[t]), Vo = (e, t, n, i) => {
  let r, o;
  if (Pt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => It.indexOf(a) - It.indexOf(l)));
    }
    t.get("transform") || (!kn(e) && !t.get("transformBox") && Vo(e, t, "transformBox", new jn("fill-box")), t.set("transform", new jn("none"), () => {
      e.style.transform = ug(t);
    })), o = t.get("transform");
  } else dg.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new jn(""), () => {
    const s = Dr(t, "originX") ?? "50%", a = Dr(t, "originY") ?? "50%", l = Dr(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Co(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Mt(i.get(), gt[n]);
  };
  return t.set(n, i, r, o);
}, fg = (e) => kn(e) || Mn(e), Ku = (e, t) => {
  if (Pt.has(t))
    return Pu(e, t);
  const n = getComputedStyle(e), i = Co(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, hg = /* @__PURE__ */ Ro(Vo, {
  test: fg,
  read: Ku
}), pg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, mg = It.length;
function gg(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < mg; s++) {
    const a = It[s], l = e[a];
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
      const d = Mt(l, gt[a]);
      if (!c) {
        r = !1;
        const f = pg[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Mt(o, gt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Fo(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Pt.has(l)) {
      s = !0;
      continue;
    } else if (uu(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Mt(c, gt[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = gg(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const xg = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, yg = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function bg(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? xg : yg;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Io = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Yu(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Fo(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Io)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && bg(f, r, o, s, !1);
}
function vg(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Ra = (e, t, n, i, r = n) => {
  const o = vg(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = ai(r));
  const s = gt[n] || gt[r], a = o ? () => {
    e[r] = Mt(i.get(), gt[n]);
  } : () => {
    const l = Mt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function wg(e, t, n, i) {
  return ae.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new jn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const kg = (e, t, n, i) => n.startsWith("path") ? wg(e, t, n, i) : n.startsWith("attr") ? Ra(e, t, n, i, Xu(n)) : (n in e.style ? Vo : Ra)(e, t, n, i), Ng = (e, t) => Pt.has(t) ? gt[t]?.default || 0 : Io.includes(t) ? Ku(e, t) : (t = Xu(t), e.getAttribute(ai(t)) ?? e.getAttribute(t) ?? void 0), Tg = /* @__PURE__ */ Ro(kg, {
  test: Mn,
  read: Ng
});
function Xu(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Qu({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Cg({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Sg(e, t) {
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
function Lr(e) {
  return e === void 0 || e === 1;
}
function Ds({ scale: e, scaleX: t, scaleY: n }) {
  return !Lr(e) || !Lr(t) || !Lr(n);
}
function Ht(e) {
  return Ds(e) || Zu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Zu(e) {
  return Va(e.x) || Va(e.y);
}
function Va(e) {
  return e && e !== "0%";
}
function Gi(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Fa(e, t, n, i, r) {
  return r !== void 0 && (e = Gi(e, r, i)), Gi(e, n, i) + t;
}
function Ls(e, t = 0, n = 1, i, r) {
  e.min = Fa(e.min, t, n, i, r), e.max = Fa(e.max, t, n, i, r);
}
function Ju(e, { x: t, y: n }) {
  Ls(e.x, t.translate, t.scale, t.originPoint), Ls(e.y, n.translate, n.scale, n.originPoint);
}
const Ia = 0.999999999999, $a = 1.0000000000001;
function Ag(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (ht(e.x, -o.scroll.offset.x), ht(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, Ju(e, s)), i && Ht(o.latestValues) && Di(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < $a && t.x > Ia && (t.x = 1), t.y < $a && t.y > Ia && (t.y = 1);
}
function ht(e, t) {
  e.min += t, e.max += t;
}
function Oa(e, t, n, i, r = 0.5) {
  const o = ue(e.min, e.max, r);
  Ls(e, t, n, o, i);
}
function Ba(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Di(e, t, n) {
  const i = n ?? e;
  Oa(e.x, Ba(t.x, i.x), t.scaleX, t.scale, t.originX), Oa(e.y, Ba(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function $o(e, t) {
  return Qu(Sg(e.getBoundingClientRect(), t));
}
function Mg(e, t, n) {
  const i = $o(e, n), { scroll: r } = t;
  return r && (ht(i.x, r.offset.x), ht(i.y, r.offset.y)), i;
}
const Pg = {}, Eg = (e) => Mn(e) ? Tg : hg;
class Dg {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Uu;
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
    return $o(this.current);
  }
  getProps() {
    return Pg;
  }
}
function Lg(e, t, n, i) {
  if (i)
    return Gu((o) => i.getValue(o, null), t, n, i);
  const r = Eg(e);
  return qu(r, e, t, n, new Dg(r, e));
}
const Rg = /* @__PURE__ */ Ro((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => co(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Oo } = /* @__PURE__ */ lu(queueMicrotask, !1), ot = {
  x: !1,
  y: !1
};
function ed() {
  return ot.x || ot.y;
}
function Vg(e) {
  return e === "x" || e === "y" ? ot[e] ? null : (ot[e] = !0, () => {
    ot[e] = !1;
  }) : ot.x || ot.y ? null : (ot.x = ot.y = !0, () => {
    ot.x = ot.y = !1;
  });
}
function td(e, t) {
  const n = Lo(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Fg(e) {
  return !(e.pointerType === "touch" || ed());
}
function Ig(e, t, n = {}) {
  const [i, r, o] = td(e, n);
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
      if (!Fg(v))
        return;
      l = !1;
      const w = t(s, v);
      typeof w == "function" && (c = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const nd = (e, t) => t ? e === t ? !0 : nd(e, t.parentElement) : !1, Bo = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, $g = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Og(e) {
  return $g.has(e.tagName) || e.isContentEditable === !0;
}
const Bg = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function zg(e) {
  return Bg.has(e.tagName) || e.isContentEditable === !0;
}
const Li = /* @__PURE__ */ new WeakSet();
function za(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Rr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const jg = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = za(() => {
    if (Li.has(n))
      return;
    Rr(n, "down");
    const r = za(() => {
      Rr(n, "up");
    }), o = () => Rr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ja(e) {
  return Bo(e) && !ed();
}
const _a = /* @__PURE__ */ new WeakSet();
function _g(e, t, n = {}) {
  const [i, r, o] = td(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!ja(a) || _a.has(a))
      return;
    Li.add(l), n.stopPropagation && _a.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), Li.has(l) && Li.delete(l), ja(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || nd(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), kn(a) && (a.addEventListener("focus", (c) => jg(c, r)), !Og(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Ri = /* @__PURE__ */ new WeakMap();
let Vi;
const id = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Mn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Wg = /* @__PURE__ */ id("inline", "width", "offsetWidth"), Ug = /* @__PURE__ */ id("block", "height", "offsetHeight");
function Hg({ target: e, borderBoxSize: t }) {
  Ri.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Wg(e, t);
      },
      get height() {
        return Ug(e, t);
      }
    });
  });
}
function Gg(e) {
  e.forEach(Hg);
}
function qg() {
  typeof ResizeObserver > "u" || (Vi = new ResizeObserver(Gg));
}
function Kg(e, t) {
  Vi || qg();
  const n = Lo(e);
  return n.forEach((i) => {
    let r = Ri.get(i);
    r || (r = /* @__PURE__ */ new Set(), Ri.set(i, r)), r.add(t), Vi?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Ri.get(i);
      r?.delete(t), r?.size || Vi?.unobserve(i);
    });
  };
}
const Fi = /* @__PURE__ */ new Set();
let xn;
function Yg() {
  xn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Fi.forEach((t) => t(e));
  }, window.addEventListener("resize", xn);
}
function Xg(e) {
  return Fi.add(e), xn || Yg(), () => {
    Fi.delete(e), !Fi.size && typeof xn == "function" && (window.removeEventListener("resize", xn), xn = void 0);
  };
}
function Wa(e, t) {
  return typeof e == "function" ? Xg(e) : Kg(e, t);
}
function Qg(e) {
  return Mn(e) && e.tagName === "svg";
}
function Zg(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = ku(r, o, s);
  return t ? a(i) : a;
}
const Ua = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), yn = () => ({
  x: Ua(),
  y: Ua()
}), Ha = () => ({ min: 0, max: 0 }), Se = () => ({
  x: Ha(),
  y: Ha()
}), rd = /* @__PURE__ */ new WeakMap();
function cr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Xn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const zo = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], qi = ["initial", ...zo];
function ur(e) {
  if (cr(e.animate))
    return !0;
  for (let t = 0; t < qi.length; t++)
    if (Xn(e[qi[t]]))
      return !0;
  return !1;
}
function sd(e) {
  return !!(ur(e) || e.variants);
}
function Jg(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (De(r))
      e.addValue(i, r);
    else if (De(o))
      e.addValue(i, At(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, At(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Ki = { current: null }, jo = { current: !1 }, e0 = typeof window < "u";
function od() {
  if (jo.current = !0, !!e0)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Ki.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Ki.current = !1;
}
const Ga = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Yi = {};
function ad(e) {
  Yi = e;
}
function t0() {
  return Yi;
}
class n0 {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = To, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = $e.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ae.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = ur(n), this.isVariantNode = sd(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && De(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, rd.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (jo.current || od(), this.shouldReduceMotion = Ki.current), process.env.NODE_ENV !== "production" && or(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), St(this.notifyUpdate), St(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && As.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Iu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ge(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Pt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && ae.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Yi) {
      const n = Yi[t];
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
    for (let i = 0; i < Ga.length; i++) {
      const r = Ga[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Jg(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = At(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (lo(i) || uo(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ye.test(i) && Ye.test(n) && (i = No(t, n))
    ), this.setBaseTarget(t, De(i) ? i.get() : i)), De(i) ? i.get() : i;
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
      const o = Mo(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !De(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new _i()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Oo.render(this.render);
  }
}
class ld extends n0 {
  constructor() {
    super(...arguments), this.KeyframeResolver = Uu;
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
    De(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class $t {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function cd(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function qa(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Ln = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (_.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = qa(e, t.target.x), i = qa(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, i0 = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ye.parse(e);
    if (r.length > 5)
      return i;
    const o = Ye.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = ue(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Rs = {
  borderRadius: {
    ...Ln,
    applyTo: [...Eo]
  },
  borderTopLeftRadius: Ln,
  borderTopRightRadius: Ln,
  borderBottomLeftRadius: Ln,
  borderBottomRightRadius: Ln,
  boxShadow: i0
};
function ud(e, { layout: t, layoutId: n }) {
  return Pt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Rs[e] || e === "opacity");
}
function _o(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (De(i[s]) || r && De(r[s]) || ud(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function r0(e) {
  return window.getComputedStyle(e);
}
class s0 extends ld {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = cd;
  }
  mount(t) {
    Qe(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Pt.has(n))
      return this.projection?.isProjecting ? ws(n) : Pu(t, n);
    {
      const i = r0(t), r = (uu(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return $o(t, n);
  }
  build(t, n, i) {
    Fo(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return _o(t, n, i);
  }
}
const dd = /* @__PURE__ */ new Set([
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
]), fd = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function o0(e, t, n, i) {
  cd(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(dd.has(r) ? r : ai(r), t.attrs[r]);
}
function hd(e, t, n) {
  const i = _o(e, t, n);
  for (const r in e)
    if (De(e[r]) || De(t[r])) {
      const o = It.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class a0 extends ld {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Se;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Pt.has(n)) {
      const i = Mu(n);
      return i && i.default || 0;
    }
    if (Io.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = dd.has(n) ? n : ai(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return hd(t, n, i);
  }
  build(t, n, i) {
    Yu(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    o0(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = fd(t.tagName), super.mount(t);
  }
}
const l0 = qi.length;
function pd(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? pd(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < l0; n++) {
    const i = qi[n], r = e.props[i];
    (Xn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function md(e, t) {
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
const c0 = [...zo].reverse(), u0 = zo.length;
function d0(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Zm(e, n, i)));
}
function f0(e) {
  let t = d0(e), n = Ka(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = Qt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = pd(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < u0; w++) {
      const N = c0[w], k = n[N], C = d[N] !== void 0 ? d[N] : f[N], M = Xn(C), E = N === c ? k.isActive : null;
      E === !1 && (x = w);
      let S = C === f[N] && C !== d[N] && M;
      if (S && (i || r) && e.manuallyAnimateOnMount && (S = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !C && !k.prevProp || // Or if the prop doesn't define an animation
      cr(C) || typeof C == "boolean")
        continue;
      if (N === "exit" && k.isActive && E !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const T = h0(k.prevProp, C);
      let L = T || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !S && M || // If we removed a higher-priority variant (i is in reverse order)
      w > x && M, b = !1;
      const O = Array.isArray(C) ? C : [C];
      let G = O.reduce(o(N), {});
      E === !1 && (G = {});
      const { prevResolvedValues: B = {} } = k, ee = {
        ...B,
        ...G
      }, W = (Q) => {
        L = !0, p.has(Q) && (b = !0, p.delete(Q)), k.needsAnimating[Q] = !0;
        const I = e.getValue(Q);
        I && (I.liveStyle = !1);
      };
      for (const Q in ee) {
        const I = G[Q], K = B[Q];
        if (m.hasOwnProperty(Q))
          continue;
        let se = !1;
        Ms(I) && Ms(K) ? se = !md(I, K) || T : se = I !== K, se ? I != null ? W(Q) : p.add(Q) : I !== void 0 && p.has(Q) ? W(Q) : k.protectedKeys[Q] = !0;
      }
      k.prevProp = C, k.prevResolvedValues = G, k.isActive && (m = { ...m, ...G }), (i || r) && e.blockInitialAnimation && (L = !1);
      const ie = S && T;
      L && (!ie || b) && h.push(...O.map((Q) => {
        const I = { type: N };
        if (typeof Q == "string" && (i || r) && !ie && e.manuallyAnimateOnMount && e.parent) {
          const { parent: K } = e, se = Qt(K, Q);
          if (K.enteringChildren && se) {
            const { delayChildren: ve } = se.transition || {};
            I.delay = Ou(K.enteringChildren, e, ve);
          }
        }
        return {
          animation: Q,
          options: I
        };
      }));
    }
    if (p.size) {
      const w = {};
      if (typeof d.initial != "boolean") {
        const N = Qt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (w.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), C = e.getValue(N);
        C && (C.liveStyle = !0), w[N] = k ?? null;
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
      n = Ka(), r = !0;
    }
  };
}
function h0(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !md(t, e) : !1;
}
function zt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Ka() {
  return {
    animate: zt(!0),
    whileInView: zt(),
    whileHover: zt(),
    whileTap: zt(),
    whileDrag: zt(),
    whileFocus: zt(),
    exit: zt()
  };
}
function Vs(e, t) {
  e.min = t.min, e.max = t.max;
}
function st(e, t) {
  Vs(e.x, t.x), Vs(e.y, t.y);
}
function Ya(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const gd = 1e-4, p0 = 1 - gd, m0 = 1 + gd, xd = 0.01, g0 = 0 - xd, x0 = 0 + xd;
function _e(e) {
  return e.max - e.min;
}
function y0(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Xa(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ue(t.min, t.max, e.origin), e.scale = _e(n) / _e(t), e.translate = ue(n.min, n.max, e.origin) - e.originPoint, (e.scale >= p0 && e.scale <= m0 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= g0 && e.translate <= x0 || isNaN(e.translate)) && (e.translate = 0);
}
function _n(e, t, n, i) {
  Xa(e.x, t.x, n.x, i ? i.originX : void 0), Xa(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Qa(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + _e(t);
}
function b0(e, t, n, i) {
  Qa(e.x, t.x, n.x, i?.x), Qa(e.y, t.y, n.y, i?.y);
}
function Za(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + _e(t);
}
function Xi(e, t, n, i) {
  Za(e.x, t.x, n.x, i?.x), Za(e.y, t.y, n.y, i?.y);
}
function Ja(e, t, n, i, r) {
  return e -= t, e = Gi(e, 1 / n, i), r !== void 0 && (e = Gi(e, 1 / r, i)), e;
}
function v0(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (mt.test(t) && (t = parseFloat(t), t = ue(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = ue(o.min, o.max, i);
  e === o && (a -= t), e.min = Ja(e.min, t, n, a, r), e.max = Ja(e.max, t, n, a, r);
}
function el(e, t, [n, i, r], o, s) {
  v0(e, t[n], t[i], t[r], t.scale, o, s);
}
const w0 = ["x", "scaleX", "originX"], k0 = ["y", "scaleY", "originY"];
function tl(e, t, n, i) {
  el(e.x, t, w0, n ? n.x : void 0, i ? i.x : void 0), el(e.y, t, k0, n ? n.y : void 0, i ? i.y : void 0);
}
function nl(e) {
  return e.translate === 0 && e.scale === 1;
}
function yd(e) {
  return nl(e.x) && nl(e.y);
}
function il(e, t) {
  return e.min === t.min && e.max === t.max;
}
function N0(e, t) {
  return il(e.x, t.x) && il(e.y, t.y);
}
function rl(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function bd(e, t) {
  return rl(e.x, t.x) && rl(e.y, t.y);
}
function sl(e) {
  return _e(e.x) / _e(e.y);
}
function ol(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function ft(e) {
  return [e("x"), e("y")];
}
function T0(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const C0 = Eo.length, al = (e) => typeof e == "string" ? parseFloat(e) : e, ll = (e) => typeof e == "number" || _.test(e);
function S0(e, t, n, i, r, o) {
  r ? (e.opacity = ue(0, n.opacity ?? 1, A0(i)), e.opacityExit = ue(t.opacity ?? 1, 0, M0(i))) : o && (e.opacity = ue(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < C0; s++) {
    const a = Eo[s];
    let l = cl(t, a), c = cl(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || ll(l) === ll(c) ? (e[a] = Math.max(ue(al(l), al(c), i), 0), (mt.test(c) || mt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ue(t.rotate || 0, n.rotate || 0, i));
}
function cl(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const A0 = /* @__PURE__ */ vd(0, 0.5, nu), M0 = /* @__PURE__ */ vd(0.5, 0.95, at);
function vd(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Nn(e, t, i));
}
function wd(e, t, n) {
  const i = De(e) ? e : At(e);
  return i.start(lr("", i, t, n)), i.animation;
}
function Qn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const P0 = (e, t) => e.depth - t.depth;
class E0 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ao(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    en(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(P0), this.isDirty = !1, this.children.forEach(t);
  }
}
function D0(e, t) {
  const n = $e.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (St(i), e(o - t));
  };
  return ae.setup(i, !0), () => St(i);
}
function Ii(e) {
  return De(e) ? e.get() : e;
}
class L0 {
  constructor() {
    this.members = [];
  }
  add(t) {
    ao(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (en(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (en(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const $i = {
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
}, Vr = ["", "X", "Y", "Z"], R0 = 1e3;
let V0 = 0;
function Fr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function kd(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = _u(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ae, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && kd(i);
}
function Nd({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = V0++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach($0), this.nodes.forEach(W0), this.nodes.forEach(U0), this.nodes.forEach(O0);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new E0());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new _i()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = Mn(s) && !Qg(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ae.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = D0(h, 250), $i.hasAnimatedSinceResize && ($i.hasAnimatedSinceResize = !1, this.nodes.forEach(fl)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Y0, { onLayoutAnimationStart: x, onLayoutAnimationComplete: v } = c.getProps(), w = !this.targetLayout || !bd(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...Ao(m, "layout"),
            onPlay: x,
            onComplete: v
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || fl(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), St(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(H0), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && kd(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(z0), this.nodes.forEach(ul);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(dl);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(j0), this.nodes.forEach(_0), this.nodes.forEach(F0), this.nodes.forEach(I0)) : this.nodes.forEach(dl), this.clearAllSnapshots();
      const a = $e.now();
      Ae.delta = lt(0, 1e3 / 60, a - Ae.timestamp), Ae.timestamp = a, Ae.isProcessing = !0, Cr.update.process(Ae), Cr.preRender.process(Ae), Cr.render.process(Ae), Ae.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Oo.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(B0), this.sharedNodes.forEach(G0);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ae.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ae.postRender(() => {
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
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Se()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !yd(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Ht(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), X0(l), {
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
        return Se();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Q0))) {
        const { scroll: c } = this.root;
        c && (ht(a.x, c.offset.x), ht(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = Se();
      if (st(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && st(a, s), ht(a.x, d.offset.x), ht(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || Se();
      st(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (ht(c.x, -f.scroll.offset.x), ht(c.y, -f.scroll.offset.y)), Ht(f.latestValues) && Di(c, f.latestValues, f.layout?.layoutBox);
      }
      return Ht(this.latestValues) && Di(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = Se();
      st(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Ht(c.latestValues))
          continue;
        let d;
        c.instance && (Ds(c.latestValues) && c.updateSnapshot(), d = Se(), st(d, c.measurePageBox())), tl(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return Ht(this.latestValues) && tl(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Ae.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Ae.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Se(), this.targetWithTransforms = Se()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), b0(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : st(this.target, this.layout.layoutBox), Ju(this.target, this.targetDelta)) : st(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ds(this.parent.latestValues) || Zu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Se(), this.relativeTargetOrigin = Se(), Xi(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), st(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Ae.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      st(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Ag(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = Se());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Ya(this.prevProjectionDelta.x, this.projectionDelta.x), Ya(this.prevProjectionDelta.y, this.projectionDelta.y)), _n(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !ol(this.projectionDelta.x, this.prevProjectionDelta.x) || !ol(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = yn(), this.projectionDelta = yn(), this.projectionDeltaWithTransform = yn();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = yn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Se(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, v = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(v && !N && this.options.crossfade === !0 && !this.path.some(K0));
      this.animationProgress = 0;
      let C;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (E) => {
        const S = E / 1e3, T = M?.(S);
        T ? (h.x.translate = T.x, h.x.scale = ue(s.x.scale, 1, S), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = T.y, h.y.scale = ue(s.y.scale, 1, S), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (hl(h.x, s.x, S), hl(h.y, s.y, S)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Xi(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), q0(this.relativeTarget, this.relativeTargetOrigin, p, S), C && N0(this.relativeTarget, C) && (this.isProjectionDirty = !1), C || (C = Se()), st(C, this.relativeTarget)), v && (this.animationValues = f, S0(f, d, this.latestValues, S, k, N)), T && T.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = T.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = S;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (St(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ae.update(() => {
        $i.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = At(0)), this.motionValue.jump(0, !1), this.currentAnimation = wd(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Jp(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(R0), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Td(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || Se();
          const f = _e(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = _e(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        st(a, d), Di(a, c), _n(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new L0()), this.sharedNodes.get(s).add(a);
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
      l.z && Fr("z", s, c, this.animationValues);
      for (let d = 0; d < Vr.length; d++)
        Fr(`rotate${Vr[d]}`, s, c, this.animationValues), Fr(`skew${Vr[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Ii(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Ii(a?.pointerEvents) || ""), this.hasProjected && !Ht(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = T0(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Rs) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: v, isCSSVariable: w } = Rs[m], N = f === "none" ? d[m] : x(d[m], c);
        if (v) {
          const k = v.length;
          for (let C = 0; C < k; C++)
            s[v[C]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Ii(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(ul), this.root.sharedNodes.clear();
    }
  };
}
function F0(e) {
  e.updateLayout();
}
function I0(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      ft((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = _e(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Vs(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Td(r, t.layoutBox, n) && ft((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = _e(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = yn();
    _n(s, n, t.layoutBox);
    const a = yn();
    o ? _n(a, e.applyTransform(i, !0), t.measuredBox) : _n(a, n, t.layoutBox);
    const l = !yd(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = Se();
          Xi(m, t.layoutBox, f.layoutBox, p);
          const x = Se();
          Xi(x, n, h.layoutBox, p), bd(m, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function $0(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function O0(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function B0(e) {
  e.clearSnapshot();
}
function ul(e) {
  e.clearMeasurements();
}
function z0(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function dl(e) {
  e.isLayoutDirty = !1;
}
function j0(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function _0(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function fl(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function W0(e) {
  e.resolveTargetDelta();
}
function U0(e) {
  e.calcProjection();
}
function H0(e) {
  e.resetSkewAndRotation();
}
function G0(e) {
  e.removeLeadSnapshot();
}
function hl(e, t, n) {
  e.translate = ue(t.translate, 0, n), e.scale = ue(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function pl(e, t, n, i) {
  e.min = ue(t.min, n.min, i), e.max = ue(t.max, n.max, i);
}
function q0(e, t, n, i) {
  pl(e.x, t.x, n.x, i), pl(e.y, t.y, n.y, i);
}
function K0(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Y0 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, ml = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), gl = ml("applewebkit/") && !ml("chrome/") ? Math.round : at;
function xl(e) {
  e.min = gl(e.min), e.max = gl(e.max);
}
function X0(e) {
  xl(e.x), xl(e.y);
}
function Td(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !y0(sl(t), sl(n), 0.2);
}
function Q0(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Z0 = Nd({
  attachResizeListener: (e, t) => Qn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Ir = {
  current: void 0
}, Cd = Nd({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Ir.current) {
      const e = new Z0({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Ir.current = e;
    }
    return Ir.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), dr = nn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function yl(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function J0(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = yl(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : yl(e[r], null);
        }
      };
  };
}
function ex(...e) {
  return ir.useCallback(J0(...e), e);
}
class tx extends ir.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (kn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = kn(i) && i.offsetWidth || 0, o = kn(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function nx({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Ze(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ee(dr), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = ex(a, d);
  return Xs(() => {
    const { width: h, height: p, top: m, left: x, right: v, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", C = n === "left" ? k ? `right: ${v}` : `left: ${x}` : k ? `left: ${x}` : `right: ${v}`, M = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const S = r ?? document.head;
    return S.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${C}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), S.contains(E) && S.removeChild(E);
    };
  }, [t]), u(tx, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : ir.cloneElement(e, { ref: f }) });
}
const ix = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = ni(rx), f = Ze(), h = V(n), p = V(i);
  Gn(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = Ne(() => (m = !1, {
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
  return o && m && (x = { ...x }), Ne(() => {
    d.forEach((v, w) => d.set(w, !1));
  }, [n]), ir.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(nx, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(ii.Provider, { value: x, children: e });
};
function rx() {
  return /* @__PURE__ */ new Map();
}
function Sd(e = !0) {
  const t = Ee(ii);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Ze();
  j(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = fe(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function sx() {
  return ox(Ee(ii));
}
function ox(e) {
  return e === null ? !0 : e.isPresent;
}
const bi = (e) => e.key || "";
function bl(e) {
  const t = [];
  return ch.forEach(e, (n) => {
    uh(n) && t.push(n);
  }), t;
}
const Le = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Sd(s), h = Ne(() => bl(e), [e]), p = s && !d ? [] : h.map(bi), m = V(!0), x = V(h), v = ni(() => /* @__PURE__ */ new Map()), w = V(/* @__PURE__ */ new Set()), [N, k] = F(h), [C, M] = F(h);
  Gn(() => {
    s && !d && !C.length && f?.();
  }, [d, s, C.length, f]), Gn(() => {
    m.current = !1, x.current = h;
    for (let T = 0; T < C.length; T++) {
      const L = bi(C[T]);
      p.includes(L) ? (v.delete(L), w.current.delete(L)) : v.get(L) !== !0 && v.set(L, !1);
    }
  }, [C, p.length, p.join("-")]);
  const E = [];
  if (h !== N) {
    let T = [...h], L = 0;
    for (const b of C) {
      const O = p.indexOf(bi(b));
      O === -1 ? (T.splice(L++, 0, b), E.push(b)) : L = O + E.length + 1;
    }
    return o === "wait" && E.length && (T = E), M(bl(T)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && C.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: S } = Ee(oo);
  return u(q, { children: C.map((T) => {
    const L = bi(T), b = s && !d ? !1 : h === C || p.includes(L), O = () => {
      if (w.current.has(L))
        return;
      if (v.has(L))
        w.current.add(L), v.set(L, !0);
      else
        return;
      let G = !0;
      v.forEach((B) => {
        B || (G = !1);
      }), G && (S?.(), M(x.current), s && f?.(), i && i());
    };
    return u(ix, { isPresent: b, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: b ? void 0 : O, anchorX: a, anchorY: l, children: T }, L);
  }) });
}, Ad = nn({ strict: !1 }), vl = {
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
let wl = !1;
function ax() {
  if (wl)
    return;
  const e = {};
  for (const t in vl)
    e[t] = {
      isEnabled: (n) => vl[t].some((i) => !!n[i])
    };
  ad(e), wl = !0;
}
function Md() {
  return ax(), t0();
}
function lx(e) {
  const t = Md();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  ad(t);
}
const fr = /* @__PURE__ */ nn({});
function cx(e, t) {
  if (ur(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Xn(n) ? n : void 0,
      animate: Xn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function ux(e) {
  const { initial: t, animate: n } = cx(e, Ee(fr));
  return Ne(() => ({ initial: t, animate: n }), [kl(t), kl(n)]);
}
function kl(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Wo = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Pd(e, t, n) {
  for (const i in t)
    !De(t[i]) && !ud(i, n) && (e[i] = t[i]);
}
function dx({ transformTemplate: e }, t) {
  return Ne(() => {
    const n = Wo();
    return Fo(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function fx(e, t) {
  const n = e.style || {}, i = {};
  return Pd(i, n, e), Object.assign(i, dx(e, t)), i;
}
function hx(e, t) {
  const n = {}, i = fx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Ed = () => ({
  ...Wo(),
  attrs: {}
});
function px(e, t, n, i) {
  const r = Ne(() => {
    const o = Ed();
    return Yu(o, t, fd(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Pd(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const mx = /* @__PURE__ */ new Set([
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
function Qi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || mx.has(e);
}
function gx(e, t) {
  return e.startsWith("on") ? !Qi(e) : t?.(e) ?? !Qi(e);
}
function xx(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || De(e[o]) || (gx(o, i) || n === !0 && Qi(o) || !t && !Qi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const yx = [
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
function Uo(e) {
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
      !!(yx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function bx(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Uo(e) ? px : hx)(t, i, r, e), d = xx(t, typeof e == "string", o, a), f = e !== Qs ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = Ne(() => De(h) ? h.get() : h, [h]);
  return dh(e, {
    ...f,
    children: p
  });
}
function vx({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: wx(n, i, r, e),
    renderState: t()
  };
}
function wx(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Ii(o[h]);
  let { initial: s, animate: a } = e;
  const l = ur(e), c = sd(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !cr(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = Mo(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: v, ...w } = m;
        for (const N in w) {
          let k = w[N];
          if (Array.isArray(k)) {
            const C = d ? k.length - 1 : 0;
            k = k[C];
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
const Dd = (e) => (t, n) => {
  const i = Ee(fr), r = Ee(ii), o = () => vx(e, t, i, r);
  return n ? o() : ni(o);
}, kx = /* @__PURE__ */ Dd({
  scrapeMotionValuesFromProps: _o,
  createRenderState: Wo
}), Nx = /* @__PURE__ */ Dd({
  scrapeMotionValuesFromProps: hd,
  createRenderState: Ed
}), Tx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Cx(e, t, n) {
  const i = V(n);
  Xs(() => {
    i.current = n;
  });
  const r = V(null);
  return fe((o) => {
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
const Ld = nn({});
function fn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Sx(e, t, n, i, r, o) {
  const { visualElement: s } = Ee(fr), a = Ee(Ad), l = Ee(ii), c = Ee(dr), d = c.reducedMotion, f = c.skipAnimations, h = V(null), p = V(!1);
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
  const m = h.current, x = Ee(Ld);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Ax(h.current, n, r, x);
  const v = V(!1);
  Xs(() => {
    m && v.current && m.update(n, l);
  });
  const w = n[ju], N = V(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return Gn(() => {
    p.current = !0, m && (v.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Ax(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Rd(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && fn(a),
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
function Rd(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Rd(e.parent);
}
function $r(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && lx(i);
  const o = n ? n === "svg" : Uo(e), s = o ? Nx : kx;
  function a(c, d) {
    let f;
    const h = {
      ...Ee(dr),
      ...c,
      layoutId: Mx(c)
    }, { isStatic: p, isValidProp: m } = h, x = ux(c), v = s(c, p);
    if (!p && typeof window < "u") {
      Px(h, i);
      const w = Ex(h);
      f = w.MeasureLayout, x.visualElement = Sx(e, v, h, r, w.ProjectionNode, o);
    }
    return g(fr.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, bx(e, c, Cx(v, x.visualElement, d), v, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Zs(a);
  return l[Tx] = e, l;
}
function Mx({ layoutId: e }) {
  const t = Ee(oo).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Px(e, t) {
  const n = Ee(Ad).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? rn(!1, i, "lazy-strict-mode") : Qe(!1, i, "lazy-strict-mode");
  }
}
function Ex(e) {
  const t = Md(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Dx(e, t) {
  if (typeof Proxy > "u")
    return $r;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => $r(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && or(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, $r(s, void 0, e, t)), n.get(s))
  });
}
const Lx = (e, t) => t.isSVG ?? Uo(e) ? new a0(t) : new s0(t, {
  allowProjection: e !== Qs
});
class Rx extends $t {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = f0(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    cr(t) && (this.unmountControls = t.subscribe(this.node));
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
let Vx = 0;
class Fx extends $t {
  constructor() {
    super(...arguments), this.id = Vx++, this.isExitComplete = !1;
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
          const a = Qt(this.node, o, s);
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
const Ix = {
  animation: {
    Feature: Rx
  },
  exit: {
    Feature: Fx
  }
};
function li(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const $x = (e) => (t) => Bo(t) && e(t, li(t));
function Wn(e, t, n, i) {
  return Qn(e, t, $x(n), i);
}
const Vd = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Nl = (e, t) => Math.abs(e - t);
function Ox(e, t) {
  const n = Nl(e.x, t.x), i = Nl(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Tl = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Fd {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = vi(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Or(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, v = Ox(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !v)
        return;
      const { point: w } = m, { timestamp: N } = Ae;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: C } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), C && C(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = vi(x, this.transformPagePoint), ae.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: v, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = Or(m.type === "pointercancel" ? this.lastMoveEventInfo : vi(x, this.transformPagePoint), this.history);
      this.startEvent && v && v(m, k), w && w(m, k);
    }, !Bo(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = li(t), c = vi(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Ae;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Or(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = ri(Wn(this.contextWindow, "pointermove", this.handlePointerMove, p), Wn(this.contextWindow, "pointerup", this.handlePointerUp, p), Wn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Tl.has(i.overflowX) || Tl.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), ae.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), St(this.updatePoint);
  }
}
function vi(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Cl(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Or({ point: e }, t) {
  return {
    point: e,
    delta: Cl(e, Id(t)),
    offset: Cl(e, Bx(t)),
    velocity: zx(t, 0.1)
  };
}
function Bx(e) {
  return e[0];
}
function Id(e) {
  return e[e.length - 1];
}
function zx(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Id(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ge(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ge(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ke(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function jx(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? ue(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? ue(n, e, i.max) : Math.min(e, n)), e;
}
function Sl(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function _x(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Sl(e.x, n, r),
    y: Sl(e.y, t, i)
  };
}
function Al(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Wx(e, t) {
  return {
    x: Al(e.x, t.x),
    y: Al(e.y, t.y)
  };
}
function Ux(e, t) {
  let n = 0.5;
  const i = _e(e), r = _e(t);
  return r > i ? n = /* @__PURE__ */ Nn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Nn(e.min, e.max - r, t.min)), lt(0, 1, n);
}
function Hx(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Fs = 0.35;
function Gx(e = Fs) {
  return e === !1 ? e = 0 : e === !0 && (e = Fs), {
    x: Ml(e, "left", "right"),
    y: Ml(e, "top", "bottom")
  };
}
function Ml(e, t, n) {
  return {
    min: Pl(e, t),
    max: Pl(e, n)
  };
}
function Pl(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const qx = /* @__PURE__ */ new WeakMap();
class Kx {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Se(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(li(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Vg(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), ft((w) => {
        let N = this.getAxisMotionValue(w).get() || 0;
        if (mt.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const C = k.layout.layoutBox[w];
            C && (N = _e(C) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[w] = N;
      }), x && ae.update(() => x(f, h), !1, !0), Ps(this.visualElement, "transform");
      const { animationState: v } = this.visualElement;
      v && v.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: v } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Xx(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), v && ae.update(() => v(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Fd(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Vd(this.visualElement),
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
    a && ae.postRender(() => a(i, r));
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
    if (!i || !wi(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = jx(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && fn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = _x(i.layoutBox, t) : this.constraints = !1, this.elastic = Gx(n), r !== this.constraints && !fn(t) && i && this.constraints && !this.hasMutatedConstraints && ft((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Hx(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !fn(t))
      return !1;
    const i = t.current;
    Qe(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Mg(i, r.root, this.visualElement.getTransformPagePoint());
    let s = Wx(r.layout.layoutBox, o);
    if (n) {
      const a = n(Cg(s));
      this.hasMutatedConstraints = !!a, a && (s = Qu(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = ft((d) => {
      if (!wi(d, n, this.currentDirection))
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
    return Ps(this.visualElement, t), i.start(lr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    ft((t) => this.getAxisMotionValue(t).stop());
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
    ft((n) => {
      const { drag: i } = this.getProps();
      if (!wi(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - ue(s, a, 0.5) + l);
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
    if (!fn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    ft((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = Ux({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), ft((s) => {
      if (!wi(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(ue(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    qx.set(this.visualElement, this);
    const t = this.visualElement.current, n = Wn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && zg(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      fn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Yx(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ae.read(r);
    const a = Qn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (ft((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Fs, dragMomentum: a = !0 } = t;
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
function El(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Yx(e, t, n) {
  const i = Wa(e, El(n)), r = Wa(t, El(n));
  return () => {
    i(), r();
  };
}
function wi(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Xx(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Qx extends $t {
  constructor(t) {
    super(t), this.removeGroupControls = at, this.removeListeners = at, this.controls = new Kx(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || at;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Br = (e) => (t, n) => {
  e && ae.update(() => e(t, n), !1, !0);
};
class Zx extends $t {
  constructor() {
    super(...arguments), this.removePointerDownListener = at;
  }
  onPointerDown(t) {
    this.session = new Fd(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Vd(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Br(t),
      onStart: Br(n),
      onMove: Br(i),
      onEnd: (o, s) => {
        delete this.session, r && ae.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Wn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let zr = !1;
class Jx extends fh {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), zr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), $i.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), zr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ae.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Oo.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    zr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function $d(e) {
  const [t, n] = Sd(), i = Ee(oo);
  return u(Jx, { ...e, layoutGroup: i, switchLayoutGroup: Ee(Ld), isPresent: t, safeToRemove: n });
}
const e1 = {
  pan: {
    Feature: Zx
  },
  drag: {
    Feature: Qx,
    ProjectionNode: Cd,
    MeasureLayout: $d
  }
};
function Dl(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ae.postRender(() => o(t, li(t)));
}
class t1 extends $t {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Ig(t, (n, i) => (Dl(this.node, i, "Start"), (r) => Dl(this.node, r, "End"))));
  }
  unmount() {
  }
}
class n1 extends $t {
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
    this.unmount = ri(Qn(this.node.current, "focus", () => this.onFocus()), Qn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ll(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ae.postRender(() => o(t, li(t)));
}
class i1 extends $t {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = _g(t, (r, o) => (Ll(this.node, o, "Start"), (s, { success: a }) => Ll(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Is = /* @__PURE__ */ new WeakMap(), jr = /* @__PURE__ */ new WeakMap(), r1 = (e) => {
  const t = Is.get(e.target);
  t && t(e);
}, s1 = (e) => {
  e.forEach(r1);
};
function o1({ root: e, ...t }) {
  const n = e || document;
  jr.has(n) || jr.set(n, {});
  const i = jr.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(s1, { root: e, ...t })), i[r];
}
function a1(e, t, n) {
  const i = o1(t);
  return Is.set(e, n), i.observe(e), () => {
    Is.delete(e), i.unobserve(e);
  };
}
const l1 = {
  some: 0,
  all: 1
};
class c1 extends $t {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : l1[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = a1(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(u1(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function u1({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const d1 = {
  inView: {
    Feature: c1
  },
  tap: {
    Feature: i1
  },
  focus: {
    Feature: n1
  },
  hover: {
    Feature: t1
  }
}, f1 = {
  layout: {
    ProjectionNode: Cd,
    MeasureLayout: $d
  }
}, h1 = {
  ...Ix,
  ...d1,
  ...e1,
  ...f1
}, p1 = /* @__PURE__ */ Dx(h1, Lx);
function Od(e) {
  const t = ni(() => At(e)), { isStatic: n } = Ee(dr);
  if (n) {
    const [, i] = F(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function Bd(e, t) {
  const n = Od(t()), i = () => n.set(t());
  return i(), Gn(() => {
    const r = () => ae.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), St(i);
    };
  }), n;
}
function m1(e) {
  zn.current = [], e();
  const t = Bd(zn.current, e);
  return zn.current = void 0, t;
}
function g1(e, t, n, i) {
  if (typeof e == "function")
    return m1(e);
  const o = typeof t == "function" ? t : Zg(t, n, i), s = Array.isArray(e) ? Rl(e, o) : Rl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Rl(e, t) {
  const n = ni(() => []);
  return Bd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function he() {
  !jo.current && od();
  const [e] = F(Ki.current);
  return process.env.NODE_ENV !== "production" && or(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Ho(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function zd(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Ho(t) ? Lo(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function x1(e, t, n) {
  return e * (t + 1) + n * t;
}
function Vl(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function y1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (en(e, r), i--);
  }
}
function b1(e, t, n, i, r, o) {
  y1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: ue(r, o, i[s]),
      easing: /* @__PURE__ */ ou(n, s)
    });
}
function v1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function w1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const k1 = "easeInOut", _r = 20;
function N1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Vl(f, m.at, d, c));
      continue;
    }
    let [x, v, w = {}] = m;
    w.at !== void 0 && (f = Vl(f, w.at, d, c));
    let N = 0;
    const k = (C, M, E, S = 0, T = 0) => {
      const L = T1(C), { delay: b = 0, times: O = Tu(L), type: G = t.type || "keyframes", repeat: B, repeatType: ee, repeatDelay: W = 0, ...ie } = M;
      let { ease: te = t.ease || "easeOut", duration: Q } = M;
      const I = typeof b == "function" ? b(S, T) : b, K = L.length, se = So(G) ? G : r?.[G || "keyframes"];
      if (K <= 2 && se) {
        let we = 100;
        if (K === 2 && A1(L)) {
          const re = L[1] - L[0];
          we = Math.abs(re);
        }
        const pe = {
          ...t,
          ...ie
        };
        Q !== void 0 && (pe.duration = /* @__PURE__ */ Ge(Q));
        const z = bu(pe, we, se);
        te = z.ease, Q = z.duration;
      }
      Q ?? (Q = o);
      const ve = f + I;
      O.length === 1 && O[0] === 0 && (O[1] = 1);
      const Je = O.length - L.length;
      if (Je > 0 && Nu(O, Je), L.length === 1 && L.unshift(null), B && rn(B < _r, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${_r} or apply repeat at the sequence level instead.`), B && B < _r) {
        const we = Q > 0 ? W / Q : 0;
        Q = x1(Q, B, W);
        const pe = [...L], z = [...O];
        te = Array.isArray(te) ? [...te] : [te];
        const re = [...te], be = ee === "reverse" || ee === "mirror";
        let P = pe, Z = re;
        be && (P = [...pe].reverse(), ee === "reverse" && (Z = [...re].reverse().map((y) => typeof y == "function" ? /* @__PURE__ */ fo(y) : y)));
        for (let y = 0; y < B; y++) {
          const R = be && y % 2 === 0, D = R ? P : pe, J = R ? Z : re, le = (y + 1) * (1 + we);
          we > 0 && (L.push(L[L.length - 1]), O.push(le), te.push("linear")), L.push(...D);
          for (let ne = 0; ne < D.length; ne++)
            O.push(z[ne] + le), te.push(ne === 0 ? "linear" : /* @__PURE__ */ ou(J, ne - 1));
        }
        v1(O, B, we);
      }
      const Te = ve + Q;
      b1(E, L, te, O, ve, Te), N = Math.max(I + Q, N), h = Math.max(Te, h);
    };
    if (De(x)) {
      const C = Fl(x, a);
      k(v, w, Il("default", C));
    } else {
      const C = zd(x, v, i, l), M = C.length;
      for (let E = 0; E < M; E++) {
        v = v, w = w;
        const S = C[E], T = Fl(S, a);
        for (const L in v)
          k(v[L], C1(w, L), Il(L, T), E, M);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const v = p[x];
      v.sort(w1);
      const w = [], N = [], k = [];
      for (let S = 0; S < v.length; S++) {
        const { at: T, value: L, easing: b } = v[S];
        w.push(L), N.push(/* @__PURE__ */ Nn(0, h, T)), k.push(b || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(k1)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const C = s.get(m);
      C.keyframes[x] = w;
      const { type: M, ...E } = t;
      C.transition[x] = {
        ...E,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function Fl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Il(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function T1(e) {
  return Array.isArray(e) ? e : [e];
}
function C1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const S1 = (e) => typeof e == "number", A1 = (e) => e.every(S1);
function M1(e, t) {
  return De(e) || typeof e == "number" || typeof e == "string" && !Ho(t);
}
function jd(e, t, n, i) {
  const r = [];
  if (M1(e, t))
    r.push(wd(e, Ho(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = zd(e, t, i), s = o.length;
    Qe(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Lg(l, t, c, rd.get(l))) : r.push(...qu(og(l) ?? Rg, l, t, c));
    }
  }
  return r;
}
function P1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = At(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return N1(r, t, n, { spring: Yn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...jd(l, s, a));
  }), i;
}
function E1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function D1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), E1(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = P1(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = jd(o, s, { ...d, ...p }, t);
    }
    const f = new Lm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      en(t.animations, f);
    })), f;
  }
  return r;
}
const Wr = Object.assign(D1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: sg,
  removeEffect: Hu
}), Y = p1;
function Zn(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function o5(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function _d(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ci(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : _d(t);
}
function Wd(e, t = Date.now()) {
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
function L1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function a5(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function oe(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const R1 = typeof window > "u" ? j : tt, V1 = de.out;
function Go(e) {
  const t = V(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), R1(() => {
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
    transition: { duration: c ? 0 : X.settle, ease: V1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const F1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Zi(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function I1({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  j(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: ci(r) });
}
function Ud({ open: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u(
    Y.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : X.tick, ease: de.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function Hd({ open: e, id: t, className: n, children: i }) {
  const r = Go(e);
  return /* @__PURE__ */ u(Y.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function $1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Zi(e, Date.now()))} seconds`;
  const n = Zi(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Gd({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ze(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: $(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: F1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("text-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(I1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: ci(Zi(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Ud, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: $1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(Hd, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function O1(e) {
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
function B1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = Ze();
  j(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Zi(a, Date.now()), 0);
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
          /* @__PURE__ */ g("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            ci(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Ud, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Hd, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Gd, { step: s }, s.id)) })
  ] });
}
function z1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: O1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(B1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Gd, { step: n.step }, n.step.id)
  ) });
}
function j1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: $("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function _1({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(q, { children: ci(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function l5({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? Zn(e.revision) : null,
    n ? /* @__PURE__ */ u(_1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? _d(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(z1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(j1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function $l(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Jn = pr(/[A-Za-z]/), qo = pr(/[\dA-Za-z]/);
function W1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function bn(e) {
  return e !== null && e < -2;
}
function qe(e) {
  return e !== null && (e < 0 || e === 32);
}
function Nt(e) {
  return e === -2 || e === -1 || e === 32;
}
const hr = pr(new RegExp("\\p{P}|\\p{S}", "u")), tn = pr(/\s/);
function pr(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function U1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const mr = (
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
      return K1;
    if (typeof e == "function")
      return gr(e);
    if (typeof e == "object")
      return Array.isArray(e) ? H1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        G1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return q1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function H1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = mr(e[n]);
  return gr(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function G1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return gr(n);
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
function q1(e) {
  return gr(t);
  function t(n) {
    return n && n.type === e;
  }
}
function gr(e) {
  return t;
  function t(n, i, r) {
    return !!(Y1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function K1() {
  return !0;
}
function Y1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const qd = [], X1 = !0, Un = !1, $s = "skip";
function Kd(e, t, n, i) {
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
  const c = mr(o), d = r ? 1 : -1;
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
      let N = qd;
      if (a && w && (N = Ol(a(h, m, p)), N[0] === Un))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== $s) {
          let C = (r ? -1 : k.children.length) + d;
          const M = [...m, k];
          for (; C > -1 && C < k.children.length; ) {
            const E = k.children[C], S = f(E, C, M)();
            if (S[0] === Un)
              return S;
            C = typeof S[1] == "number" ? S[1] : C + d;
          }
        }
      }
      if (l && w) {
        const k = Ol(l(h, m, p));
        if (k[0] === $s)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Un || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function Ol(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [X1, e] : e == null ? qd : [e];
}
function Q1(e, t, n) {
  const r = mr((n || {}).ignore || []), o = Z1(t);
  let s = -1;
  for (; ++s < o.length; )
    Kd(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return $s;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, v = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const C = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let E = m(...N, M);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        p.lastIndex = C + 1;
      else {
        if (x !== C && k({ type: "text", value: c.value.slice(x, C) }), Array.isArray(E))
          for (const S of E) k(S);
        else E && k(E);
        x = C + N[0].length, v = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return v ? (x < c.value.length && k({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...w)) : w = [c], f + w.length;
    function k(C) {
      const M = w[w.length - 1];
      M && M.type === "text" && C.type === "text" ? M.value += C.value : w.push(C);
    }
  }
}
function Z1(e) {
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
    t.push([J1(r[0]), ey(r[1])]);
  }
  return t;
}
function J1(e) {
  return typeof e == "string" ? new RegExp(U1(e), "g") : e;
}
function ey(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Ur = "phrasing", Hr = ["autolink", "link", "image", "label"];
function ty() {
  return {
    transforms: [ly],
    enter: {
      literalAutolink: iy,
      literalAutolinkEmail: Gr,
      literalAutolinkHttp: Gr,
      literalAutolinkWww: Gr
    },
    exit: {
      literalAutolink: ay,
      literalAutolinkEmail: oy,
      literalAutolinkHttp: ry,
      literalAutolinkWww: sy
    }
  };
}
function ny() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Ur,
        notInConstruct: Hr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Ur,
        notInConstruct: Hr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Ur,
        notInConstruct: Hr
      }
    ]
  };
}
function iy(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Gr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function ry(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function sy(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function oy(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function ay(e) {
  this.exit(e);
}
function ly(e) {
  Q1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, cy],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, uy]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function cy(e, t, n, i, r) {
  let o = "";
  if (!Yd(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !dy(n)))
    return !1;
  const s = fy(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function uy(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Yd(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function dy(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function fy(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = $l(e, "(");
  let o = $l(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Yd(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || tn(n) || hr(n)) && (!t || n !== 47);
}
function ui(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Xd.peek = wy;
function hy() {
  this.buffer();
}
function py(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function my() {
  this.buffer();
}
function gy(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function xy(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ui(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function yy(e) {
  this.exit(e);
}
function by(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ui(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function vy(e) {
  this.exit(e);
}
function wy() {
  return "[";
}
function Xd(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function ky() {
  return {
    enter: {
      gfmFootnoteCallString: hy,
      gfmFootnoteCall: py,
      gfmFootnoteDefinitionLabelString: my,
      gfmFootnoteDefinition: gy
    },
    exit: {
      gfmFootnoteCallString: xy,
      gfmFootnoteCall: yy,
      gfmFootnoteDefinitionLabelString: by,
      gfmFootnoteDefinition: vy
    }
  };
}
function Ny(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Xd },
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
        t ? Qd : Ty
      )
    )), c(), l;
  }
}
function Ty(e, t, n) {
  return t === 0 ? e : Qd(e, t, n);
}
function Qd(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Cy = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ko.attention = Ey;
Ko.peek = Dy;
function Sy() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: My },
    exit: { strikethrough: Py }
  };
}
function Ay() {
  return {
    handlers: { delete: Ko },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Cy
      }
    ]
  };
}
function My(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Py(e) {
  this.exit(e);
}
function Ko(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function Ey() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Dy() {
  return "~";
}
function Ly(e) {
  return e.length;
}
function Ry(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Ly, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], v = [];
    let w = -1;
    for (e[d].length > c && (c = e[d].length); ++w < e[d].length; ) {
      const N = Vy(e[d][w]);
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
      o[f] = Bl(i[f]);
  else {
    const x = Bl(i);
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
      let C = "", M = "";
      if (n.alignDelimiters !== !1) {
        const E = l[f] - (v[f] || 0), S = o[f];
        if (S === 114)
          C = " ".repeat(E);
        else if (S === 99) {
          const T = E / 2;
          E % 2 ? (C = " ".repeat(T + 0.5), M = " ".repeat(T - 0.5)) : (C = " ".repeat(T), M = C);
        } else
          M = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(C), N.push(k), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function Vy(e) {
  return e == null ? "" : String(e);
}
function Bl(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Fy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    Iy
  );
  return r(), s;
}
function Iy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function $y(e, t) {
  return zl(e, t.inConstruct, !0) && !zl(e, t.notInConstruct, !1);
}
function zl(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function jl(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && $y(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Oy(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function By(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function zy(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function jy(e, t, n, i) {
  const r = zy(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (By(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, _y);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Oy(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function _y(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Yo(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Wy(e, t, n, i) {
  const r = Yo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function Uy(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function ei(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Ji(e) {
  if (e === null || qe(e) || tn(e))
    return 1;
  if (hr(e))
    return 2;
}
function er(e, t, n) {
  const i = Ji(e), r = Ji(t);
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
Zd.peek = Hy;
function Zd(e, t, n, i) {
  const r = Uy(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = er(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = ei(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = er(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ei(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Hy(e, t, n) {
  return n.options.emphasis || "*";
}
function Jd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Kd(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const Gy = {};
function Xo(e, t) {
  const n = Gy, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return ef(e, i, r);
}
function ef(e, t, n) {
  if (qy(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return _l(e.children, t, n);
  }
  return Array.isArray(e) ? _l(e, t, n) : "";
}
function _l(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = ef(e[r], t, n);
  return i.join("");
}
function qy(e) {
  return !!(e && typeof e == "object");
}
function Ky(e, t) {
  let n = !1;
  return Jd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Un;
  }), !!((!e.depth || e.depth < 3) && Xo(e) && (t.options.setext || n));
}
function Yy(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Ky(e, n)) {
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
  return /^[\t ]/.test(c) && (c = ei(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
tf.peek = Xy;
function tf(e) {
  return e.value || "";
}
function Xy() {
  return "<";
}
nf.peek = Qy;
function nf(e, t, n, i) {
  const r = Yo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Qy() {
  return "!";
}
rf.peek = Zy;
function rf(e, t, n, i) {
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
function Zy() {
  return "!";
}
sf.peek = Jy;
function sf(e, t, n) {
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
function Jy() {
  return "`";
}
function of(e, t) {
  const n = Xo(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
af.peek = eb;
function af(e, t, n, i) {
  const r = Yo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (of(e, n)) {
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
function eb(e, t, n) {
  return of(e, n) ? "<" : "[";
}
lf.peek = tb;
function lf(e, t, n, i) {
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
function tb() {
  return "[";
}
function Qo(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function nb(e) {
  const t = Qo(e), n = e.options.bulletOther;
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
function ib(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function cf(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function rb(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? ib(n) : Qo(n);
  const a = e.ordered ? s === "." ? ")" : "." : nb(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), cf(n) === s && d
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
function sb(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function ob(e, t, n, i) {
  const r = sb(n);
  let o = n.bulletCurrent || Qo(n);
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
function ab(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const lb = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  mr([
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
function cb(e, t, n, i) {
  return (e.children.some(function(s) {
    return lb(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function ub(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
uf.peek = db;
function uf(e, t, n, i) {
  const r = ub(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = er(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = ei(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = er(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ei(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function db(e, t, n) {
  return n.options.strong || "*";
}
function fb(e, t, n, i) {
  return n.safe(e.value, i);
}
function hb(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function pb(e, t, n) {
  const i = (cf(n) + (n.options.ruleSpaces ? " " : "")).repeat(hb(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Os = {
  blockquote: Fy,
  break: jl,
  code: jy,
  definition: Wy,
  emphasis: Zd,
  hardBreak: jl,
  heading: Yy,
  html: tf,
  image: nf,
  imageReference: rf,
  inlineCode: sf,
  link: af,
  linkReference: lf,
  list: rb,
  listItem: ob,
  paragraph: ab,
  root: cb,
  strong: uf,
  text: fb,
  thematicBreak: pb
};
function mb() {
  return {
    enter: {
      table: gb,
      tableData: Wl,
      tableHeader: Wl,
      tableRow: yb
    },
    exit: {
      codeText: bb,
      table: xb,
      tableData: qr,
      tableHeader: qr,
      tableRow: qr
    }
  };
}
function gb(e) {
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
function xb(e) {
  this.exit(e), this.data.inTable = void 0;
}
function yb(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function qr(e) {
  this.exit(e);
}
function Wl(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function bb(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, vb));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function vb(e, t) {
  return t === "|" ? t : e;
}
function wb(e) {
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
    join: [kb],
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
      let k = p.align ? p.align.length : 0, C = -1;
      if (!k)
        for (; ++C < w.length; )
          w[C].length > k && (k = w[C].length);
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
    return Ry(p, {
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
    const v = Os.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return v;
    const w = [];
    let N = 0, k = v.indexOf("|");
    for (; k !== -1; ) {
      let C = k;
      for (; C > N && v.charCodeAt(C - 1) === 92; )
        C--;
      w.push(v.slice(N, k)), (k - C) % 2 === 0 && w.push("\\"), N = k, k = v.indexOf("|", k + 1);
    }
    return w.push(v.slice(N)), w.join("");
  }
}
function kb(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Nb(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Nb(e, t) {
  let n = !1;
  return Jd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Un;
  }), !!((!e.depth || e.depth < 3) && Xo(e) && (t.options.setext || n));
}
function Tb() {
  return {
    exit: {
      taskListCheckValueChecked: Ul,
      taskListCheckValueUnchecked: Ul,
      paragraph: Sb
    }
  };
}
function Cb() {
  return {
    handlers: { paragraph: Ab },
    join: [Mb]
  };
}
function Ul(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Sb(e) {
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
function Ab(e, t, n, i) {
  if (!t || t.type !== "listItem" || df(t) !== e)
    return Os.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Os.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Mb(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = df(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function df(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Pb() {
  return [
    ty(),
    ky(),
    Sy(),
    mb(),
    Tb()
  ];
}
function Eb(e) {
  return {
    extensions: [
      ny(),
      Ny(e),
      Ay(),
      wb(e),
      Cb()
    ]
  };
}
function Oi(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Hl = {}.hasOwnProperty;
function Db(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Lb(t, e[n]);
  return t;
}
function Lb(e, t) {
  let n;
  for (n in t) {
    const r = (Hl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Hl.call(r, s) || (r[s] = []);
        const a = o[s];
        Rb(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Rb(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Oi(e, 0, 0, i);
}
const Vb = {
  tokenize: zb,
  partial: !0
}, ff = {
  tokenize: jb,
  partial: !0
}, hf = {
  tokenize: _b,
  partial: !0
}, pf = {
  tokenize: Wb,
  partial: !0
}, Fb = {
  tokenize: Ub,
  partial: !0
}, mf = {
  name: "wwwAutolink",
  tokenize: Ob,
  previous: xf
}, gf = {
  name: "protocolAutolink",
  tokenize: Bb,
  previous: yf
}, Et = {
  name: "emailAutolink",
  tokenize: $b,
  previous: bf
}, xt = {};
function Ib() {
  return {
    text: xt
  };
}
let jt = 48;
for (; jt < 123; )
  xt[jt] = Et, jt++, jt === 58 ? jt = 65 : jt === 91 && (jt = 97);
xt[43] = Et;
xt[45] = Et;
xt[46] = Et;
xt[95] = Et;
xt[72] = [Et, gf];
xt[104] = [Et, gf];
xt[87] = [Et, mf];
xt[119] = [Et, mf];
function $b(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Bs(f) || !bf.call(i, i.previous) || Zo(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Bs(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Fb, d, c)(f) : f === 45 || f === 95 || qo(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && Jn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Ob(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !xf.call(i, i.previous) || Zo(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Vb, e.attempt(ff, e.attempt(hf, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Bb(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && yf.call(i, i.previous) && !Zo(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Jn(f) && r.length < 5)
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
    return f === null || W1(f) || qe(f) || tn(f) || hr(f) ? n(f) : e.attempt(ff, e.attempt(hf, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function zb(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function jb(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(pf, l, a)(c) : c === null || qe(c) || tn(c) || c !== 45 && hr(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function _b(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(pf, t, o)(s) : s === null || qe(s) || tn(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Wb(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || qe(a) || tn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || qe(a) || tn(a) ? t(a) : i(a);
  }
  function o(a) {
    return Jn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Jn(a) ? (e.consume(a), s) : n(a);
  }
}
function Ub(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return qo(o) ? n(o) : t(o);
  }
}
function xf(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || qe(e);
}
function yf(e) {
  return !Jn(e);
}
function bf(e) {
  return !(e === 47 || Bs(e));
}
function Bs(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || qo(e);
}
function Zo(e) {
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
function Hb(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Tt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Nt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Nt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Gb = {
  partial: !0,
  tokenize: qb
};
function qb(e, t, n) {
  return i;
  function i(o) {
    return Nt(o) ? Tt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || bn(o) ? t(o) : n(o);
  }
}
const Kb = {
  tokenize: nv,
  partial: !0
};
function Yb() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Jb,
        continuation: {
          tokenize: ev
        },
        exit: tv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Zb
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Xb,
        resolveTo: Qb
      }
    }
  };
}
function Xb(e, t, n) {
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
    const c = ui(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Qb(e, t) {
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
function Zb(e, t, n) {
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
      f === null || f === 91 || qe(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(ui(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return qe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Jb(e, t, n) {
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
      m === null || m === 91 || qe(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = ui(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return qe(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Tt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function ev(e, t, n) {
  return e.check(Gb, t, e.attempt(Kb, t, n));
}
function tv(e) {
  e.exit("gfmFootnoteDefinition");
}
function nv(e, t, n) {
  const i = this;
  return Tt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function iv(e) {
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
            p && Oi(h, h.length, 0, Hb(p, s.slice(c + 1, l), a)), Oi(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Oi(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const x = Ji(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const v = s.exit("strikethroughSequenceTemporary"), w = Ji(m);
      return v._open = !w || w === 2 && !!x, v._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class rv {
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
function sv(e, t, n, i) {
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
function ov(e, t) {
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
function av() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: lv,
        resolveAll: cv
      }
    }
  };
}
function lv(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(b) {
    let O = i.events.length - 1;
    for (; O > -1; ) {
      const {
        type: ee
      } = i.events[O][1];
      if (ee === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ee === "linePrefix")
        O--;
      else
        break;
    }
    const G = O > -1 ? i.events[O][1].type : null, B = G === "tableHead" || G === "tableRow" ? E : l;
    return B === E && i.parser.lazy[i.now().line] ? n(b) : B(b);
  }
  function l(b) {
    return e.enter("tableHead"), e.enter("tableRow"), c(b);
  }
  function c(b) {
    return b === 124 || (s = !0, o += 1), d(b);
  }
  function d(b) {
    return b === null ? n(b) : bn(b) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(b), e.exit("lineEnding"), p) : n(b) : Nt(b) ? Tt(e, d, "whitespace")(b) : (o += 1, s && (s = !1, r += 1), b === 124 ? (e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(b)));
  }
  function f(b) {
    return b === null || b === 124 || qe(b) ? (e.exit("data"), d(b)) : (e.consume(b), b === 92 ? h : f);
  }
  function h(b) {
    return b === 92 || b === 124 ? (e.consume(b), f) : f(b);
  }
  function p(b) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(b) : (e.enter("tableDelimiterRow"), s = !1, Nt(b) ? Tt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(b) : m(b));
  }
  function m(b) {
    return b === 45 || b === 58 ? v(b) : b === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), x) : M(b);
  }
  function x(b) {
    return Nt(b) ? Tt(e, v, "whitespace")(b) : v(b);
  }
  function v(b) {
    return b === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), w) : b === 45 ? (o += 1, w(b)) : b === null || bn(b) ? C(b) : M(b);
  }
  function w(b) {
    return b === 45 ? (e.enter("tableDelimiterFiller"), N(b)) : M(b);
  }
  function N(b) {
    return b === 45 ? (e.consume(b), N) : b === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(b));
  }
  function k(b) {
    return Nt(b) ? Tt(e, C, "whitespace")(b) : C(b);
  }
  function C(b) {
    return b === 124 ? m(b) : b === null || bn(b) ? !s || r !== o ? M(b) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(b)) : M(b);
  }
  function M(b) {
    return n(b);
  }
  function E(b) {
    return e.enter("tableRow"), S(b);
  }
  function S(b) {
    return b === 124 ? (e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), S) : b === null || bn(b) ? (e.exit("tableRow"), t(b)) : Nt(b) ? Tt(e, S, "whitespace")(b) : (e.enter("data"), T(b));
  }
  function T(b) {
    return b === null || b === 124 || qe(b) ? (e.exit("data"), S(b)) : (e.consume(b), b === 92 ? L : T);
  }
  function L(b) {
    return b === 92 || b === 124 ? (e.consume(b), T) : T(b);
  }
}
function cv(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new rv();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Gl(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = ki(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = ki(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = ki(h, t, o, r, n, f)) : s[1] !== 0 && (f = ki(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Gl(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = ov(t.events, n));
  }
  return e;
}
function ki(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, hn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = hn(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = hn(t.events, n[2]), d = hn(t.events, n[3]), f = {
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
  return r !== void 0 && (o.end = Object.assign({}, hn(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Gl(e, t, n, i, r) {
  const o = [], s = hn(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function hn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const uv = {
  name: "tasklistCheck",
  tokenize: fv
};
function dv() {
  return {
    text: {
      91: uv
    }
  };
}
function fv(e, t, n) {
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
    return qe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return bn(l) ? t(l) : Nt(l) ? e.check({
      tokenize: hv
    }, t, n)(l) : n(l);
  }
}
function hv(e, t, n) {
  return Tt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function pv(e) {
  return Db([
    Ib(),
    Yb(),
    iv(e),
    av(),
    dv()
  ]);
}
const mv = {};
function gv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || mv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(pv(n)), o.push(Pb()), s.push(Eb(n));
}
const xv = ["img"], yv = {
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
}, bv = [gv];
function c5({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: $(t && "md-streaming"), children: /* @__PURE__ */ u(
    ph,
    {
      skipHtml: !0,
      remarkPlugins: bv,
      disallowedElements: xv,
      components: yv,
      children: e
    }
  ) });
}
const vv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function wv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function ql({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function u5({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            oe(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: oe(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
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
                oe(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = wv(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: oe(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: vv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ql, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ql, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: oe(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function kv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function d5({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = kv(e), c = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: oe(e.name) }),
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
        /* @__PURE__ */ u("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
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
function f5(e) {
  const t = /* @__PURE__ */ new Set();
  let n = [];
  for (const { id: i, role: r, payload: o } of e)
    if (r === "user") n = [];
    else if (o?.type === "designs") n.push({ id: i, part: o.part_name });
    else if (o?.tool === "write_part_source" || o?.tool === "edit_part_source") {
      if (o.type === "step" && o.step.status === "failed") continue;
      const s = o.type === "build" ? o.build.part_name : o.type === "step" ? o.step.object : null;
      for (const a of n) (!a.part || a.part === s) && t.add(a.id);
    }
  return t;
}
function h5({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ u("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ u("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ u(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink", children: [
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
const Nv = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Tv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ye = Zs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Nv[t],
        Tv[n],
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
function di({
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
      className: $(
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
const Cv = de.out;
function zs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Ze(), s = he(), a = V([]), [l, c] = F(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const v = (x + e.length) % e.length;
    a.current[v]?.focus();
  }, m = (x) => {
    x !== n && (Ft("toggle"), i(x));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || c(null);
      },
      className: $(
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
          className: $(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            v === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === f ? /* @__PURE__ */ u(
              Y.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : X.settle, ease: Cv },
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
const Sv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Av = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function p5(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function m5({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [d, f] = F(null), [h, p] = F(null), m = e.filter((E) => E.state !== "open"), x = e.find((E) => E.state === "open"), [v, w] = F(x?.id);
  if (x && v !== x.id && (w(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, k = h === x.id || !!i, C = async (E) => {
    if (!(!t || k)) {
      p(x.id), f(null);
      try {
        await t(x, E);
      } catch (S) {
        f(S instanceof Error ? S.message : String(S));
      } finally {
        p(null);
      }
    }
  }, M = (E) => {
    E.preventDefault(), r.trim() && C({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${oe(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((E) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: oe(E.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: oe(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${oe(x.name)}`,
              disabled: k,
              onClick: () => {
                C({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${oe(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(q, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${oe(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (E) => {
                    o(E.target.value), f(null);
                  },
                  className: $(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(zs, { label: "Unit", options: Sv, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(zs, { label: "Measured with", options: Av, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ye, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(ye, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                C({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ye, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function Mv(e, t) {
  const n = new Bi();
  for (const i of e.children) {
    const r = i.userData.piece;
    if (!r) continue;
    const o = t?.track.pieces.indexOf(r.index) ?? -1;
    if (n.identity(), t && o >= 0) {
      const { track: s, frame: a } = t;
      if ("axis" in s) {
        const l = new U(...s.origin);
        n.makeRotationAxis(new U(...s.axis), (s.positions[a] - s.at) * Math.PI / 180), n.setPosition(l.clone().sub(l.clone().applyMatrix4(n)));
      } else
        n.fromArray([...s.matrices[o][a], 0, 0, 0, 1]).transpose();
    }
    n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function vf(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function g5(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(vf) ? "mm" : "°";
}
function Pv(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && vf(a)) {
    const l = a[0], c = a[a.length - 1], d = new U(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new Rt((f.x - h.x) * o / 2, (h.y - f.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new Rt(Math.min(260, o * 0.45), 0);
}
function Kl(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Ev(e, t, n) {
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
    const w = Kl(x, v);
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
    const m = Kl(p[0], p[1]);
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
class Dv extends Fh {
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
const Lv = de.out;
function xr({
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
  const [p, m] = F(!1), [x, v] = F(""), [w, N] = F(), k = V(null), C = V(null), M = V(null), E = Ze(), S = V(f);
  S.current = f, j(() => {
    S.current?.(p), p || v("");
  }, [p]);
  const T = x.trim().toLowerCase(), L = T ? t.filter((b) => typeof b.label == "string" && b.label.toLowerCase().includes(T)) : t;
  return tt(() => {
    if (!p || !l) return;
    const b = M.current?.getBoundingClientRect();
    b && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - b.top + 4 } : { top: b.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - b.right } : { left: b.left }
    });
  }, [p, l, n, i]), j(() => {
    if (!p) return;
    const b = (G) => {
      const B = G.target;
      !k.current?.contains(B) && !C.current?.contains(B) && m(!1);
    }, O = (G) => {
      G.key === "Escape" && (m(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", b), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", b), document.removeEventListener("keydown", O);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: $("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": E,
        disabled: c,
        onClick: (b) => {
          b.preventDefault(), b.stopPropagation(), m((O) => !O);
        },
        onKeyDown: (b) => {
          b.stopPropagation(), b.key === "Escape" && m(!1);
        },
        className: $(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    Tf(
      l,
      /* @__PURE__ */ u(Le, { children: p ? /* @__PURE__ */ g(
        Nf,
        {
          id: E,
          ref: C,
          style: l ? w ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: $(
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
                  ref: Rv,
                  value: x,
                  onChange: (b) => v(b.target.value),
                  onKeyDown: (b) => {
                    b.key === "Enter" && L[0] && (L[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && L.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              kf,
              {
                items: L,
                onPick: (b) => {
                  b.onSelect(), b.keepOpen || m(!1);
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
function wf() {
  const [e, t] = F(null), [n, i] = F(), r = V(null), o = Ze();
  tt(() => {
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
  }, a = Tf(
    !0,
    /* @__PURE__ */ u(Le, { children: e ? /* @__PURE__ */ u(
      Nf,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          kf,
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
function kf({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(q, { children: e.map((i, r) => /* @__PURE__ */ g(Qs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(q, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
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
        className: $(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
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
function Nf({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = sx();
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
      transition: { duration: X.tick, ease: Lv },
      style: n,
      className: i,
      children: r
    }
  );
}
function Rv(e) {
  e?.focus({ preventScroll: !0 });
}
function Tf(e, t) {
  return e && typeof document < "u" ? Wc(t, document.body) : t;
}
const Ie = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Cf = Object.keys(Ie);
function ln(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Ie[e].map((f, h) => f + a * n[h] + l * i[h]), d = Cf.filter((f) => Ie[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Vv = [
  ln("Front", "rotateY(0deg)", Ie.Right, Ie.Top),
  ln("Right", "rotateY(90deg)", Ie.Back, Ie.Top),
  ln("Back", "rotateY(180deg)", Ie.Left, Ie.Top),
  ln("Left", "rotateY(-90deg)", Ie.Front, Ie.Top),
  ln("Top", "rotateX(90deg)", Ie.Right, Ie.Back),
  ln("Bottom", "rotateX(-90deg)", Ie.Right, Ie.Front)
];
function Fv(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Iv({ cube: e, snap: t }) {
  const [n, i] = F("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (r) => r.stopPropagation(),
      onPointerUp: (r) => r.stopPropagation(),
      onPointerMove: (r) => r.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Vv.map(({ name: r, rotation: o, cells: s }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${o} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: s.map(({ label: a, direction: l, center: c }) => /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${a} view`,
                title: `${a} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${n === a ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => i(a),
                onPointerLeave: () => i(""),
                onClick: () => {
                  i(""), t(l);
                },
                children: c && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: r })
              },
              a
            ))
          },
          r
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            xr,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: Cf.map((r) => ({ label: r, onSelect: () => t(Ie[r]) }))
            }
          )
        ] })
      ]
    }
  );
}
const Sf = (e, t) => Math.min(e / 5, t / 110);
function $v(e, t, n) {
  const i = e.diameter / 2, r = Sf(i, n);
  return [-1, 1].map((o) => {
    const s = new U().setComponent(e.axis, o), a = new Oe(
      new mh(i - r / 2, i + r / 2, 96),
      new Xe({
        color: 1517367,
        side: ti,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new U(0, 0, 1), s), a;
  });
}
function Ov(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const c = t.clone().sub(new U(...s)), d = Math.abs(c.getComponent(o)), f = c.setComponent(o, 0), h = l / 2, p = Sf(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const Bv = 5088255, js = () => sr() ? 7189503 : 2847945, _s = 9226495, Yl = 1.5, _t = Math.PI / 180, zv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function jv({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new rr(t / 2, 24, 16);
  if (e === "cylinder") return new gh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([c, d]) => new Rt(c, d));
    return new xh(l, 40).rotateX(Math.PI / 2);
  }
  return new _c(t, n, i);
}
function Af(e) {
  let t = [new U()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new U(...i), s)));
  return t;
}
function Ws(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new He(), r = new He(), o = { transparent: !0, depthTest: !1, depthWrite: !1 }, s = new Xe({ color: Bv, opacity: n, ...o }), a = new os({ color: t ? _s : js(), linewidth: Yl, ...o }), l = new os({ color: t ? _s : js(), linewidth: Yl, ...o, opacity: 0.4 }), { motion: c } = e, d = new He();
  if (c?.kind === "hinge") {
    const f = new is().setFromAxisAngle(new U(...zv[c.axis]), c.angle * _t), h = new U(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new Bi().makeRotationFromEuler(new oa(f.rotate[0] * _t, f.rotate[1] * _t, f.rotate[2] * _t, "XYZ")).multiply(new Bi().makeRotationFromEuler(new oa(h[0] * _t, h[1] * _t, h[2] * _t))).setPosition(...f.at), m = jv(f).applyMatrix4(p), x = new Uc().fromEdgesGeometry(new Hn(m, 25));
    for (const v of Af(f)) {
      const w = new Oe(m, s), N = new zi(x, a);
      if (w.position.copy(v), N.position.copy(v), w.renderOrder = 3, N.renderOrder = 4, r.add(w, N), c?.moves.includes(f.label)) {
        const k = new zi(x, l);
        k.position.copy(v), k.renderOrder = 4, d.add(k);
      }
    }
  }
  return i.add(r, d), i;
}
function Us(e) {
  return e.updateWorldMatrix(!0, !0), new Vt().setFromObject(e.children[0]);
}
function _v(e) {
  e.traverse((t) => {
    t instanceof zi && t.material.color.getHex() !== _s && t.material.color.setHex(js());
  });
}
function Wv(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => Af(s).map((a) => a.add(new U(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new U()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const je = {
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
}, tr = () => sr() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: je.stage, gridMinor: je.gridMinor, gridMajor: je.gridMajor, gridBorder: je.gridBorder }, Uv = { fail: 0.4, warn: 0.38 }, Hv = 0.62, Xl = 25, Mf = (e, t) => e === "fail" ? t.fail : t.warn;
function Gv() {
  const e = new yh(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new bh(16777215, je.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Ni = (e, t) => {
  const n = new Cn();
  return n.setAttribute("position", new Sn(new Float32Array(e), 3)), new Jt(n, t);
};
function qv([e, t], n = 10) {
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
  ], f = tr(), h = new He();
  return h.add(
    Ni(a, new pt({ color: f.gridMinor })),
    Ni(l, new pt({ color: f.gridMajor })),
    Ni(d, new pt({ color: f.gridBorder })),
    Ni(c, new pt({ color: je.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
function Kv(e) {
  const t = new He(), n = new Xe({ color: tr().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1 });
  for (const [i, r, o, s] of e) {
    const a = new Oe(new Js(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const Ti = 1.2;
function Yv(e) {
  const t = new Oe(
    new _c(1, Ti, Ti),
    new Xe({ color: je.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Ti * 2, Ti / 2), t;
}
const Pf = (e) => {
  const t = e.getSize(new U());
  return Math.max(t.x, t.y, t.z) || 10;
}, Ql = [0.8, 0.64];
function yr(e, t, n) {
  const i = n.getCenter(new U()), r = Pf(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new U(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), s = new U().setFromMatrixColumn(e.matrixWorld, 0), a = new U().setFromMatrixColumn(e.matrixWorld, 1), l = new U().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new U();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(s)) / (o * e.aspect * Ql[0]),
      h + Math.abs(d.dot(a)) / (o * Ql[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Xv(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Ef(e, t, n) {
  const i = Pf(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Df(e, t) {
  return e.updateMatrixWorld(), new kh().setFromProjectionMatrix(
    new Bi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Qv = /^color-([0-9a-f]{6})-/, Zv = /^piece-\d+-1$/, Jv = /^hardware-(brass|steel|rubber|bulb)$/, Jo = (e) => Jv.test(e), Zt = (e) => e === "context" || Jo(e);
function ew(e) {
  const t = Qv.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const tw = 0.4, Zl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function nw(e, t, n) {
  const i = [];
  e.traverse((s) => {
    s.isMesh && i.push(s);
  });
  const r = new He(), o = /* @__PURE__ */ new Map();
  for (const s of i) {
    const a = s.geometry;
    a.attributes.normal || a.computeVertexNormals();
    const l = new eo({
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
    const c = new Oe(a, l);
    for (const p of [].concat(s.material)) p.dispose();
    const [d, f, h] = (s.userData.name || s.name || s.parent?.name || "").split("@");
    if (c.name = d, s.updateWorldMatrix(!0, !1), c.applyMatrix4(s.matrixWorld), h !== void 0 && (c.userData.piece = { part: f, index: Number(h) }), Jo(c.name)) {
      const p = c.name === "hardware-bulb", m = c.name === "hardware-brass" ? n.brass : c.name === "hardware-rubber" ? n.rubber : p ? n.bulb : n.steel;
      l.color.setHex(m), l.roughness = c.name === "hardware-rubber" ? 0.8 : 0.45, p && (l.transparent = !0, l.opacity = 0.45, l.depthWrite = !1, l.emissive.setHex(n.bulb), l.emissiveIntensity = 0.4), c.add(
        new Jt(
          new Hn(a, Xl),
          new pt({ color: Zl(m), transparent: !0, opacity: Hs, clippingPlanes: [t] })
        )
      );
      const x = new Oe(
        a,
        new Xe({ color: m, transparent: !0, opacity: 0.35, depthFunc: wh, depthWrite: !1, clippingPlanes: [t] })
      );
      x.renderOrder = 2, c.add(x);
    } else if (c.name === "context")
      l.color.setHex(n.context), l.transparent = !0, l.opacity = 0.3;
    else {
      const p = ew(c.name);
      if (c.name === "text" && l.color.setHex(n.text), Zv.test(c.name) && l.color.setHex(n.pieceAlt), p !== null && l.color.setHex(p).multiplyScalar(tw), s.userData.sculpted) {
        r.add(c);
        continue;
      }
      o.has(a) || o.set(a, new Hn(a, Xl));
      const m = new Jt(
        o.get(a),
        new pt({
          color: p !== null ? Zl(p) : c.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Hs,
          clippingPlanes: [t]
        })
      );
      c.add(m);
    }
    r.add(c);
  }
  return r;
}
const fi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function iw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of fi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function rw(e, t) {
  for (const n of fi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Lf = (e, t) => fi(e).filter((n) => n.visible && n.userData.piece.index === t), sw = 0.06, ow = 0.25, Ci = 1e-3;
function aw(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new U();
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
const lw = (e, t) => e.lo[0] < t.hi[0] - Ci && t.lo[0] < e.hi[0] - Ci && e.lo[1] < t.hi[1] - Ci && t.lo[1] < e.hi[1] - Ci, Jl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Rf(e, t, n = [0, 0, 1]) {
  const i = fi(e), r = new U(...n).normalize(), o = new U().crossVectors(r, Math.abs(r.z) < 0.9 ? new U(0, 0, 1) : new U(1, 0, 0)).normalize(), s = [o, new U().crossVectors(r, o), r], a = aw(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((v) => v.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((v) => v.hi[x]))), f = sw * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, v], [w, N]) => v.lo[2] - N.lo[2] || Jl(N) - Jl(v) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, v] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const C = a.get(N);
      lw(v, C) && (w = Math.max(w, C.hi[2] + k + f - v.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const v = x.userData.piece.index, w = a.get(v), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * ow);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(v)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function ec(e, t, n, i) {
  const o = t.intersectObjects(ea(e).filter((s) => s.visible), !1).find((s) => !i || n.distanceToPoint(s.point) >= 0)?.object.userData.piece;
  return o?.part ? o : null;
}
const cw = 5592405, Hs = 0.35, uw = 1;
function dw(e, t) {
  for (const n of fi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? cw : 0);
    for (const r of n.children) r.material.opacity = i ? uw : Hs;
  }
}
const ea = (e) => e.children.filter((t) => t.isMesh && !Zt(t.name) && t.name !== "target");
function fw(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Vt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Vt();
  for (const a of ea(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new U()), o = new U(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new is()) : new is();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Vf(e) {
  const t = new Vt();
  for (const n of ea(e)) t.expandByObject(n);
  return t;
}
const tc = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Th
};
function hw(e, t) {
  const n = new Xe({
    ...tc,
    clippingPlanes: [t],
    side: Nh,
    stencilFail: kr,
    stencilZFail: kr,
    stencilZPass: kr
  }), i = new Xe({
    ...tc,
    clippingPlanes: [t],
    side: Ch,
    stencilFail: Nr,
    stencilZFail: Nr,
    stencilZPass: Nr
  });
  return [n, i].map((r) => {
    const o = new Oe(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function pw() {
  const e = new Oe(
    new Js(1, 1),
    new eo({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: je.cap,
      metalness: 0,
      roughness: 0.85,
      side: ti,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: vh,
      stencilFail: wr,
      stencilZFail: wr,
      stencilZPass: wr
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function mw(e, t, n, i) {
  const r = new Cn();
  r.setAttribute("position", new Sn(new Float32Array(e), 3));
  const o = new Xe({
    color: Mf(t, i),
    transparent: !0,
    opacity: Uv[t],
    side: ti,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Oe(r, o);
}
function gw(e, t, n) {
  const i = new Cn();
  i.setAttribute("position", new Sn(new Float32Array(e), 3));
  const r = new Jt(
    new Hn(i, 1),
    new pt({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function xw(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Cn();
  s.setAttribute("position", new Sn(new Float32Array(o), 3));
  const a = new He(), l = new Jt(s, new pt({ color: r.sharp, clippingPlanes: [i] })), c = new Jt(
    s,
    new pt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Oe(new rr(1, 12, 8), new Xe({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function yw(e, t, n, i) {
  const r = new He();
  if (e.length === 0) return r;
  const o = new rr(1, 12, 8), s = new Xe({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Oe(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Cn();
    c.setAttribute("position", new Sn(new Float32Array([...a, ...l]), 3));
    const d = new Jt(
      c,
      new pt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function bw(e, t, n, i) {
  const r = new Xe({ color: Mf(t, i), depthTest: !1, depthWrite: !1 }), o = new Oe(new rr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const vw = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), vw(n.material));
  });
}
const ww = ["x", "y", "z"], kw = 0.25;
function Ff(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new U());
  for (const r of ["x", "y"]) {
    const o = t[r];
    o !== void 0 && (n.min[r] = i[r] - o / 2, n.max[r] = i[r] + o / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function Nw(e, t) {
  const n = [], i = new Sh(), r = new U();
  for (const o of e.children) {
    if (!o.isMesh || Zt(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(s.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Cn().setAttribute("position", new Sn(new Float32Array(n), 3)) : null;
}
function Tw(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Ff(n, e.outline);
    i.push({
      ...o,
      kind: "box",
      axis: "z",
      size: l.getSize(new U()).toArray(),
      at: l.getCenter(new U()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...o, kind: "cylinder", axis: ww[l.axis], size: [c, c, l.depth], at: l.center });
  const s = new He().add(
    Ws({ shapes: i, motion: null }, !1, kw),
    Ws({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = Nw(t, l);
    if (!d) continue;
    const f = new Oe(d, new Xe({ color: 5088255, opacity: 0.45, side: ti, ...a })), h = new zi(
      new Uc().fromEdgesGeometry(new Hn(d)),
      new os({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, c * l.travel);
    s.add(f, h);
  }
  return s;
}
const nc = 2.25;
class Cw {
  constructor() {
    this.mask = new Ah(1, 1, { samples: 4 }), this.flat = new Xe({ color: 16777215 }), this.pieces = new rs(), this.screen = new rs(), this.eye = new Mh(-1, 1, 1, -1, 0, 1), this.ink = new Ph({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new Rt() }, color: { value: new ss() } },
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
    }), this.screen.add(new Oe(new Js(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const o = t.getDrawingBufferSize(new Rt());
    this.mask.setSize(o.x, o.y), this.ink.uniforms.reach.value.set(nc * t.getPixelRatio() / o.x, nc * t.getPixelRatio() / o.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const s of i) {
      const a = new Oe(s.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(s.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const Gs = 1e6, Sw = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, ic = 10, Aw = 42, Mw = 4e3, Pw = Math.PI / 12, rc = 1.8, Ew = 2, sc = 0.9, Dw = 320, hi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function br(e, t) {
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
const oc = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, ac = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Lw(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? oc(t) : [], a = e ? oc(e) : [];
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
    f = !1, ac(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), ac(s));
  };
}
const Rw = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Vw = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ta(e, t, n) {
  if (!e.controls) return !1;
  const i = new U().fromArray(t.position), r = new U().fromArray(t.target);
  if (!Ef(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new U()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Df(e.camera, n);
}
function If(e, t) {
  return !e.controls || !Ef(e.camera.position, e.controls.target, t) ? !1 : Df(e.camera, t);
}
function Wt(e, t) {
  e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? Fw(e) : null;
  e.plateSize = n, n && (e.plate = qv(n, e.pitch), e.keptClear && e.plate.add(Kv(e.keptClear)), e.scene.add(e.plate));
}
function Fw(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Vt().setFromObject(e.part) : Us(e.sketch)).getSize(new U()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Kr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Rf(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Pn(e), $f(e);
}
function lc(e, t) {
  !e.part || e.explode || !t && !e.previewing || (Mv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding, Pn(e), e.render());
}
const Iw = 1.1;
function na(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new U(), added: 0 };
}
function $f(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, na(e), e.explode) {
    const t = Vf(e.part), n = t.getCenter(new U()).sub(e.box.getCenter(new U())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Vh()).radius / Math.sin(r) * Iw, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Of(e) {
  e.controls && (e.keptClear && e.plateSize ? Xv(e.camera, e.controls, e.plateSize) : yr(e.camera, e.controls, e.box));
}
function cc(e, t) {
  if (!e.part) return;
  na(e), e.explode && Rf(e.part, 0), e.box = fw(e.part, !!e.keptClear), e.size = e.box.getSize(new U()).length(), e.quiet = !0, (e.framed ? If(e, e.box) : t && ta(e, t, e.box)) || Of(e), e.quiet = !1, e.framed = !0;
}
function uc(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, yr(e.camera, e.controls, new Vt(new U(-50, -50, 0), new U(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function $w(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Pn(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Us(e.sketch), i = n.getCenter(new U());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Us(e.sketch), e.size = e.box.getSize(new U()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? If(e, e.box) : t ? ta(e, t, e.box) : !1;
  s || yr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && zw(e, r);
}
function Yr(e, t, n) {
  e.sketch = t ? Ws(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), $w(e, n);
}
function Rn(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? Tw(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Ff(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Pn(e));
}
function Ow(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function Bw(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, o = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, Ow(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Of(e), e.quiet = !1), e.render();
  };
  if (i || hi()) return o(1);
  const s = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / (X.settle * 1e3));
    o(br(l, de.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
function zw(e, t) {
  const n = e.controls;
  if (!n || hi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const i = { position: e.camera.position.clone(), target: n.target.clone() }, r = performance.now();
  e.quiet = !0;
  const o = () => {
    e.nudgeRaf = 0;
    const s = Math.min(1, (performance.now() - r) / (X.arrive * 1e3)), a = br(s, de.out);
    e.camera.position.lerpVectors(t.position, i.position, a), n.target.lerpVectors(t.target, i.target, a), n.update(), s >= 1 && (e.quiet = !1), e.render(), s < 1 && (e.nudgeRaf = requestAnimationFrame(o));
  };
  o();
}
function Xr(e, t, n, i) {
  if (i || hi()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new He();
  e.fading = {
    group: r,
    cancel: Lw(t, n, {
      seconds: X.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function Qr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function jw(e) {
  const t = e.controls;
  if (!t || hi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new U(0, 0, 1), o = performance.now(), s = X.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Pw * br(l, de.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function qs(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function _w(e) {
  if (!e.plate || !e.plateSize || hi()) return !1;
  const [t, n] = e.plateSize, i = Yv(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * br(a / rc, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - rc - Ew;
    if (r.opacity = c <= 0 ? sc : sc * (1 - Math.min(1, c / X.settle)), e.render(), c < X.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    qs(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function dc(e, t, n) {
  !t || n.current || (n.current = _w(e));
}
function Bn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Ww(e) {
  if (Bn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || Zt(t.name) || t.name === "target"))
        for (const n of hw(t, e.plane))
          n.visible = e.cutting && t.visible, n.userData.of = t, e.scene.add(n), e.writers.push(n);
  }
}
function cn(e, t) {
  if (!t) {
    e.cutting = !1, e.cutSign = 0, e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Gs, e.render();
    return;
  }
  if ((!e.cutting || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, !e.part) {
    e.cap.visible = !1, e.plane.constant = Gs, e.render();
    return;
  }
  e.writers.length || Ww(e);
  const n = Vf(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Sw[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = d.userData.of.visible;
  const c = n.getSize(new U()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new U()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Zr(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...$v(r, e.plane, e.size));
    }
    e.render();
  }
}
function Vn(e, t, n, i, r) {
  for (const a of e.marks.children) Me(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = mw(a.face, a.severity, e.plane, je);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = Hv, d.add(gw(a.face, e.plane, je))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = bw(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      je
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = xw(a.line, a.at, s, e.plane, je);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = yw(r, s, e.plane, je);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function fc(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function hc(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Pn(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Jo(n.name) && (n.visible = t);
}
function pc(e, t, n) {
  rw(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Pn(e);
}
function Uw(e) {
  const t = new Vt();
  for (const n of e.children) {
    if (!n.isMesh || Zt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Hw = 10;
function Bf(e, t, n, i, r) {
  if (!e) return [t, n];
  const o = t + i + 8 - e[0], s = n + r + 8 - e[1];
  return o <= 0 || s <= 0 ? [t, n] : o < s ? [t - o, n] : [t, n - s];
}
function Gw(e, t, n, i, r) {
  const o = (p) => e.localToWorld(p).project(n), s = new U(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, f = (l ? [0, 1, 2].filter((p) => p !== t.axis) : [t.axis]).map((p) => {
    const m = o(s.clone().add(new U().setComponent(p, l ? 1 : t.travel))), x = (m.x - a.x) * i / 2, v = (a.y - m.y) * r / 2, w = Math.hypot(x, v), N = (l && x < 0 ? -w : w) || 1;
    return { dir: [x / N, v / N], pxPerMm: w };
  }).sort((p, m) => m.pxPerMm - p.pxPerMm)[0];
  f.pxPerMm < 0.1 && (f.pxPerMm = 0);
  const h = l ? t.diameter * f.pxPerMm / 2 : 0;
  return { ...f, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function qw(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((C) => C !== s), l = t.min.toArray(), c = t.max.toArray(), d = (C) => {
    const M = e.localToWorld(new U(C[0], C[1], C[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new U(C[0], C[1], C[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const C of [l, c])
    for (const M of [l, c]) {
      const E = (O) => {
        const G = [0, 0, 0];
        return G[s] = O[s], G[a[0]] = C[a[0]], G[a[1]] = M[a[1]], G;
      }, S = d(E(l)), T = d(E(c)), L = d(E(l.map((O, G) => (O + c[G]) / 2)));
      if (L.z > 1) continue;
      const b = n === "z" ? L.x : M === l ? -L.world.distanceTo(i.position) : -1 / 0;
      (!h || b > h.score) && (h = { a: S, b: T, mid: L, score: b });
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
const Si = 14, Kw = 800;
function mc(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, o, s] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new U();
  for (const m of Lf(e.part, t)) {
    const x = m.geometry.getAttribute("position");
    for (let v = 0; v < x.count; v += Math.ceil(x.count / Kw))
      m.localToWorld(a.fromBufferAttribute(x, v)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), o = Math.min(o, (1 - a.y) / 2 * e.lastH), s = Math.max(s, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, x, v) => Math.max(x, Math.min(m, v)), d = l.left + l.width - n.offsetWidth, f = r + Si <= d ? r + Si : i - Si - n.offsetWidth >= l.left ? i - Si - n.offsetWidth : d, h = c((o + s - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = Bf(e.corner, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function x5(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [v, w] = F(!1), N = v || !!e.gridfinity, k = V(null), C = V(null), M = V(null), E = V(!1), S = V(null), T = V(null), L = V(null), b = V(e);
  b.current = e;
  const O = V(!1), G = V([]), B = V([]), ee = V(null), W = V(null), ie = V([]), te = Ne(() => Wv(e.sketch), [e.sketch?.id]), Q = V(te);
  Q.current = te;
  const I = e.anchors ?? [], K = e.sizes ?? [], se = [...I.map((y) => `${y.key}@${y.point.join(",")}`), ...K.map((y) => `${y.key}@${y.axis}:${y.feature?.center}`)].join("|");
  tt(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), j(() => {
    M.current?.render();
  }, [se]), j(() => {
    const y = C.current;
    if (!y) return;
    const R = new rs();
    R.background = new ss(tr().stage);
    const D = new Eh(45, 1, 0.1, 1e4);
    D.up.set(0, 0, 1);
    const J = new He(), le = new He();
    J.add(le), R.add(J);
    for (const me of Gv()) R.add(me);
    const ne = pw();
    R.add(ne);
    const A = {
      renderer: null,
      scene: R,
      camera: D,
      controls: null,
      plane: new Dh(new U(0, 0, -1), Gs),
      root: J,
      rims: new He(),
      marks: le,
      cap: ne,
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
      pitch: ic,
      purge: null,
      writers: [],
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new U(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new Vt(),
      size: 0,
      cutting: !1,
      cutAxis: "z",
      cutSign: 0,
      framed: !1,
      generation: 0,
      loaded: 0,
      targetGeneration: 0,
      quiet: !1,
      touched: !1,
      corner: null,
      hiding: !1,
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
    M.current = A, y.__nurbViewer = A;
    const Ve = document.createElement("canvas");
    Ve.addEventListener("webglcontextrestored", (me) => {
      A.renderer?.getContext().isContextLost() ? me.stopImmediatePropagation() : A.render();
    });
    try {
      A.renderer = new Lh({ canvas: Ve, antialias: !0, stencil: !0 });
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Ce = A.renderer?.domElement ?? null;
    let Fe;
    A.renderer && Ce && (A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, Ce.className = "block h-full w-full", y.appendChild(Ce), A.controls = new Dv(D, Ce), Fe = Ev(Ce, A.controls, () => {
      S.current = T.current = null;
    }));
    const nt = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const me = A.controls.update();
      me || A.controls.stopMotion(), A.renderer.render(R, D);
      const ke = b.current.piece;
      ke && A.part && A.loaded === A.generation && (A.outline ??= new Cw(), A.outline.draw(A.renderer, D, Lf(A.part, ke.index), sr() ? 15593974 : 1185825)), k.current && Fv(k.current, D), A.place(), me && A.render();
    };
    A.place = () => {
      const me = b.current.corner?.current?.getBoundingClientRect(), ke = me?.width ? y.getBoundingClientRect() : null;
      A.corner = me && ke ? [me.left - ke.left, me.top - ke.top] : null;
      const Be = A.part?.children.find((Dt) => Dt.isMesh && !Zt(Dt.name));
      for (const [Dt, vt] of (b.current.anchors ?? []).entries()) {
        const ce = G.current[Dt];
        if (!ce) continue;
        const ge = Be ? Be.localToWorld(new U(...vt.point)).project(D) : null;
        if (!ge || ge.z > 1 || A.explode || A.loaded !== A.generation) {
          ce.style.visibility = "hidden";
          continue;
        }
        const rt = (ge.x + 1) / 2 * A.lastW, ut = A.free.left + A.free.width, Ue = rt > ut - Dw;
        ce.toggleAttribute("data-flip", Ue), ce.style.visibility = "visible";
        const ze = (1 - ge.y) / 2 * A.lastH;
        if (vt.keepVisible) {
          const wt = rt - (Ue ? ce.offsetWidth : 0), Bt = Math.max(A.free.left + 10, Math.min(wt, ut - ce.offsetWidth - 10)), sn = A.free.top + A.free.height, on = ze + ce.offsetHeight + 24 < sn, an = wt === Bt ? 0 : on ? 20 : -ce.offsetHeight - 10, mi = Math.max(A.free.top + 12, Math.min(ze + an, sn - ce.offsetHeight - 10));
          ce.style.setProperty("--pin-x", `${wt - Bt}px`), ce.style.setProperty("--pin-y", `${ze - mi}px`), ce.style.transform = `translate(${Bt}px, ${mi}px)`;
        } else
          ce.style.transform = `translate(${rt}px, ${ze}px)${Ue ? " translateX(-100%)" : ""}`;
      }
      for (const [Dt, vt] of (b.current.sizes ?? []).entries()) {
        const ce = B.current[Dt];
        if (!ce) continue;
        const ge = !Be || !A.localBox || A.explode ? null : vt.feature ? Gw(Be, vt.feature, D, A.lastW, A.lastH) : qw(Be, A.changeBox ?? A.localBox, vt.axis, D, A.lastW, A.lastH);
        if (!ge || !vt.feature && (ge.edge[0] < 0 || ge.edge[0] > A.lastW || ge.edge[1] < 0 || ge.edge[1] > A.lastH)) {
          ce.style.visibility = "hidden";
          continue;
        }
        ce.style.visibility = "visible", ce.dataset.dx = String(ge.dir[0]), ce.dataset.dy = String(ge.dir[1]), ce.dataset.pxMm = String(ge.pxPerMm);
        const [rt, ut] = ge.out, Ue = ce.offsetWidth / 2, ze = ce.offsetHeight / 2, wt = Hw + Math.min(rt ? Ue / Math.abs(rt) : 1 / 0, ut ? ze / Math.abs(ut) : 1 / 0), Bt = ge.edge[0] + rt * wt - Ue, sn = ge.edge[1] + ut * wt - ze, { left: on, top: an, width: mi, height: ah } = A.free, sa = Bf(A.corner, Math.max(on + 4, Math.min(Bt, on + mi - 2 * Ue - 4)), Math.max(an + 4, Math.min(sn, an + ah - 2 * ze - 4)), 2 * Ue, 2 * ze);
        ce.style.transform = `translate(${sa[0]}px, ${sa[1]}px)`;
      }
      mc(A, b.current.piece?.index, W.current);
      const et = [];
      for (const [Dt, vt] of Q.current.entries()) {
        const ce = ie.current[Dt];
        if (!ce) continue;
        const ge = A.sketch?.visible ? A.sketch.localToWorld(vt.point.clone()).project(D) : null, [rt, ut] = [ce.offsetWidth, ce.offsetHeight], Ue = ge ? (ge.x + 1) / 2 * A.lastW - rt / 2 : 0, ze = ge ? (1 - ge.y) / 2 * A.lastH - ut / 2 : 0, wt = !!ge && ge.z <= 1 && et.every(([Bt, sn, on, an]) => Ue > on || Ue + rt < Bt || ze > an || ze + ut < sn);
        ce.style.visibility = wt ? "visible" : "hidden", wt && (ce.style.transform = `translate(${Ue}px, ${ze}px)`, et.push([Ue - 4, ze - 4, Ue + rt + 4, ze + ut + 4]));
      }
    }, A.render = () => {
      !A.renderer || A.raf || (A.raf = requestAnimationFrame(nt));
    };
    const Ot = (me, ke) => {
      const Be = Math.floor(me), et = Math.floor(ke);
      !Be || !et || Be === A.lastW && et === A.lastH || (A.lastW = Be, A.lastH = et, A.renderer?.setSize(Be, et, !1), yt(!0));
    }, yt = (me) => {
      const ke = b.current.free?.current?.getBoundingClientRect(), Be = y.getBoundingClientRect(), et = ke?.width && ke.height ? { left: ke.left - Be.left, top: ke.top - Be.top, width: ke.width, height: ke.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      ke && (y.style.setProperty("--free-left", `${et.left}px`), y.style.setProperty("--free-bottom", `${A.lastH - et.top - et.height}px`)), Bw(A, et, !!b.current.camera || A.touched || !!A.nudgeRaf, me || !A.free.width);
    }, it = new ResizeObserver((me) => {
      const ke = me[me.length - 1].contentRect;
      Ot(ke.width, ke.height);
    });
    it.observe(y), Ot(y.clientWidth, y.clientHeight);
    const We = b.current.free?.current, ct = We ? new ResizeObserver(() => {
      y.clientWidth === A.lastW && y.clientHeight === A.lastH && yt(!1);
    }) : null;
    We && ct?.observe(We);
    const Re = () => {
      A.camTimer = null, A.controls && b.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, bt = () => {
      A.render(), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(Re, 250));
    };
    A.controls?.addEventListener("change", bt);
    const Dn = new MutationObserver(() => {
      R.background = new ss(tr().stage), A.plateSize && Wt(A, A.plateSize), A.sketch && _v(A.sketch), A.render();
    });
    return Dn.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Dn.disconnect(), it.disconnect(), ct?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), Re()), A.generation++, A.targetGeneration++, Me(A.rims), A.controls?.removeEventListener("change", bt), Fe?.(), A.controls?.dispose(), Bn(A), qs(A);
      for (const me of le.children) Me(me);
      Qr(A), A.part && Me(A.part), A.sketch && Me(A.sketch), A.change && Me(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && Me(A.plate), Me(ne), A.renderer?.setAnimationLoop(null), A.renderer?.forceContextLoss(), A.renderer?.dispose(), Ce?.remove(), delete y.__nurbViewer, M.current = null;
    };
  }, []), j(() => {
    const y = M.current;
    if (!y || !y.controls) return;
    const R = ++y.generation;
    Qr(y);
    const D = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), Me(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      D(), Rn(y, null), Z(y, null), y.pieces = 0, b.current.onPieces?.([]), Wt(y, b.current.bed), uc(y), Bn(y), Vn(y, [], null, null), cn(y, b.current.section);
      return;
    }
    const J = new aa();
    (e.comparison ? J.parseAsync(Uint8Array.from(atob(e.comparison.glb), (ne) => ne.charCodeAt(0)).buffer, "") : J.loadAsync(t)).then((ne) => {
      if (R !== y.generation) {
        Me(ne.scene);
        return;
      }
      const A = nw(ne.scene, y.plane, je);
      if (y.loaded = R, y.loadedUrl = t ?? void 0, !A.children.length) {
        D(), Me(A), Bn(y), Vn(y, [], null, null), cn(y, b.current.section);
        return;
      }
      const Ve = y.part;
      Ve && y.ghost && Ve.remove(y.ghost), y.ghost && A.add(y.ghost), hc(A, b.current.scenery ?? !0), b.current.comparison && fc(A, b.current.comparison.layer), y.hardware = b.current.hardware ?? !0, y.root.add(A, y.rims), y.part = A, y.localBox = Uw(A), Rn(y, null), Z(y, null);
      const Ce = iw(A);
      y.pieces = Ce.length, pc(y, A, b.current.hiddenPieces ?? []), cc(y, b.current.camera), Kr(y, b.current.explode ?? 0, b.current.up), lc(y, b.current.playback), b.current.onPieces?.(Ce), Wt(y, b.current.bed), dc(y, b.current.purge, O), L.current = b.current.camera ?? null, Rn(y, b.current.change), Bn(y), cn(y, b.current.section), Zr(y, b.current), Vn(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure);
      const Fe = y.sketch;
      Yr(y, b.current.sketch, null);
      const nt = Ve && Fe ? new He().add(Ve, Fe) : Ve ?? Fe;
      nt && (y.root.add(nt), Xr(y, nt, A, !!b.current.instantSwap)), y.render();
    }).catch((ne) => {
      if (R !== y.generation) return;
      Rn(y, b.current.change), b.current.comparison?.failed();
      const A = y.sketch;
      Yr(y, b.current.sketch, null), Xr(y, A, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, ne);
    });
  }, [t, e.comparison?.glb]), j(() => {
    const y = M.current;
    !y || !e.comparison || (fc(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), j(() => {
    const y = M.current;
    if (!y) return;
    const { sketch: R } = b.current;
    if (t && y.loaded !== y.generation || !R && !y.sketch) return;
    Qr(y);
    const D = y.sketch;
    Yr(y, R, b.current.camera), y.part || Wt(y, b.current.bed), Xr(y, D, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const ve = JSON.stringify(e.change ?? null);
  j(() => {
    const y = M.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (Rn(y, e.change), y.render());
  }, [ve]);
  const Je = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const y = M.current;
    if (!y || !y.controls) return;
    const R = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new aa().loadAsync(n).then((D) => {
      if (R !== y.targetGeneration) {
        Me(D.scene);
        return;
      }
      const J = Vw(D.scene);
      if (!J) return;
      J.attributes.normal || J.computeVertexNormals();
      const le = new Oe(
        J,
        new eo({
          color: je.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: ti,
          clippingPlanes: [y.plane]
        })
      );
      le.name = "target";
      const ne = Je.split(",").map(Number);
      le.position.set(ne[0], ne[1], ne[2]), y.ghost = le, y.part?.add(le), y.render();
    }).catch(() => {
    });
  }, [n, Je]), tt(() => {
    const y = M.current;
    y && Zr(y, b.current);
  }, [t, e.holes, e.activeSize]), tt(() => {
    S.current = T.current = null, C.current && (C.current.style.cursor = "");
  }, [t, !!e.playback]), tt(() => {
    const y = M.current;
    y && lc(y, y.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), j(() => {
    const y = M.current;
    !y || y.loaded !== y.generation || Vn(y, r ?? [], o, s, a);
  }, [r, o, s, a]), j(() => {
    const y = M.current;
    y && (hc(y.part, e.scenery ?? !0), y.render());
  }, [e.scenery]), j(() => {
    const y = M.current;
    y && (y.hardware = e.hardware ?? !0, Pn(y), y.render());
  }, [e.hardware]), j(() => {
    const y = M.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.keptClear = e.keptClear, y.floorGrid || qs(y), Wt(y, l), uc(y), y.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]);
  const Te = V(h);
  j(() => {
    const y = M.current, R = Te.current;
    Te.current = h, !(!y || h === void 0 || h === R) && jw(y);
  }, [h]), j(() => {
    const y = M.current;
    y && dc(y, p, O);
  }, [p, l?.[0], l?.[1]]), j(() => {
    let y = null;
    const R = () => {
      w(!0), y && clearTimeout(y), y = setTimeout(() => w(!1), Mw);
    };
    return window.addEventListener("nurb:gridfinity", R), () => {
      window.removeEventListener("nurb:gridfinity", R), y && clearTimeout(y);
    };
  }, []), j(() => {
    const y = M.current;
    y && (y.pitch = N ? Aw : ic, Wt(y, b.current.bed), y.render());
  }, [N]);
  const we = (c ?? [0, 0, 1]).join(",");
  j(() => {
    const y = M.current;
    if (!y) return;
    const R = new U(...we.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(R, new U(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (cc(y, b.current.camera), Kr(y, y.explode, b.current.up), Wt(y, b.current.bed), cn(y, b.current.section), Zr(y, b.current), Vn(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure)), y.render();
  }, [we]), j(() => {
    const y = M.current;
    y && cn(y, d);
  }, [d]), j(() => {
    const y = M.current;
    y && Kr(y, m ?? 0, b.current.up);
  }, [m]);
  const pe = (e.hiddenPieces ?? []).join(",");
  j(() => {
    const y = M.current;
    y?.part && (pc(y, y.part, b.current.hiddenPieces ?? []), cn(y, b.current.section));
  }, [pe]), tt(() => {
    const y = M.current;
    y && (mc(y, e.piece?.index, W.current), y.render());
  }, [e.piece]);
  const z = !!e.onPick;
  j(() => {
    const y = M.current;
    y && z && Z(y, null);
  }, [z]), j(() => {
    const y = M.current;
    if (!y || !(y.part || y.sketch) || !f || Rw(f, L.current)) return;
    L.current = f, y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const R = ta(y, f, y.box);
    y.quiet = !1, R && y.render();
  }, [f]);
  function re(y) {
    const R = M.current;
    if (!(!R?.controls || !(R.part || R.sketch))) {
      if (R.nudgeRaf && cancelAnimationFrame(R.nudgeRaf), R.nudgeRaf = 0, R.quiet = !1, R.controls.stopMotion(), na(R), y === "home")
        yr(R.camera, R.controls, R.box);
      else {
        const D = R.camera.position.distanceTo(R.controls.target);
        R.box.getCenter(R.controls.target), R.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (R.camera.position.y = -1e-6), R.camera.position.setLength(D).add(R.controls.target), R.controls.update();
      }
      $f(R);
    }
  }
  const be = (y, R) => {
    const D = C.current?.getBoundingClientRect();
    if (!D?.width || !D.height) return null;
    const J = new Rh();
    return J.setFromCamera(
      new Rt((y.clientX - D.left) / D.width * 2 - 1, -((y.clientY - D.top) / D.height) * 2 + 1),
      R.camera
    ), J;
  };
  function P(y, R) {
    const D = b.current.playback;
    if (!D || !R || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const J = R.intersectObjects(y.part.children.filter((A) => A.visible && A.isMesh), !1).find((A) => !y.cutting || y.plane.distanceToPoint(A.point) >= 0), le = J?.object.userData.piece;
    if (!J || !le) return;
    const ne = D.tracks.findIndex((A) => A.pieces.includes(le.index));
    if (ne >= 0) return { index: ne, piece: le, point: J.point };
  }
  const Z = (y, R, D) => {
    const J = ee.current, le = C.current?.getBoundingClientRect();
    J && le && R && D ? (J.textContent = oe(R), J.style.transform = `translate(${D.clientX - le.left + 14}px, ${D.clientY - le.top + 14}px)`, J.style.visibility = "visible") : J && (J.style.visibility = "hidden"), C.current && (C.current.style.cursor = R ? "pointer" : ""), !(R === y.lit || !y.part) && (y.lit = R, dw(y.part, R), y.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: C,
      className: $("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (y) => {
        E.current && y.preventDefault();
      },
      onPointerDown: (y) => {
        E.current = !1;
        const R = M.current, D = b.current.playback;
        if (S.current = null, T.current = y.isPrimary === !1 || R?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !T.current || !D || !R?.part || y.target !== R.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const J = P(R, be(y, R));
        if (!J) return;
        R.controls?.stopMotion();
        const le = D.tracks[J.index], { width: ne, height: A } = y.currentTarget.getBoundingClientRect();
        S.current = {
          id: y.pointerId,
          origin: new Rt(y.clientX, y.clientY),
          index: J.index,
          active: !1,
          start: le === D.track ? D.frame : le.positions.indexOf(le.at),
          path: Pv(le, J.piece.index, J.point, R.part, R.camera, ne, A)
        };
      },
      onLostPointerCapture: () => {
        S.current = null;
      },
      onPointerCancel: () => {
        S.current = T.current = null;
      },
      onPointerMove: (y) => {
        const R = M.current, D = S.current, { onPiece: J, onPick: le, playback: ne } = b.current;
        if (D && ne && D.id === y.pointerId) {
          const Ce = new Rt(y.clientX, y.clientY).sub(D.origin);
          if (!D.active) {
            if (Ce.length() <= 5) return y.stopPropagation();
            if (T.current = null, R && Z(R, null), Math.abs(Ce.cross(D.path)) > Math.abs(Ce.dot(D.path))) {
              S.current = null;
              return;
            }
            D.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const Fe = ne.tracks[D.index], nt = Fe.positions.length - 1, Ot = Math.round(Ce.dot(D.path) / D.path.lengthSq() * nt);
          ne.seek(Fe, Math.max(0, Math.min(nt, D.start + Ot)), !0);
          return;
        }
        if (!R?.part || !R.pieces || !J && !ne || le || y.buttons) return;
        const A = be(y, R), Ve = P(R, A);
        Ve ? (Z(R, Ve.piece.part || null, y), y.currentTarget.style.cursor = "grab", ee.current && Ve.piece.part && (ee.current.textContent = `${oe(Ve.piece.part)} · Drag to move`)) : Z(R, A && J && ec(R.part, A, R.plane, R.cutting)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = M.current;
        y && Z(y, null);
      },
      onPointerUp: (y) => {
        S.current && (y.currentTarget.style.cursor = ""), S.current = null;
        const R = T.current;
        T.current = null;
        const D = M.current, { onHighlight: J, onPick: le, onPiece: ne, holes: A, faces: Ve, onFeature: Ce } = b.current;
        if (!R || !D || !J && !le && !ne && !Ce || Math.hypot(y.clientX - R[0], y.clientY - R[1]) > 5) return;
        const Fe = be(y, D);
        if (!Fe) return;
        if (le) {
          if (y.button !== 0 || D.loaded !== D.generation) return;
          const yt = (D.part?.children ?? []).filter((Re) => Re.isMesh && Re.visible), it = (Re) => !D.cutting || D.plane.distanceToPoint(Re.point) >= 0, We = Fe.intersectObjects(yt.filter((Re) => !Zt(Re.name)), !1).find(it), ct = We ?? Fe.intersectObjects(yt.filter((Re) => Re.name === "context"), !1).find(it);
          if (ct?.face) {
            const Re = ct.object.worldToLocal(ct.point.clone()), bt = ct.face.normal;
            le({ point: [Re.x, Re.y, Re.z], normal: [bt.x, bt.y, bt.z], on: We ? "part" : "object" });
          }
          return;
        }
        const nt = D.marks.visible ? Fe.intersectObjects(D.glows, !1).find((yt) => !D.cutting || D.plane.distanceToPoint(yt.point) >= 0) : void 0;
        if (nt) {
          J?.(nt.object.userData.finding);
          return;
        }
        const Ot = ne && D.part ? ec(D.part, Fe, D.plane, D.cutting) : null;
        if (Ot && ne) {
          Z(D, null), ne(Ot);
          return;
        }
        if (ne?.(null), Ce && (A?.length || Ve?.length) && D.part && D.loadedUrl === t && D.loaded === D.generation && !D.explode && y.button === 0) {
          const yt = D.part.children.filter((We) => We.isMesh && We.visible), it = Fe.intersectObjects(yt, !1).find((We) => !D.cutting || D.plane.distanceToPoint(We.point) >= 0);
          if (it?.face && !Zt(it.object.name)) {
            const We = it.object.worldToLocal(it.point.clone()), ct = it.face.normal, Re = Ov(A ?? [], We, ct, D.size), bt = Ve?.filter(({ axis: me, center: ke, sign: Be }) => Be * ct.getComponent(me) > 0.999 && Math.abs(We.getComponent(me) - ke[me]) < 1e-3), Dn = Re ?? (bt?.length === 1 ? bt[0] : null);
            if (Dn) {
              E.current = y.pointerType === "touch", Ce(Dn);
              return;
            }
          }
        }
        Ce?.(null), J?.(null);
      },
      children: [
        I.map((y, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              G.current[R] = D;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => D.stopPropagation(),
            onPointerUp: (D) => D.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        K.map((y, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              B.current[R] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => {
              E.current = !1, D.stopPropagation();
            },
            onPointerUp: (D) => D.stopPropagation(),
            onWheel: (D) => C.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", D.nativeEvent)),
            children: y.node
          },
          y.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: W,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (y) => y.stopPropagation(),
            onPointerUp: (y) => y.stopPropagation(),
            onPointerMove: (y) => y.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        te.map(({ text: y }, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              ie.current[R] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: y
          },
          y
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: ee,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g(
          "div",
          {
            className: $("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              N && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(Iv, { cube: k, snap: re })
            ]
          }
        )
      ]
    }
  );
}
const Yw = de.out, Xw = { duration: X.settle, ease: Yw }, Qw = { duration: 0 };
function Zw({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = fe(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = fe(() => {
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
function Jw({ still: e }) {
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
      transition: e ? void 0 : { duration: X.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function gc({ d: e, extra: t }) {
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
function e2({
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
  const c = he(), { status: d, run: f, pending: h } = Zw({ action: r, resetAfter: o }), p = c ? Qw : Xw, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Jw, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(gc, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(gc, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((v) => v.key === d) ?? m[0];
  return /* @__PURE__ */ g(q, { children: [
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
          h || (Ft("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((v) => /* @__PURE__ */ g(
          Y.span,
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
function Fn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function t2({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = Ne(() => o.map((v) => typeof v == "number" ? { value: v } : v), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = Ne(() => a.findIndex((v) => Fn(v.value) === Fn(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), p = fe(
    (v) => {
      let w = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const C = Math.abs(v - a[k].value);
        C <= N && (N = C, w = k);
      }
      return w >= 0 ? a[w].value : n + Math.round((v - n) / r) * r;
    },
    [l, a, n, r]
  ), m = fe(
    (v) => {
      const w = Number(v.target.value);
      if (!Number.isFinite(w)) return;
      const N = h.current;
      h.current = !1;
      const k = Fn(Math.min(i, Math.max(n, N ? w : p(w)))), C = a.findIndex((M) => Fn(M.value) === k);
      C >= 0 && C !== f.current && Ft("tick"), k !== Fn(e) && c.current(k);
    },
    [a, i, n, p, e]
  ), x = fe((v) => {
    (v.key.startsWith("Arrow") || v.key === "PageUp" || v.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function n2({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: $("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: $(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const i2 = 9, Jr = /* @__PURE__ */ new Set();
function zf(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function jf(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: zf(e) };
}
function r2({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = F(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return j(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? jf(e, t) : void 0, children: i });
}
function s2(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Jr.has(t.name) || (Jr.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(zf(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Jr.delete(t.name)));
}
function o2({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), [d, f] = F(""), h = V(null), p = V(null), m = Ne(() => n.filter((T) => t.includes(T.name) || T.kind === "installed"), [n, t]), x = Ne(() => [...new Set(m.map((T) => T.kind))], [m]), v = m.length >= i2 && x.length > 1, w = d.trim().toLowerCase(), N = m.filter((T) => (!v || !l || T.kind === l) && (!w || T.name.toLowerCase().includes(w))), k = n.find((T) => T.name === i), C = n.length > 0 && !k;
  j(() => s2(m), [m]), j(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const T = (L) => {
      h.current?.contains(L.target) || a(!1);
    };
    return document.addEventListener("pointerdown", T), () => document.removeEventListener("pointerdown", T);
  }, [s]);
  const M = (T) => r.trim() || T, E = (T) => {
    T.error || (o(T.name), a(!1), h.current?.querySelector("button")?.focus());
  }, S = (T) => {
    const L = [...p.current?.querySelectorAll('[role="option"]') ?? []], b = L.indexOf(document.activeElement);
    if (T.key === "ArrowDown" || T.key === "ArrowUp") {
      T.preventDefault();
      const O = T.key === "ArrowDown" ? Math.min(b + 1, L.length - 1) : Math.max(b - 1, 0);
      L[O]?.focus();
    } else T.key === "Escape" && (T.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((T) => !T),
        className: $(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: jf(C ? "Standard" : i, k), children: M(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: C ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: S, children: [
      v ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (T) => f(T.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      v ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((T) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === T,
          onClick: () => c(T),
          className: $(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === T ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: T ? T[0].toUpperCase() + T.slice(1) : "All"
        },
        T ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((T, L) => {
          const b = T.name === i, O = T.kind === "installed" && N[L - 1]?.kind !== "installed" && L > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            O ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": b,
                "aria-disabled": T.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => E(T),
                onKeyDown: (G) => {
                  (G.key === "Enter" || G.key === " ") && (G.preventDefault(), E(T));
                },
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  T.error ? "cursor-default" : "cursor-pointer",
                  b ? "bg-raised" : !T.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(r2, { name: T.name, font: T, className: $("truncate text-xl leading-8", T.error ? "text-muted" : "text-ink"), children: M(T.name) }),
                    /* @__PURE__ */ u("span", { className: $("text-xs leading-4", b ? "font-medium text-ink-soft" : "text-muted"), children: T.error ? `${T.name} · can't be used: ${T.error}` : T.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: b ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, T.name);
        })
      ] })
    ] }) : null
  ] });
}
const _f = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", ia = 12;
function a2(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !_f.includes(i)) ? null : pi(n).every((i) => c2(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const l2 = (e) => e.map((t) => t.join("")).join("/");
function pi(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function c2(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Wf(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = pi(e);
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
function u2(e, t) {
  return pi(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function d2(e, t) {
  const n = Wf(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function ra(e, t) {
  const n = new Set(e.flat()), i = [..._f].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function f2(e, t) {
  const n = pi(e).find((o) => o.name === t);
  if (!n) return e;
  const i = ra(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function h2(e, t) {
  const n = e[0].length;
  if (t < 1 || t > ia) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = ra(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function p2(e, t) {
  const n = e.length;
  if (t < 1 || t > ia) return null;
  if (t <= n) return e.slice(0, t);
  const i = ra(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const m2 = 256, g2 = 220, dt = 4;
function x2({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = Ne(() => a2(t), [t]), [l, c] = F(null), d = V(null), f = V(null);
  if (j(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: oe(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], v = Math.min(m2 / m, g2 / x), w = Math.round(m * v), N = Math.round(x * v), k = (w - dt) / h, C = (N - dt) / p, M = pi(a), E = l ? Wf(a, l) : null, S = E ? u2(a, E) : [], T = S.length > 1, L = S.length === 1 && S[0].cols * S[0].rows > 1 ? S[0] : null, b = (I) => S.some((K) => K.name === I), O = (I) => {
    const K = o?.[I];
    return K ? `${Math.round(K[0])} × ${Math.round(K[1])}` : null;
  }, G = S.length === 1 ? O(S[0].name) : null, B = (I) => {
    if (!I) return;
    c(null);
    const K = l2(I);
    K !== t && s(K);
  }, ee = (I) => {
    const K = f.current.getBoundingClientRect(), se = Math.min(h - 1, Math.max(0, Math.floor((I.clientX - K.left - dt / 2) / k))), ve = Math.min(p - 1, Math.max(0, Math.floor((I.clientY - K.top - dt / 2) / C)));
    return { col: se, row: ve };
  }, W = (I) => {
    if (I.button !== 0) return;
    const K = ee(I), se = I.shiftKey && l ? { col: l.c0, row: l.r0 } : K;
    d.current = se, c({ c0: se.col, r0: se.row, c1: K.col, r1: K.row }), I.currentTarget.setPointerCapture?.(I.pointerId);
  }, ie = (I) => {
    if (!d.current || !I.buttons) return;
    const K = ee(I);
    c({ c0: d.current.col, r0: d.current.row, c1: K.col, r1: K.row });
  }, te = () => {
    d.current = null;
  }, Q = (I, K, se) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${I}`,
        disabled: K <= 1,
        onClick: () => B(se(K - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      K,
      " ",
      I
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${I}`,
        disabled: K >= ia,
        onClick: () => B(se(K + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${oe(e.name)}: ${M.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: $("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: oe(e.name) }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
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
          onPointerDown: W,
          onPointerMove: ie,
          onPointerUp: te,
          onPointerCancel: te,
          onKeyDown: (I) => {
            I.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: M.map((I) => {
            const K = I.cols * k - dt, se = I.rows * C - dt, ve = O(I.name), Je = ve && K >= ve.length * 6 + 8 && se >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": b(I.name),
                "aria-label": ve ? `Compartment ${ve} mm` : `Compartment ${I.cols} by ${I.rows} ${I.cols * I.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Te) => {
                  if (Te.key !== "Enter" && Te.key !== " ") return;
                  Te.preventDefault();
                  const we = { c0: I.col, r0: I.row, c1: I.col + I.cols - 1, r1: I.row + I.rows - 1 };
                  c(Te.shiftKey && l ? { c0: Math.min(l.c0, we.c0), r0: Math.min(l.r0, we.r0), c1: Math.max(l.c1, we.c1), r1: Math.max(l.r1, we.r1) } : we);
                },
                className: $(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  b(I.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: dt / 2 + I.col * k + dt / 2,
                  top: dt / 2 + I.row * C + dt / 2,
                  width: K,
                  height: se
                },
                children: Je ? ve : null
              },
              I.name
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
          disabled: !T,
          onClick: () => E && B(d2(a, E)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            T ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: T ? `Join ${S.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !L,
          onClick: () => L && B(f2(a, L.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            L ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      Q("across", h, (I) => h2(a, I)),
      Q("deep", p, (I) => p2(a, I))
    ] }),
    G ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    E ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Uf = de.out, Hf = 2.5, Ai = 20, y2 = 10;
function b2({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), p = V(e);
  p.current = e;
  const m = fe((k) => {
    a.current = k, s(k);
  }, []), x = fe(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), v = fe(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), Ft("press"), f.current)) return;
      d.current = performance.now();
      const C = (M) => {
        const E = Math.max(0, Math.min(64, M - d.current));
        if (d.current = M, c.current += l.current ? E : -E * Hf, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Ai), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const S = Math.min(Ai, Math.floor(c.current / t * Ai));
        r((T) => T === S ? T : S), f.current = requestAnimationFrame(C);
      };
      f.current = requestAnimationFrame(C);
    },
    [n, t, m]
  ), w = fe(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const k = () => w(), C = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", C), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", C), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), v({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const C = h.current;
      a.current !== "holding" || !C || Math.hypot(k.clientX - C.x, k.clientY - C.y) > y2 && w();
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
  }, phase: o, progress: i / Ai, reset: x };
}
function v2({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = b2({ onConfirm: i, holdMs: n, disabled: o }), d = he(), f = Ze(), h = l === "committed", p = Math.round(n / 100) / 10, m = Od(0), x = g1(m, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const v = setTimeout(c, 1600);
    return () => clearTimeout(v);
  }, [h, c]), j(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = Wr(m, 1, { duration: X.tick, ease: "linear" });
      return () => N.stop();
    }
    const v = m.get();
    if (l === "holding") {
      const N = Wr(m, 1, { duration: n * (1 - v) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = Wr(m, 0, { duration: n * v / Hf / 1e3, ease: Uf });
    return () => w.stop();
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
        /* @__PURE__ */ u(xc, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          Y.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(xc, { committed: h, label: e, confirmLabel: t })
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
function xc({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: X.settle, ease: Uf };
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
const w2 = de.out;
function k2({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return j(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    Y.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: X.settle, ease: w2 },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      "data-tauri-drag-region": "false",
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ye, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(v2, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(ye, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function y5({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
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
  return /* @__PURE__ */ g(q, { children: [
    o ? /* @__PURE__ */ u(
      k2,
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
      xr,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(q, { children: [
          /* @__PURE__ */ u("span", { className: $("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function N2({ variants: e, onSave: t, onDone: n }) {
  const i = V(null), [r, o] = F(""), [s, a] = F(!1), [l, c] = F(null), d = r.trim(), f = e.some((p) => p.name === d);
  j(() => {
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
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "text-caption text-accent-ink", children: "Save these values as" }),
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
          className: "text-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: s ? "Saving" : f ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: $("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function T2(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -qf(e));
  return { lo: Tn(Math.floor(n / r) * r, r), hi: Tn(Math.ceil(i / r) * r, r), step: r };
}
function Gf(e, t) {
  const n = T2(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function qf(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Tn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const C2 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function nr(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : C2.has(e.kind);
}
const es = 200;
function S2(e, t) {
  const n = {};
  for (const i of e) {
    if (!nr(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function b5(e, t, n, i) {
  const r = e.filter(nr), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const A2 = /wall|thickness|lip|rim|shell/;
function M2(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Gf(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (A2.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Tn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Tn(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const yc = "More";
function P2(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(yc, [...t.get(yc) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const Ks = de.out, bc = "mm", vc = 4, E2 = 60, wc = 6;
function D2(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function un(e, t, n) {
  return String(t ? Math.round(e) : Tn(e, n));
}
function L2(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function R2({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function V2({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = he(), s = Ze();
  return /* @__PURE__ */ g("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        "aria-expanded": t,
        "aria-controls": s,
        onClick: i,
        className: "chrome flex h-9 w-full items-center gap-2 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { className: "text-caption min-w-0 truncate text-ink-soft", children: e.name }),
          n && !t ? /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent", children: /* @__PURE__ */ u("span", { className: "sr-only", children: ", has changes" }) }) : null,
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "text-caption text-faint tabular-nums", children: e.params.length }),
          /* @__PURE__ */ u("span", { className: $("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Le, { initial: !1, children: t ? /* @__PURE__ */ u(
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
        transition: { duration: o ? 0 : X.settle, ease: Ks },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function En({ param: e, onReset: t }) {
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
function F2({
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
  onSizeHighlight: d,
  onValue: f
}) {
  const h = t.kind === "int", p = Gf(t, h), m = Math.min(p.lo, n), x = Math.max(p.hi, n), v = h ? 1 : Math.min(p.step, 10 ** -qf(n)), [w, N] = F(() => un(n, h, v)), k = V(!1);
  if (!k.current) {
    const z = un(n, h, v);
    z !== w && N(z);
  }
  const C = he(), M = Ne(
    () => M2(t, r, o, s),
    [t, r, o, s]
  ), E = t2({
    value: n,
    onValueChange: f,
    min: m,
    max: x,
    step: v,
    detents: M,
    pull: (x - m) * 0.045
  }), [S, T] = F(null), [L, b] = F(0);
  j(() => {
    if (!S) return;
    b(S.end === "max" ? 3 : -3);
    const z = setTimeout(() => b(0), C ? 0 : X.tick * 1e3), re = setTimeout(() => T(null), 1200);
    return () => {
      clearTimeout(z), clearTimeout(re);
    };
  }, [S, C]);
  const O = (z) => T({ end: z }), G = (z) => {
    if (h) {
      f(Math.round(Number(z.target.value)));
      return;
    }
    E.onChange(z);
  }, B = V(!1), ee = V(!1), W = (z) => {
    z.button === 0 && (B.current = !0, ee.current = !1);
  }, ie = (z) => {
    if (!B.current) return;
    const re = z.currentTarget.getBoundingClientRect(), be = z.clientX > re.right + wc ? "max" : z.clientX < re.left - wc ? "min" : null;
    if (!be) {
      ee.current = !1;
      return;
    }
    ee.current || (be === "max" && n >= x ? (ee.current = !0, O("max")) : be === "min" && n <= m && (ee.current = !0, O("min")));
  }, te = () => {
    B.current = !1, ee.current = !1;
  }, Q = (z) => {
    const re = z.key === "ArrowRight" || z.key === "ArrowUp" || z.key === "PageUp", be = z.key === "ArrowLeft" || z.key === "ArrowDown" || z.key === "PageDown";
    re && n >= x ? O("max") : be && n <= m && O("min"), E.onKeyDown(z);
  }, I = () => {
    k.current = !1;
    const z = Number(w), re = h ? Math.round(z) : z;
    if (w.trim() === "" || !Number.isFinite(z) || re === n) {
      N(un(n, h, v));
      return;
    }
    f(re);
  }, K = (z, re, be) => {
    const P = h ? Math.round(z + re * be) : Tn(z + re * be, be);
    return P !== n && f(P), P;
  }, se = V(null), ve = V(0), Je = (z) => {
    z.button === 0 && (se.current = { x: z.clientX, from: n, step: v, scrubbing: !1 });
  }, Te = (z) => {
    const re = se.current;
    if (!re) return;
    const be = z.clientX - re.x;
    if (!re.scrubbing) {
      if (Math.abs(be) < vc) return;
      re.scrubbing = !0, z.currentTarget.setPointerCapture?.(z.pointerId);
    }
    const P = n;
    if (K(re.from, Math.round(be / vc), re.step) === P) return;
    const y = Date.now();
    y - ve.current >= E2 && (ve.current = y, Ft("tick"));
  }, we = (z) => {
    const re = se.current;
    se.current = null, re?.scrubbing && z.currentTarget.hasPointerCapture?.(z.pointerId) && z.currentTarget.releasePointerCapture(z.pointerId);
  }, pe = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-3.5",
      onFocus: () => d?.("focus", t.name),
      onBlur: (z) => {
        z.currentTarget.contains(z.relatedTarget) || d?.("focus");
      },
      onPointerEnter: (z) => {
        z.pointerType !== "touch" && d?.("hover", t.name);
      },
      onPointerLeave: (z) => {
        z.pointerType !== "touch" && d?.("hover");
      },
      children: [
        pe && /* @__PURE__ */ g("span", { className: "sr-only", id: pe, children: [
          "Sizes ",
          c === 1 ? "one through hole" : `${c} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ u(
            "label",
            {
              htmlFor: e,
              title: t.description,
              className: $("text-label min-w-0 truncate", l ? "text-fail" : i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
              children: oe(t.name)
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            E.activeLabel && n !== t.default ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: E.activeLabel }) : null,
            i ? /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                title: `Back to ${t.default}`,
                "aria-label": `Reset ${t.name} to default`,
                onClick: () => f(t.default),
                className: "text-caption rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                children: [
                  "was ",
                  t.default
                ]
              }
            ) : null,
            /* @__PURE__ */ u(
              "input",
              {
                value: w,
                onChange: (z) => {
                  k.current = !0, N(z.target.value);
                },
                onBlur: I,
                onPointerDown: Je,
                onPointerMove: Te,
                onPointerUp: we,
                onPointerCancel: we,
                onKeyDown: (z) => {
                  if (z.key === "Enter" && I(), z.key === "Escape") {
                    const re = se.current;
                    se.current = null, k.current = !1, re?.scrubbing ? f(re.from) : N(un(n, h, v));
                  }
                  (z.key === "ArrowUp" || z.key === "ArrowDown") && (z.preventDefault(), K(n, (z.key === "ArrowUp" ? 1 : -1) * (z.shiftKey ? 10 : 1), v));
                },
                "aria-describedby": a ? `${e}-unit` : pe,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: $(
                  "mono-value w-12 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
                  l ? "text-fail" : "text-ink",
                  i && "font-bold"
                )
              }
            ),
            a && /* @__PURE__ */ u("span", { id: `${e}-unit`, className: "text-caption text-muted", children: a })
          ] })
        ] }),
        /* @__PURE__ */ g(
          Y.div,
          {
            className: "relative",
            animate: { x: L },
            transition: { duration: C ? 0 : X.tick, ease: Ks },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": pe,
                  min: m,
                  max: x,
                  step: v,
                  value: n,
                  onChange: G,
                  onKeyDown: Q,
                  onPointerDown: W,
                  onPointerMove: ie,
                  onPointerUp: te,
                  onPointerCancel: te,
                  onLostPointerCapture: te,
                  "aria-label": oe(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": x === m ? 0 : (n - m) / (x - m) }
                }
              ),
              /* @__PURE__ */ u(n2, { detents: E.detents, min: m, max: x, activeDetent: E.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Le, { children: S ? /* @__PURE__ */ u(
          Y.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: C ? 0 : X.settle, ease: Ks },
            className: "text-caption text-accent-ink",
            children: S.end === "max" ? `${un(x, h, v)} ${a ?? bc} · widest this will go` : `${un(m, h, v)} ${a ?? bc} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function kc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-3.5 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: oe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(En, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": oe(t.name),
        onClick: () => r(!n),
        className: $(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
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
function Nc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = V(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(En, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > es * 0.8 ? /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        es
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: es,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: $(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Tc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: oe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(En, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(o2, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: $(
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
const Cc = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Sc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Cc.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(En, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Cc.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: $(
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
          className: $(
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
              "aria-label": `${oe(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function Ac({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), d = r?.kept ?? [], f = V(o);
  f.current = o;
  const h = V(!0);
  j(() => (h.current = !0, () => {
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
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(En, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: oe(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": oe(x.name),
          title: oe(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: $(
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
          className: $(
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
                "aria-label": `${oe(t.name)}, add a logo or drawing`,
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
const I2 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function v5({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onHold: l,
  onApply: c,
  stats: d,
  error: f,
  note: h,
  artwork: p,
  onSuggestColors: m,
  variants: x = [],
  onSaveVariant: v,
  fonts: w
}) {
  const N = V(l);
  N.current = l;
  const k = Ne(() => i.filter(nr), [i]), C = Ne(() => i.filter((P) => !nr(P)), [i]), { lead: M, folds: E } = Ne(() => P2(k), [k]), S = M.filter((P) => P.kind === "bool"), T = M.filter((P) => P.kind === "int" || P.kind === "float"), L = [
    ...M.filter((P) => P.kind === "layout"),
    ...M.filter((P) => P.kind === "artwork"),
    ...M.filter((P) => P.kind === "str"),
    ...M.filter((P) => P.kind === "choice")
  ], b = M.filter((P) => P.kind === "color"), [O, G] = F({}), B = (P) => O[P] ?? M.length === 0, ee = k.find((P) => P.kind === "str" && P.name === "text") ?? k.find((P) => P.kind === "str"), W = ee ? String(s[ee.name] ?? ee.default) : "", ie = Ne(() => S2(i, s), [i, s]), te = Object.keys(ie).length, Q = i.every((P) => !(P.name in ie) || P.kind === "int" || P.kind === "float"), [I, K] = F(!1), se = I ? null : h, ve = V(null), Je = fe((P) => {
    if (P)
      return () => {
        P.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && ve.current?.textContent && ve.current.focus();
        });
      };
  }, []);
  I && te === 0 && K(!1);
  const Te = Ze(), we = V(void 0);
  tt(() => {
    if (!t || we.current === t) return;
    const P = E.find((y) => y.params.some((R) => R.name === t.param));
    if (P && !B(P.name)) {
      G((y) => ({ ...y, [P.name]: !0 }));
      return;
    }
    we.current = t;
    const Z = document.getElementById(Te + t.param);
    Z?.focus({ preventScroll: !0 }), Z?.scrollIntoView?.({ block: "nearest" });
  }, [t, E, O, Te]);
  const pe = (P, Z) => {
    a({ ...s, [P]: Z });
  }, z = d?.size_mm ? [d.size_mm[0], d.size_mm[1]] : null, re = (P, Z) => {
    const y = String(s[P.name] ?? P.default);
    return /* @__PURE__ */ u(
      x2,
      {
        param: P,
        value: y,
        dirty: Z,
        footprint: z,
        sizes: d?.compartments?.find((R) => R.layout === y)?.cells ?? null,
        reset: Z ? /* @__PURE__ */ u(En, { param: P, onReset: () => pe(P.name, P.default) }) : null,
        onValue: (R) => pe(P.name, R)
      },
      P.name
    );
  }, be = (P) => {
    const Z = { id: `${Te}${P.name}`, param: P, dirty: P.name in ie }, y = s[P.name] ?? P.default;
    if (P.kind === "bool") return /* @__PURE__ */ u(kc, { ...Z, value: y, onValue: (D) => pe(P.name, D) }, P.name);
    if (P.kind === "int" || P.kind === "float") {
      const D = e?.filter((J) => J.param === P.name).length;
      return /* @__PURE__ */ u(
        F2,
        {
          ...Z,
          holeCount: D,
          onSizeHighlight: D ? n : void 0,
          value: y,
          measurements: r,
          nozzle: o,
          onValue: (J) => pe(P.name, J)
        },
        P.name
      );
    }
    if (P.kind === "choice")
      return /* @__PURE__ */ u(Tc, { ...Z, value: String(y), onValue: (D) => pe(P.name, D), fonts: w, sample: W }, P.name);
    if (P.kind === "artwork")
      return /* @__PURE__ */ u(Ac, { ...Z, value: String(y), source: p, onValue: (D) => pe(P.name, D) }, P.name);
    if (P.kind === "layout") return re(P, Z.dirty);
    const R = P.kind === "str" ? Nc : Sc;
    return /* @__PURE__ */ u(R, { ...Z, value: String(y), onValue: (D) => pe(P.name, D) }, P.name);
  };
  return k.length === 0 && !m ? null : /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    f ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "text-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: f }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex flex-col gap-2 py-2.5 empty:hidden",
        onPointerDown: (P) => {
          const Z = P.target;
          if (!l || P.button || !(Z instanceof HTMLInputElement) || Z.type !== "range" && !["numeric", "decimal"].includes(Z.inputMode)) return;
          l(!0);
          const y = ["pointerup", "pointercancel", "blur"], R = () => {
            for (const D of y) window.removeEventListener(D, R);
            N.current?.(!1);
          };
          for (const D of y) window.addEventListener(D, R);
        },
        children: [
          C.length > 0 ? /* @__PURE__ */ g(q, { children: [
            /* @__PURE__ */ u(R2, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: C.map((P) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: P.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: oe(P.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[P.name] ?? P.default) })
            ] }, P.name)) })
          ] }) : null,
          L.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-1", children: L.map((P) => {
            const Z = {
              id: `${Te}${P.name}`,
              param: P,
              value: String(s[P.name] ?? P.default),
              dirty: P.name in ie,
              onValue: (y) => pe(P.name, y)
            };
            return P.kind === "artwork" ? /* @__PURE__ */ u(Ac, { ...Z, source: p }, P.name) : P.kind === "layout" ? re(P, Z.dirty) : P.kind === "str" ? /* @__PURE__ */ u(Nc, { ...Z }, P.name) : /* @__PURE__ */ u(Tc, { ...Z, fonts: w, sample: W }, P.name);
          }) }) : null,
          b.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-1", children: b.map((P) => /* @__PURE__ */ u(
            Sc,
            {
              id: `${Te}${P.name}`,
              param: P,
              value: String(s[P.name] ?? P.default),
              dirty: P.name in ie,
              onValue: (Z) => pe(P.name, Z)
            },
            P.name
          )) }) : null,
          S.length + T.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            S.map((P) => /* @__PURE__ */ u(
              kc,
              {
                id: `${Te}${P.name}`,
                param: P,
                value: s[P.name] ?? P.default,
                dirty: P.name in ie,
                onValue: (Z) => pe(P.name, Z)
              },
              P.name
            )),
            T.map(be)
          ] }) : null,
          E.length > 0 ? /* @__PURE__ */ u("div", { className: $("-mb-2.5", M.length > 0 || C.length > 0 ? "mt-1" : "-mt-2.5"), children: E.map((P) => /* @__PURE__ */ u(
            V2,
            {
              fold: P,
              open: B(P.name),
              changed: P.params.some((Z) => Z.name in ie),
              onToggle: () => G((Z) => ({ ...Z, [P.name]: !B(P.name) })),
              children: P.params.map(be)
            },
            P.name
          )) }) : null
        ]
      }
    ),
    /* @__PURE__ */ u(
      "p",
      {
        ref: ve,
        tabIndex: -1,
        role: "status",
        className: se ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: se
      }
    ),
    te > 0 && I && v ? /* @__PURE__ */ u("div", { ref: Je, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      N2,
      {
        variants: x,
        onSave: v,
        onDone: () => K(!1)
      }
    ) }) : te > 0 ? /* @__PURE__ */ g("div", { ref: Je, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ g("span", { className: "text-label flex-1 whitespace-nowrap text-ink-soft", children: [
          te,
          " unsaved ",
          Q ? te === 1 ? "size" : "sizes" : te === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => a({}),
            className: "text-label shrink-0 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ g("div", { className: "flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs", children: [
        /* @__PURE__ */ u("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
          e2,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => c(ie)
          }
        ) }),
        v ? /* @__PURE__ */ u(
          ye,
          {
            title: "Keep these values under a name, and switch between them at the top of this panel.",
            onClick: () => K(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null,
    m ? /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        title: "Writes the request in the chat for you to send",
        onClick: () => m(i.some((P) => P.kind === "color")),
        className: "text-label chrome flex h-9 items-center gap-2 border-t border-line-soft px-3.5 text-left font-normal text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u(H, { name: "chat" }),
          i.some((P) => P.kind === "color") ? "Suggest other colors" : "Suggest colors"
        ]
      }
    ) : null
  ] });
}
function w5({ stats: e, building: t, onChooseJoint: n }) {
  if (!e?.size_mm) return null;
  const i = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ g("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(Mc, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(Mc, { label: e.finished_bbox ? "With fins" : void 0, size: e.size_mm, fading: t }),
    i ? /* @__PURE__ */ g("span", { className: "text-caption", children: [
      "Prints in ",
      i,
      " pieces",
      e.joint ? `, ${I2[e.joint]}` : null
    ] }) : null,
    i && e.joint && n ? /* @__PURE__ */ u(ye, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: n, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ g("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        L2(e.meshes)
      ] })
    ) : null
  ] });
}
function Mc({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ g("span", { className: $("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: D2(t) })
  ] });
}
const Kf = Zs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = F(null), f = fe(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return tt(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Wc(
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
}), Yf = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function $2(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Xf = "nurb.exportFormat";
function O2() {
  try {
    const e = localStorage.getItem(Xf);
    if (Yf.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function k5({ ref: e, partId: t, export: n, status: i, revision: r, runId: o, openIn: s }) {
  const [a, l] = F(O2), [c, d] = F(!1), [f, h] = F(null), [p, m] = F(null), x = V(null), v = V(null), w = V(null), N = V(null), k = V(0);
  hh(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => w.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const C = V({ partId: t, revision: r, runId: o });
  j(() => {
    const T = C.current;
    T.partId === t && Object.is(T.revision, r) && Object.is(T.runId, o) || (C.current = { partId: t, revision: r, runId: o }, k.current += 1, h(null), m(null));
  }, [t, r, o]), j(() => {
    if (!c) return;
    const T = (b) => {
      const O = b.target;
      x.current?.contains(O) || N.current?.contains(O) || d(!1);
    }, L = (b) => {
      if (b.key === "Escape") {
        d(!1), v.current?.focus();
        return;
      }
      if (b.key !== "ArrowDown" && b.key !== "ArrowUp") return;
      const O = Array.from(w.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (O.length === 0) return;
      b.preventDefault();
      const G = b.key === "ArrowDown" ? 1 : -1, B = O.indexOf(document.activeElement), ee = B === -1 ? G === 1 ? 0 : O.length - 1 : (B + G + O.length) % O.length;
      O[ee].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", L);
    };
  }, [c]);
  const M = async (T, L) => {
    const b = ++k.current;
    h(T), m(null);
    try {
      await L(), b === k.current && d(!1);
    } catch (O) {
      if (b !== k.current) return;
      m(O instanceof Error ? O.message : "The export did not finish."), d(!0);
    } finally {
      b === k.current && h(null);
    }
  }, E = (T) => M(T, () => n(T)), S = (T) => {
    l(T);
    try {
      localStorage.setItem(Xf, T);
    } catch {
    }
    E(T);
  };
  return /* @__PURE__ */ g("div", { ref: x, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: f !== null,
          onClick: () => {
            E(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(H, { name: "download" }),
            f ? "Preparing…" : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: v,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((T) => !T),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ g(
      Kf,
      {
        ref: N,
        anchor: v,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: Zn(r) }) : null
          ] }),
          p ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: w,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Yf.map((T) => {
                  const L = f === T.format, b = a === T.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": b || void 0,
                      onClick: () => S(T.format),
                      className: $(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        b && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: T.format.toUpperCase() }),
                          b ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          L ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : T.recommended ? /* @__PURE__ */ u("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: T.caption })
                      ]
                    },
                    T.format
                  );
                }),
                s ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      M("slicer", s.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "text-label text-ink", children: [
                          "Open in ",
                          s.name
                        ] }),
                        f === "slicer" ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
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
                    disabled: f !== null,
                    onClick: () => {
                      E("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        f === "gif" ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          ),
          i ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: $2(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function N5({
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
  }, [l, a]), /* @__PURE__ */ g(
    Kf,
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
        /* @__PURE__ */ g("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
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
              className: $(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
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
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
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
function vr({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ g(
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
const Ys = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", dn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Mi = "text-caption text-muted";
function T5({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = F("catalog"), [c, d] = F(""), [f, h] = F(null), [p, m] = F(""), [x, v] = F("256"), [w, N] = F("256"), [k, C] = F("256"), [M, E] = F(""), [S, T] = F(""), [L, b] = F(null);
  j(() => {
    const W = (ie) => {
      ie.key === "Escape" && s();
    };
    return window.addEventListener("keydown", W), () => window.removeEventListener("keydown", W);
  }, [s]);
  const O = Ne(() => {
    const W = c.trim().toLowerCase(), ie = W ? e.filter(
      (I) => I.label.toLowerCase().includes(W) || I.brand.toLowerCase().includes(W) || Ys(I.bed).toLowerCase().includes(W)
    ) : e, te = [], Q = /* @__PURE__ */ new Map();
    for (const I of ie)
      Q.has(I.brand) || (Q.set(I.brand, []), te.push(I.brand)), Q.get(I.brand).push(I);
    return te.map((I) => ({ brand: I, rows: Q.get(I) }));
  }, [e, c]), G = (W) => {
    W && !p.trim() && m(W.trim()), b(null), l("custom");
  }, B = () => {
    if (!o) return;
    const W = p.trim();
    if (!W) {
      b("Give this printer a name.");
      return;
    }
    const ie = [Number(x), Number(w), Number(k)];
    if (ie.some((te) => !Number.isFinite(te) || te < 10 || te > 2e3)) {
      b("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    b(null), o({
      label: W,
      bed: [ie[0], ie[1], ie[2]],
      ...M.trim() ? { slicer: M.trim() } : {},
      ...S ? { slicer_app: S } : {}
    });
  }, ee = L || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (W) => W.target === W.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              vr,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(di, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  zs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (W) => {
                      b(null), l(W);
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
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (W) => d(W.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(q, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => G(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : O.map((W) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: W.brand }),
                W.rows.map((ie) => {
                  const te = f === ie.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": te,
                      onClick: () => h(ie.name),
                      className: $(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        te ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: te ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ie.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Ys(ie.bed) })
                      ]
                    },
                    ie.name
                  );
                })
              ] }, W.brand)) }),
              ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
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
                onSubmit: (W) => {
                  W.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Mi, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: dn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (W) => m(W.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Mi, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${dn} font-mono tabular-nums`,
                              value: x,
                              onChange: (W) => v(W.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${dn} font-mono tabular-nums`,
                              value: w,
                              onChange: (W) => N(W.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${dn} font-mono tabular-nums`,
                              value: k,
                              onChange: (W) => C(W.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Mi, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: dn,
                          value: S,
                          onChange: (W) => T(W.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((W) => /* @__PURE__ */ u("option", { value: W.name, children: W.label }, W.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Mi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: dn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (W) => E(W.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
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
const Ut = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", In = "text-caption text-muted";
function C5({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = F(l), [f, h] = F(e.nozzle), [p, m] = F(String(e.bed[0] ?? 256)), [x, v] = F(String(e.bed[1] ?? 256)), [w, N] = F(String(e.bed[2] ?? 256)), [k, C] = F(e.slicer ?? ""), [M, E] = F(e.slicer_app ?? ""), [S, T] = F(null), [L, b] = F(l);
  j(() => {
    const B = (ee) => {
      ee.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const O = () => {
    const B = c.trim();
    if (!B) {
      T("Give this printer a name.");
      return;
    }
    const ee = [Number(p), Number(x), Number(w)];
    if (ee.some((W) => !Number.isFinite(W) || W < 10 || W > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), b(c), o({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [ee[0], ee[1], ee[2]],
      slicer: k.trim(),
      slicer_app: M
    });
  }, G = S || (L === c ? r : null);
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
              vr,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(di, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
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
                        /* @__PURE__ */ u("span", { className: In, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Ut,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), T(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: In, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Ut, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ g("option", { value: B, children: [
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
                        /* @__PURE__ */ u("span", { className: In, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          Ys(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${Ut} font-mono tabular-nums`,
                              value: p,
                              onChange: (B) => m(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${Ut} font-mono tabular-nums`,
                              value: x,
                              onChange: (B) => v(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${Ut} font-mono tabular-nums`,
                              value: w,
                              onChange: (B) => N(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: In, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Ut,
                          value: M,
                          onChange: (B) => E(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: In, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Ut,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: (B) => C(B.target.value)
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
                        className: "chrome text-label text-muted transition-colors hover:text-ink disabled:opacity-50",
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
const B2 = "" + new URL("nurb-lockup.svg", import.meta.url).href, z2 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, j2 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, _2 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, W2 = "" + new URL("favicon.svg", import.meta.url).href, U2 = "" + new URL("auth-plane.svg", import.meta.url).href, H2 = "" + new URL("ghost-bracket.svg", import.meta.url).href, G2 = "" + new URL("404-squiggle.svg", import.meta.url).href, Qf = { lockup: B2, mark: z2, markOutline: j2, markSmall: _2, favicon: W2, authPlane: U2, ghostBracket: H2, squiggle: G2 }, Zf = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), $n = 240, Pi = 148;
function Lt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Jf({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((b) => b > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((b) => b / o), c = [
    Lt(0, 0, 0),
    Lt(s, 0, 0),
    Lt(s, a, 0),
    Lt(0, a, 0),
    Lt(0, 0, l),
    Lt(s, 0, l),
    Lt(s, a, l),
    Lt(0, a, l)
  ], d = c.map((b) => b[0]), f = c.map((b) => b[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), v = Math.min(($n - 60) / (p - h), (Pi - 40) / (x - m)), w = $n / 2 - (h + p) / 2 * v, N = Pi / 2 - (m + x) / 2 * v, k = (b) => `${(c[b][0] * v + w).toFixed(1)},${(c[b][1] * v + N).toFixed(1)}`, C = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, M = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, E = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, S = $n / 2, T = Math.max(...c.map((b) => b[1])) * v + N + 6, L = (p - h) * v / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${$n} ${Pi}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: C }),
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${$n} ${Pi}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: S, cy: T, rx: L, ry: L * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: C, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const q2 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', K2 = q2.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function S5({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: K2 }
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
const Y2 = de.out, X2 = { duration: 0 }, Q2 = typeof window > "u" ? j : tt;
function Z2({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = F({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, Q2(() => {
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
function J2({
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
  const f = he() === !0, { ref: h, status: p, instant: m } = Z2({ src: e, onReady: l, onError: c }), x = p === "ready", v = f || m, w = v ? X2 : { duration: X.arrive, ease: Y2 };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: $("relative w-full overflow-hidden rounded-[6px]", d),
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
              v ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const Pc = 3e4;
function ek(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Pc - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Pc : !1;
}
function A5({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = L1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Wd(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = ek(c, e.buildingSince), h = wf(), p = Kc(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                J2,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Jf, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          xr,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(tk, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : Zn(e.revision)) })
        ] })
      ]
    }
  );
}
function tk({ name: e, onDone: t }) {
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
function M5({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = wf(), r = Kc(), o = Wd(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: $(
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
            ) : /* @__PURE__ */ u(Jf, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        xr,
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
        /* @__PURE__ */ g("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function P5({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Zf(Qf.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ye, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ye, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function E5({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Zf(Qf.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function D5({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: $("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        o ? /* @__PURE__ */ u("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ u("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function nk({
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
function L5({ children: e, className: t }) {
  return /* @__PURE__ */ u(nk, { className: $("items-center justify-center", t), children: e });
}
const Ec = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, ik = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function rk(e, t) {
  return ik.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function R5({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !rk(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${Ec.oring}` } : { backgroundColor: Ec[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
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
        className: "chrome text-caption border-t border-line-soft px-4 py-2 text-left text-accent-ink transition-colors hover:text-accent",
        onClick: n,
        children: t?.length ? "Edit your hardware" : "Add the hardware you own"
      }
    ) : null
  ] });
}
function V5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function F5({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(q, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function I5() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function sk({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function $5({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(sk, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function O5({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
const ok = nn(null);
function B5({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  const s = Ee(ok);
  return /* @__PURE__ */ g("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      vr,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || s ? /* @__PURE__ */ g("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          s ? /* @__PURE__ */ u(di, { icon: "sidebar", label: `Fold the chat (${s.keys})`, className: "-mr-2", onClick: s.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function ak({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function z5({
  count: e,
  unsaved: t = 0,
  variantPicker: n,
  pinned: i,
  params: r,
  notes: o,
  problem: s,
  print: a,
  actions: l,
  printRef: c,
  folded: d = !1,
  onFold: f
}) {
  return /* @__PURE__ */ g(
    "aside",
    {
      "aria-label": "Sizes and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end justify-between gap-4 *:pointer-events-auto ${d ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        d ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            "aria-expanded": !1,
            title: "Show the sizes",
            onClick: () => f?.(!1),
            className: "panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { className: "text-label font-semibold", children: "Sizes" }),
              /* @__PURE__ */ u("span", { className: `text-label ${t ? "text-accent-ink" : "font-normal text-muted"}`, children: t ? `${t} unsaved` : e }),
              /* @__PURE__ */ u(H, { name: "chevron-down", className: "text-ink-soft" })
            ]
          }
        ) : null,
        /* @__PURE__ */ g("section", { "aria-label": "Sizes", hidden: d, className: d ? void 0 : "panel flex min-h-0 w-full flex-col overflow-hidden", children: [
          /* @__PURE__ */ u(
            vr,
            {
              label: "Sizes",
              inset: 14,
              trailing: /* @__PURE__ */ g("span", { className: "flex min-w-0 items-center gap-1", children: [
                n,
                f ? /* @__PURE__ */ u(
                  "button",
                  {
                    type: "button",
                    "aria-expanded": !0,
                    "aria-label": "Fold the sizes",
                    title: "Fold the sizes",
                    onClick: () => f(!0),
                    className: "-mr-2 flex size-7 shrink-0 items-center justify-center rounded-[4px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                    children: /* @__PURE__ */ u(H, { name: "chevron-up" })
                  }
                ) : null
              ] })
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto", children: [
            i && i.length > 0 ? /* @__PURE__ */ g(q, { children: [
              /* @__PURE__ */ u(ak, { children: "Set by the plan" }),
              /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-1", children: i.map((h) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
                /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: oe(h.name) }),
                /* @__PURE__ */ u("span", { className: "flex-1" }),
                /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: h.value })
              ] }, h.name)) })
            ] }) : null,
            r,
            o
          ] })
        ] }),
        /* @__PURE__ */ g("section", { ref: c, "aria-label": "Print", className: "panel flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto", children: [
            d && s ? /* @__PURE__ */ g("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(H, { name: "warning", className: "text-fail" }),
              /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate font-semibold text-ink", children: s.text }),
              /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: s.onShow,
                  className: "text-label rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  children: "Show"
                }
              )
            ] }) : null,
            a
          ] }),
          /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: l })
        ] })
      ]
    }
  );
}
const lk = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, ck = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function j5({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = lk[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: $("shrink-0", ck[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: $("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
function _5({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: $(
        "flex w-full items-start gap-2 border-t border-line-soft px-3.5 py-[9px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ g("span", { className: "text-label font-normal text-ink-soft", children: [
            o,
            " sharp ",
            o === 1 ? "edge" : "edges"
          ] }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "text-label text-accent-ink", children: i ? "Hide" : "Show" })
        ] }),
        i ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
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
        ] }) : null
      ] })
    }
  );
}
const eh = de.out, ts = 3;
function Dc(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function uk({ from: e, to: t }) {
  const [n, i] = [Dc(e), Dc(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function W5({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: o,
  onAsk: s
}) {
  const a = he();
  return /* @__PURE__ */ u(Le, { children: e ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : X.settle, ease: eh },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${Zn(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Zn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ g("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, ts).map((l) => /* @__PURE__ */ g("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: oe(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: uk(l) })
            ] }, l.name)),
            r.length > ts ? /* @__PURE__ */ g("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - ts,
              " more"
            ] }) : null
          ] }) : null,
          r.length && o || s ? /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && o ? /* @__PURE__ */ u(ye, { variant: "ink", onClick: o, children: "Undo" }) : null,
            s ? /* @__PURE__ */ u(ye, { title: "Writes the request in the chat for you to send", onClick: s, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function U5({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = he(), o = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Le, { children: e.length > 0 ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : X.settle, ease: eh },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((s, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === s.message) !== a ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": s.message === o,
                disabled: !n,
                onClick: () => n?.(s.message === o ? null : a),
                className: $(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  s.message === o && "bg-fail/8"
                ),
                children: s.message.charAt(0).toUpperCase() + s.message.slice(1)
              }
            ) }, `${s.rule}:${s.message}`)
          )) }),
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(ye, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function H5({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const Lc = de.out;
function G5({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(Le, { children: e ? /* @__PURE__ */ u(dk, { expected: t ?? null, label: n }, "building") : null });
}
function q5({ children: e, hint: t }) {
  return /* @__PURE__ */ g(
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
function dk({ expected: e, label: t }) {
  const n = he(), [i] = F(() => performance.now()), [r, o] = F(0), [s, a] = F(!1);
  return j(() => {
    const l = setInterval(() => o((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ g(
    Y.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: X.settle, ease: Lc, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: X.settle, ease: Lc },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: ci(r) }),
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
const th = de.out, fk = 3e3;
function K5({ on: e }) {
  const t = he();
  return /* @__PURE__ */ u(Le, { children: e ? /* @__PURE__ */ u(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : X.settle, ease: th },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function Y5({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = he(), o = V(e), [s, a] = F(!1), [l, c] = F(!1);
  j(() => {
    const h = o.current;
    if (o.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), fk);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : s ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : X.settle, ease: th }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(Le, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ u(
    Y.div,
    {
      ...f,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: d === "working" ? /* @__PURE__ */ g(q, { children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ g("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
        i ? /* @__PURE__ */ g(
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
      ] }) : /* @__PURE__ */ g(q, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    d
  ) : null }) });
}
const hk = de.out;
function X5({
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
      transition: { duration: o ? 0 : X.settle, ease: hk },
      className: $("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: "Update" }),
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
const Rc = de.out;
function pk(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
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
function Q5({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = pk(e, i), l = he(), c = t ? t(e) : String(e), [d, f] = F(c);
  j(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : X.settle, ease: Rc }, p = { duration: l ? 0 : X.tick * 2, ease: Rc };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: $(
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
            className: $(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Le, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Le, { initial: !1, children: s && o ? /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const mk = de.out, Vc = [100, 93, 97, 88, 95, 91];
function gk(e, t) {
  return t > 1 && e === t - 1 ? 62 : Vc[(e * 7 + 3) % Vc.length];
}
function xk({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), o = V(0);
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
function Z5({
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
  const { showSkeleton: c } = xk({ loading: e, delay: o, minVisible: s }), d = he(), f = V(null), h = V(null), [p, m] = F(!1), x = r ?? n * i, v = { duration: d ? 0 : X.settle, ease: mk };
  return j(() => {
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
      className: $("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          Y.div,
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
        /* @__PURE__ */ u(Le, { initial: !1, children: c ? /* @__PURE__ */ u(
          Y.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: v,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${gk(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Fc = de.out, Ic = 0.35, yk = 2200;
function J5({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = he(), l = Ze(), [c, d] = F(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const k = performance.now();
    let C = requestAnimationFrame(function M() {
      const E = Ic * (1 - Math.exp(-(performance.now() - k) / yk));
      d((S) => Math.max(S, E)), Ic - E > 2e-3 && (C = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(C);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), v = !f && m >= 1, w = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : X.settle, ease: Fc };
  return /* @__PURE__ */ g("div", { className: $("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          Y.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          Y.span,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, C) => /* @__PURE__ */ u(
          Y.span,
          {
            "data-lit": C < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: C < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : X.tick, ease: Fc }
          },
          C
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
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: v ? o : f ? r : "" })
  ] });
}
const ns = de.out, $c = { duration: 0 }, Oc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function bk({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = F(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = fe((m) => {
    o(m), a.current?.(m);
  }, []), d = fe(() => c("folded"), [c]), f = fe(() => c("open"), [c]), h = fe(() => c(s === "open" ? "folded" : "open"), [c, s]), p = fe(() => {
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
function e3({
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
  const h = he() === !0, p = Ze(), m = `${p}-body`, x = `${p}-title`, { state: v, open: w, dismissed: N, toggle: k, fold: C, dismiss: M } = bk({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), S = { duration: h ? 0 : X.settle, ease: ns };
  return /* @__PURE__ */ g(q, { children: [
    /* @__PURE__ */ u(
      Y.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: S,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: $("rounded-[12px] border", Oc[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0", Oc[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: k,
                    onKeyDown: (T) => {
                      T.key !== "Escape" || !w || (T.stopPropagation(), C());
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
                          transition: h ? $c : { duration: X.tick, ease: ns },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(di, { icon: "xmark", label: d, onClick: M }) : null
              ] }),
              E ? /* @__PURE__ */ u(
                Y.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? $c : { height: S, opacity: { duration: X.tick, ease: ns, delay: w ? 0.05 : 0 } },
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
const vk = de.out, nh = { duration: 0 }, wk = { duration: X.coast, ease: "linear", repeat: 1 / 0 };
function t3({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = V(0), r = V(null), o = fe(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = fe(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = fe((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = fe(() => {
    o(), n(null);
  }, [o]), c = fe(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = fe(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return j(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function n3({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = he() === !0, o = kk(e, r ? 0 : X.settle * 1e3), s = !e && o !== null, [a, l] = F(""), c = V(/* @__PURE__ */ new Set()), d = o?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: $("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ g(
      Y.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? nh : { duration: X.settle, ease: vk },
        style: { transformOrigin: "50% 0%" },
        className: $(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(Nk, { tone: d, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: $(
                  "block",
                  d === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && d !== "working" ? /* @__PURE__ */ u(di, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function kk(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), j(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function Nk({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    Y.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? nh : wk,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const Tk = de.out, Bc = { duration: 0 }, Ck = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function i3({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = Ck,
  className: r
}) {
  const o = he() === !0, [s, a] = F(0);
  j(() => {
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
      className: $(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Le, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          Y.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Bc } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Bc : { duration: X.settle, ease: Tk },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const ih = de.out, pn = { duration: 0 };
function Sk({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Ak({ reduced: e }) {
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
      transition: { duration: e ? 0 : X.settle, ease: ih }
    }
  ) });
}
function Mk() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function Pk({ reduced: e }) {
  return /* @__PURE__ */ g(
    Y.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? pn : { duration: X.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const Ek = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function r3({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = Sk({ steps: e, current: t, failed: n }), l = he() === !0, [c, d] = F("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : X.settle, ease: ih };
  return /* @__PURE__ */ g("div", { className: $("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Le, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pn },
              transition: f,
              children: /* @__PURE__ */ u(Ak, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pn },
              transition: f,
              children: /* @__PURE__ */ u(Mk, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pn },
              transition: f,
              children: /* @__PURE__ */ u(Pk, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pn },
              transition: pn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: $("text-caption min-w-0 flex-1 truncate transition-colors", Ek[h.status]), children: h.label }),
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
    /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const Dk = de.out, rh = /-?\d*\.?\d+/g, Lk = "12", Rk = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function Vk(e) {
  const t = e.match(rh);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Fk(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(rh, Lk);
    return { key: o, d: l, visible: !Vk(l) };
  });
}
function s3({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = Rk[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ne(() => Fk(s, a), [s, a]), d = he() ? { duration: 0 } : { duration: X.settle, ease: Dk };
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
        Y.path,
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
const sh = de.out;
function Ik({ value: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Le, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    Y.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : X.tick, ease: sh },
      children: e
    },
    e
  ) }) });
}
function o3({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), o = V(!1), s = e.length;
  j(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, Ft("scan"));
  }, [s]);
  const a = Go(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: $("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(Ik, { value: d }),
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
    /* @__PURE__ */ u(Y.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Le, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      Y.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: X.settle, ease: sh },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ye, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const $k = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function Ok(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function zc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match($k);
  if (!n) return t;
  for (const i of Ok(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function Bk(e, t) {
  const n = zc(e), i = zc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function zk(e, t) {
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
function jk(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const jc = 12;
function a3({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = Go(n !== null), a = jk(e), l = a?.before !== void 0 ? Bk(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = zk(a.before ?? "", a.after), f = r ? d : d.slice(0, jc);
  return /* @__PURE__ */ g("div", { className: $("flex flex-col gap-1.5", t), children: [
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
    /* @__PURE__ */ u(Y.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ g(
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
      !r && d.length > jc ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          onClick: () => o(!0),
          className: "text-caption self-start px-2 pt-1 text-faint hover:text-ink",
          children: "Show more"
        }
      ) : null
    ] }) : null }) })
  ] });
}
const oh = de.out;
function l3({ active: e, label: t = "Drop the photo here" }) {
  const n = he() === !0;
  return /* @__PURE__ */ u(Le, { initial: !1, children: e ? /* @__PURE__ */ u(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : X.tick, ease: oh },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function c3({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = F(0), s = he() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Le, { initial: !1, children: /* @__PURE__ */ u(
    Y.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : X.settle, ease: oh },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function u3(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  xv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  T5 as AddPrinterDialog,
  o3 as ApprovalCard,
  c5 as AssistantMarkdown,
  J2 as BlurUpImage,
  l5 as BuildCard,
  W5 as BuildFailedBanner,
  ye as Button,
  B5 as ChatPanel,
  e3 as CollapsibleBanner,
  k2 as ConfirmDialog,
  c3 as CyclingPlaceholder,
  h5 as DesignsCard,
  n2 as DetentMarks,
  l3 as DropHint,
  a3 as EditChips,
  C5 as EditPrinterDialog,
  E5 as EmptyProject,
  P5 as EmptyShelf,
  k5 as ExportMenu,
  Kf as Floating,
  F5 as FloatingHeader,
  ok as FoldChatContext,
  R5 as HardwareList,
  sk as HeaderCell,
  I5 as HeaderDivider,
  O5 as HeaderIcons,
  $5 as HeaderStack,
  v2 as HoldToConfirm,
  H as Icon,
  di as IconButton,
  s3 as IconMorph,
  Jf as IsoBox,
  n3 as LiveActivity,
  e2 as LoadingButton,
  S5 as Lockup,
  d5 as MeasurementCard,
  xr as Menu,
  i3 as NewItemsPill,
  vr as PanelStrip,
  z5 as ParamRail,
  F2 as ParamSlider,
  v5 as ParamsPanel,
  A5 as PartCard,
  w5 as PartSize,
  N5 as PrinterMenu,
  U5 as ProblemsBanner,
  J5 as ProgressBar,
  M5 as ProjectCard,
  j5 as RailDisclosure,
  zs as SegmentedControl,
  _5 as SharpEdges,
  m5 as SizeCard,
  Z5 as SkeletonSwap,
  u5 as SpecCard,
  D5 as Stage,
  G5 as StageBuilding,
  nk as StageColumn,
  L5 as StageEmpty,
  H5 as StageNotice,
  q5 as StageSize,
  Y5 as StageWorking,
  r3 as TaskSteps,
  Gd as ToolStepCard,
  z1 as ToolStepGroup,
  X5 as UpdateCard,
  Q5 as ValueFlash,
  y5 as VariantPicker,
  x5 as ViewerIsland,
  K5 as WorkingFrame,
  nr as adjustable,
  p5 as askedSizes,
  Ys as bedLine,
  Qf as brand,
  zk as changedLines,
  kv as changedSize,
  _d as clock,
  Ft as cue,
  b5 as currentVariant,
  qf as decimals,
  Bk as diffDefaults,
  wv as dimensionSource,
  S2 as dirtyValues,
  X as duration,
  de as ease,
  ci as elapsedLabel,
  L1 as formatBbox,
  a5 as initials,
  sr as isDark,
  zc as keywordDefaults,
  g5 as motionUnit,
  u3 as photoDescription,
  Gf as rangeFor,
  Jk as readSoundPrefs,
  Qh as readThemeChoice,
  Wd as relativeTime,
  Zn as rev,
  e5 as setSoundEnabled,
  t5 as setSoundVolume,
  n5 as setThemeChoice,
  f5 as settledDesigns,
  T2 as sliderRange,
  jk as sourceEdit,
  o5 as stackLabel,
  i5 as startTheme,
  Tn as tidy,
  V5 as totalHardware,
  Zw as useAsyncAction,
  Go as useAutoHeight,
  Z2 as useBlurUpImage,
  bk as useCollapsibleBanner,
  wf as useContextMenu,
  r5 as useCopyToClipboard,
  b2 as useHoldToConfirm,
  Kc as useIsDark,
  t3 as useLiveActivity,
  xk as useSkeletonSwap,
  t2 as useSliderDetents,
  Sk as useTaskSteps,
  pk as useValueFlash,
  oe as words
};
