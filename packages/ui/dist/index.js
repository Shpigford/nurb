import * as ai from "react";
import { useSyncExternalStore as Rd, useState as I, useRef as V, useEffect as j, useCallback as J, createContext as Bt, useLayoutEffect as $t, useId as Me, useContext as fe, useInsertionEffect as Or, useMemo as ae, Children as Ld, isValidElement as Vd, Fragment as Br, createElement as Fd, forwardRef as $r, Component as Id } from "react";
import { jsx as u, jsxs as y, Fragment as G } from "react/jsx-runtime";
import L from "clsx";
import Od from "react-markdown";
import { DirectionalLight as Bd, HemisphereLight as $d, Mesh as We, PlaneGeometry as jd, MeshStandardMaterial as jr, ReplaceStencilOp as bi, NotEqualStencilFunc as zd, DoubleSide as zr, Group as Ft, LineSegments as xt, EdgesGeometry as Qi, LineBasicMaterial as ze, MeshBasicMaterial as st, GreaterDepth as _d, BufferGeometry as dn, BufferAttribute as fn, SphereGeometry as _r, Box3 as en, Vector3 as ee, Quaternion as Ys, IncrementWrapStencilOp as vi, BackSide as Ud, AlwaysStencilFunc as Wd, DecrementWrapStencilOp as wi, FrontSide as Hd, Frustum as Gd, Matrix4 as Kd, BoxGeometry as qd, Scene as Yd, Color as Xs, PerspectiveCamera as Xd, Plane as Qd, WebGLRenderer as Zd, Raycaster as Jd, Vector2 as ef, Sphere as tf } from "three";
import { OrbitControls as nf } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as Qs } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as Al } from "react-dom";
const Cl = {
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
function rf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Cl, e);
}
const Ur = 0.05, sf = 0.05, of = 1e-3, af = 4;
function lf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ur);
}
function cf(e, t, n, i) {
  const r = n.attack + n.decay + Ur, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function uf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function df(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ur));
}
function ff(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(of) / Math.log(e.feedback)));
}
let ki = null;
function hf(e) {
  if (ki)
    return ki;
  const t = e.createGain();
  t.gain.value = af;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ki = t, t;
}
function Zs(e, t, n) {
  const i = e.currentTime, r = hf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? uf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? lf(e, o, l, c) : cf(e, o, l, c);
  }
  const a = (df(t) + ff(t.shimmer) + sf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let kn = null, Zi = !0, Ji = 1;
function Pl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function pf(e) {
  typeof e == "boolean" && (Zi = e);
}
function mf(e) {
  Ji = Pl(e, Ji);
}
function gf() {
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
function yf(e = "chime", t) {
  if (!Zi || !rf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Ji * Pl(t?.volume, 1);
  if (n === 0)
    return;
  const i = gf();
  if (!i)
    return;
  const r = Cl[e];
  if (i.state === "running")
    Zs(i, r, n);
  else
    try {
      i.resume().then(() => {
        Zi && i.state === "running" && Zs(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Rt = "nurb-sound-enabled", Wr = "nurb-sound-volume", Js = "nurb-completion-sound", Hr = 0.6;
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
function Gr(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Hr;
}
function Dw() {
  const e = ft(Js);
  e !== null && (e === "off" && ft(Rt) === null && Hn(Rt, "off"), Hn(Js, null));
  const t = ft(Rt) !== "off", n = ft(Wr), i = n === null ? Hr : Gr(Number(n));
  return Kr(t, i), { enabled: t, volume: i };
}
function Rw(e) {
  Hn(Rt, e ? null : "off"), Kr(e, xf());
}
function Lw(e) {
  const t = Gr(e);
  Hn(Wr, String(t)), Kr(ft(Rt) !== "off", t);
}
function xf() {
  const e = ft(Wr);
  return e === null ? Hr : Gr(Number(e));
}
function Kr(e, t) {
  try {
    pf(e), mf(t);
  } catch {
  }
}
function ot(e, t) {
  if (!(typeof window > "u") && ft(Rt) !== "off")
    try {
      yf(e, t);
    } catch {
    }
}
const er = "nurb-theme", Ml = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function bf() {
  let e = null;
  try {
    e = localStorage.getItem(er);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function tr() {
  const e = bf(), t = e === "dark" || e === "system" && !!Ml?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function Vw(e) {
  try {
    e === "system" ? localStorage.removeItem(er) : localStorage.setItem(er, e);
  } catch {
  }
  tr();
}
function Fw() {
  tr(), Ml?.addEventListener("change", tr);
}
const El = () => document.documentElement.dataset.theme === "dark", vf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Dl = () => Rd(vf, El, () => !1), H = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, te = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function Iw({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = I("idle"), o = V(null);
  j(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = J(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = J(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!wf(l)) throw new Error("clipboard unavailable");
        ot("success"), t?.(l), s("copied");
      } catch (c) {
        ot("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function wf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const kf = {
  share: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ y(G, { children: [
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
  loader: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ y(G, { children: [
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
  user: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function z({ name: e, className: t, ...n }) {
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
      children: kf[e]
    }
  );
}
const qr = Bt({});
function hn(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const Tf = typeof window < "u", tn = Tf ? $t : j, pn = /* @__PURE__ */ Bt(null);
function Yr(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function bt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Fe = (e, t, n) => n > t ? t : n < e ? e : n;
function nr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let wt = () => {
}, Pe = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (wt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(nr(t, n));
}, Pe = (e, t, n) => {
  if (!e)
    throw new Error(nr(t, n));
});
const Xe = {}, Xr = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Qr = (e) => typeof e == "object" && e !== null, Zr = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Rl(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Ve = /* @__NO_SIDE_EFFECTS__ */ (e) => e, mn = (...e) => e.reduce((t, n) => (i) => n(t(i))), It = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Gn {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Yr(this.subscriptions, t), () => this.remove(t);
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
const Te = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ae = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Ll = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, eo = /* @__PURE__ */ new Set();
function li(e, t, n) {
  e || eo.has(t) || (console.warn(nr(t, n)), eo.add(t));
}
const Nf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Vl = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Sf = 1e-7, Af = 12;
function Cf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Vl(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Sf && ++a < Af);
  return s;
}
// @__NO_SIDE_EFFECTS__
function gn(e, t, n, i) {
  if (e === t && n === i)
    return Ve;
  const r = (o) => Cf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Vl(r(o), t, i);
}
const Fl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Jr = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Il = /* @__PURE__ */ gn(0.33, 1.53, 0.69, 0.99), es = /* @__PURE__ */ Jr(Il), Ol = /* @__PURE__ */ Fl(es), Bl = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * es(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ts = (e) => 1 - Math.sin(Math.acos(e)), $l = /* @__PURE__ */ Jr(ts), jl = /* @__PURE__ */ Fl(ts), Pf = /* @__PURE__ */ gn(0.42, 0, 1, 1), Mf = /* @__PURE__ */ gn(0, 0, 0.58, 1), zl = /* @__PURE__ */ gn(0.42, 0, 0.58, 1), _l = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Ul(e, t) {
  return /* @__PURE__ */ _l(e) ? e[Nf(0, e.length, t)] : e;
}
const Wl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", to = {
  linear: Ve,
  easeIn: Pf,
  easeInOut: zl,
  easeOut: Mf,
  circIn: ts,
  circInOut: jl,
  circOut: $l,
  backIn: es,
  backInOut: Ol,
  backOut: Il,
  anticipate: Bl
}, Ef = (e) => typeof e == "string", no = (e) => {
  if (/* @__PURE__ */ Wl(e)) {
    Pe(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ gn(t, n, i, r);
  } else if (Ef(e))
    return Pe(to[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), to[e];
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
function Df(e) {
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
const Rf = 40;
function Hl(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Tn.reduce((x, T) => (x[T] = Df(o), x), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, g = () => {
    const x = Xe.useManualTiming, T = x ? r.timestamp : performance.now();
    n = !1, x || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, Rf), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, b = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Tn.reduce((x, T) => {
    const E = s[T];
    return x[T] = (C, N = !1, P = !1) => (n || b(), E.schedule(C, N, P)), x;
  }, {}), cancel: (x) => {
    for (let T = 0; T < Tn.length; T++)
      s[Tn[T]].cancel(x);
  }, state: r, steps: s };
}
const { schedule: q, cancel: Qe, state: ce, steps: Ti } = /* @__PURE__ */ Hl(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Ve, !0);
let Fn;
function Lf() {
  Fn = void 0;
}
const pe = {
  now: () => (Fn === void 0 && pe.set(ce.isProcessing || Xe.useManualTiming ? ce.timestamp : performance.now()), Fn),
  set: (e) => {
    Fn = e, queueMicrotask(Lf);
  }
}, Lt = (e) => Math.round(e * 1e5) / 1e5, Gl = (e) => (t) => typeof t == "string" && t.startsWith(e), Kl = /* @__PURE__ */ Gl("--"), Vf = /* @__PURE__ */ Gl("var(--"), ns = (e) => Vf(e) ? Ff.test(e.split("/*")[0].trim()) : !1, Ff = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function io(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const jt = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, nn = {
  ...jt,
  transform: (e) => Fe(0, 1, e)
}, Nn = {
  ...jt,
  default: 1
}, is = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function If(e) {
  return e == null;
}
const Of = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, rs = (e, t) => (n) => !!(typeof n == "string" && Of.test(n) && n.startsWith(e) || t && !If(n) && Object.prototype.hasOwnProperty.call(n, t)), ql = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(is);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Bf = (e) => Fe(0, 255, e), Ni = {
  ...jt,
  transform: (e) => Math.round(Bf(e))
}, ht = {
  test: /* @__PURE__ */ rs("rgb", "red"),
  parse: /* @__PURE__ */ ql("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Ni.transform(e) + ", " + Ni.transform(t) + ", " + Ni.transform(n) + ", " + Lt(nn.transform(i)) + ")"
};
function $f(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ir = {
  test: /* @__PURE__ */ rs("#"),
  parse: $f,
  transform: ht.transform
}, yn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Ke = /* @__PURE__ */ yn("deg"), _e = /* @__PURE__ */ yn("%"), B = /* @__PURE__ */ yn("px"), jf = /* @__PURE__ */ yn("vh"), zf = /* @__PURE__ */ yn("vw"), ro = {
  ..._e,
  parse: (e) => _e.parse(e) / 100,
  transform: (e) => _e.transform(e * 100)
}, Ct = {
  test: /* @__PURE__ */ rs("hsl", "hue"),
  parse: /* @__PURE__ */ ql("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + _e.transform(Lt(t)) + ", " + _e.transform(Lt(n)) + ", " + Lt(nn.transform(i)) + ")"
}, ue = {
  test: (e) => ht.test(e) || ir.test(e) || Ct.test(e),
  parse: (e) => ht.test(e) ? ht.parse(e) : Ct.test(e) ? Ct.parse(e) : ir.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ht.transform(e) : Ct.transform(e),
  getAnimatableNone: (e) => {
    const t = ue.parse(e);
    return t.alpha = 0, ue.transform(t);
  }
}, _f = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Yl = /* @__PURE__ */ new RegExp(is.source), Xl = /* @__PURE__ */ new RegExp(_f.source, "i");
function Uf(e) {
  return isNaN(e) && typeof e == "string" && (Yl.test(e) || Xl.test(e));
}
const Ql = "number", Zl = "color", Wf = "var", Hf = "var(", so = "${}", Gf = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Kf(e) {
  const t = e.toString();
  return Yl.test(t) || Xl.test(t);
}
function rn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Gf, (l) => (ue.test(l) ? (i.color.push(o), r.push(Zl), n.push(ue.parse(l))) : l.startsWith(Hf) ? (i.var.push(o), r.push(Wf), n.push(l)) : (i.number.push(o), r.push(Ql), n.push(parseFloat(l))), ++o, so)).split(so);
  return { values: n, split: a, indexes: i, types: r };
}
function qf(e) {
  return rn(e).values;
}
function Jl({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Ql ? r += Lt(i[o]) : s === Zl ? r += ue.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Yf(e) {
  return Jl(rn(e));
}
const Xf = (e) => typeof e == "number" ? 0 : ue.test(e) ? ue.getAnimatableNone(e) : e, Qf = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Xf(e);
function Zf(e) {
  const t = rn(e);
  return Jl(t)(t.values.map((i, r) => Qf(i, t.split[r])));
}
const Ce = {
  test: Uf,
  parse: qf,
  createTransformer: Yf,
  getAnimatableNone: Zf
};
function Si(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Jf({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Si(l, a, e + 1 / 3), o = Si(l, a, e), s = Si(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function Kn(e, t) {
  return (n) => n > 0 ? t : e;
}
const X = (e, t, n) => e + (t - e) * n, Ai = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, eh = [ir, ht, Ct], th = (e) => eh.find((t) => t.test(e));
function oo(e) {
  const t = th(e);
  if (!t)
    return wt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Ct && (n = Jf(n)), n;
}
const ao = (e, t) => {
  const n = oo(e), i = oo(t);
  if (!n || !i)
    return Kn(e, t);
  const r = { ...n };
  return (o) => (r.red = Ai(n.red, i.red, o), r.green = Ai(n.green, i.green, o), r.blue = Ai(n.blue, i.blue, o), r.alpha = X(n.alpha, i.alpha, o), ht.transform(r));
}, rr = /* @__PURE__ */ new Set(["none", "hidden"]);
function nh(e, t) {
  return rr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function ih(e, t) {
  return (n) => X(e, t, n);
}
function ss(e) {
  return typeof e == "number" ? ih : typeof e == "string" ? ns(e) ? Kn : ue.test(e) ? ao : oh : Array.isArray(e) ? ec : typeof e == "object" ? ue.test(e) ? ao : rh : Kn;
}
function ec(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => ss(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function rh(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ss(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function sh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const oh = (e, t) => {
  const n = Ce.createTransformer(t), i = rn(e), r = rn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? rr.has(e) && !r.values.length || rr.has(t) && !i.values.length ? nh(e, t) : mn(ec(sh(i, r), r.values), n) : (wt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Kn(e, t));
}, lo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function ah(e, t) {
  const n = lo.exec(e);
  if (!n)
    return;
  const i = lo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Lt(X(o, s, a)) + r;
}
function os(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return X(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = ah(e, t);
    if (r)
      return r;
  }
  return ss(e)(e, t);
}
const lh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => q.update(t, n),
    stop: () => Qe(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ce.isProcessing ? ce.timestamp : pe.now()
  };
}, tc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, as = 2e4;
function ls(e, t = 50, n = as, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function nc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ls(i), as);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ae(r)
  };
}
const re = {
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
function sr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const ch = 12;
function uh(e, t, n) {
  let i = n;
  for (let r = 1; r < ch; r++)
    i = i - e(i) / t(i);
  return i;
}
const Ci = 1e-3;
function dh({ duration: e = re.duration, bounce: t = re.bounce, velocity: n = re.velocity, mass: i = re.mass }) {
  let r, o;
  wt(e <= /* @__PURE__ */ Te(re.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Fe(re.minDamping, re.maxDamping, s), e = Fe(re.minDuration, re.maxDuration, /* @__PURE__ */ Ae(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = sr(c, s), m = Math.exp(-f);
    return Ci - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), g = sr(c * c, s);
    return (-r(c) + Ci > 0 ? -1 : 1) * ((h - p) * m) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Ci + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = uh(r, o, a);
  if (e = /* @__PURE__ */ Te(e), isNaN(l))
    return {
      stiffness: re.stiffness,
      damping: re.damping,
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
const ic = ["duration", "bounce"], rc = ["stiffness", "damping", "mass"];
function qn(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function fh(e) {
  let t = {
    velocity: re.velocity,
    stiffness: re.stiffness,
    damping: re.damping,
    mass: re.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!qn(e, rc) && qn(e, ic))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Fe(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: re.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = dh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: re.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function sn(e = re.visualDuration, t = re.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = fh({
    ...n,
    velocity: -/* @__PURE__ */ Ae(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Ae(Math.sqrt(s / l)), m = h * p, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, b = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? re.restSpeed.granular : re.restSpeed.default), g.restDelta = n.restDelta || (N ? re.restDelta.granular : re.restDelta.default);
  };
  b();
  let v, w, x;
  if (h < 1) {
    const N = sr(p, h), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    x = () => {
      P.A = (g.velocity + m * g.delta) / N, P.sinC = m * P.A + g.delta * N, P.cosC = m * g.delta - P.A * N;
    };
    const D = (k) => {
      k !== P.t && (P.t = k, P.env = Math.exp(-m * k), P.sin = Math.sin(N * k), P.cos = Math.cos(N * k));
    };
    v = (k) => (D(k), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), w = (k) => (D(k), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (h === 1) {
    v = (P) => g.target - Math.exp(-p * P) * (g.delta + (g.velocity + p * g.delta) * P);
    const N = { C: 0 };
    x = () => {
      N.C = g.velocity + p * g.delta;
    }, w = (P) => Math.exp(-p * P) * (p * N.C * P - g.velocity);
  } else {
    const N = p * Math.sqrt(h * h - 1);
    v = (D) => {
      const k = Math.exp(-m * D), _ = Math.min(N * D, 300);
      return g.target - k * ((g.velocity + m * g.delta) * Math.sinh(_) + N * g.delta * Math.cosh(_)) / N;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    x = () => {
      P.P = (g.velocity + m * g.delta) / N, P.sinh = m * P.P - g.delta * N, P.cosh = m * g.delta - P.P * N;
    }, w = (D) => {
      const k = Math.exp(-m * D), _ = Math.min(N * D, 300);
      return k * (P.sinh * Math.sinh(_) + P.cosh * Math.cosh(_));
    };
  }
  x();
  const T = !qn(n, rc) && qn(n, ic), E = f && c || null, C = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = T ? 0 : -/* @__PURE__ */ Ae(P), n.restSpeed && n.restDelta || b(), C.calculatedDuration = E, o.done = !1, x();
    },
    velocity: (N) => /* @__PURE__ */ Te(w(N)),
    next: (N) => {
      const P = v(N);
      if (f)
        o.done = N >= c;
      else {
        const D = /* @__PURE__ */ Te(w(N));
        o.done = Math.abs(D) <= g.restSpeed && Math.abs(g.target - P) <= g.restDelta;
      }
      return o.value = o.done ? g.target : P, o;
    },
    toString: () => {
      const N = Math.min(ls(C), as), P = tc((D) => C.next(N * D).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return C;
}
sn.applyToOptions = (e) => {
  const t = nc(e, 100, sn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Te(t.duration), e.type = "keyframes", e;
};
function or({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (N) => N < a || N > l, m = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const b = f + g, v = s === void 0 ? b : s(b);
  v !== b && (g = v - f);
  const w = (N) => -g * Math.exp(-N / i), x = (N) => {
    const P = w(N);
    h.done = Math.abs(P) <= c, h.value = h.done ? v : v + P;
  };
  let T, E;
  const C = (N) => {
    p(h.value) && (T = N, E = sn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -w(N) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return C(0), {
    calculatedDuration: null,
    next: (N) => {
      let P = !1;
      return !E && T === void 0 && (P = !0, x(N), C(N)), T !== void 0 && N >= T ? E.next(N - T) : (!P && x(N), h);
    }
  };
}
function hh(e, t, n) {
  const i = [], r = n || Xe.mix || os, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Ve : t;
      a = mn(l, a);
    }
    i.push(a);
  }
  return i;
}
function sc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Pe(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = hh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ It(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Fe(e[0], e[o - 1], d)) : c;
}
function oc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ It(0, t, i);
    e.push(X(n, 1, r));
  }
}
function ac(e) {
  const t = [0];
  return oc(t, e.length - 1), t;
}
function ph(e, t) {
  return e.map((n) => n * t);
}
function mh(e, t) {
  return e.map(() => t || zl).splice(0, e.length - 1);
}
function Pt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ _l(i) ? i.map(no) : no(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Xe.mix || os)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? Fe(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = ph(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : ac(t),
    e
  ), a = sc(s, t, {
    ease: Array.isArray(r) ? r : mh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const gh = 5;
function yh(e, t, n) {
  const i = Math.max(t - gh, 0);
  return /* @__PURE__ */ Ll(n - e(i), t - i);
}
function xh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : yh((i) => e.next(i).value, t, e.next(t).value);
}
const bh = (e) => e !== null;
function ci(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(bh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const vh = {
  decay: or,
  inertia: or,
  tween: Pt,
  keyframes: Pt,
  spring: sn
};
function lc(e) {
  typeof e.type == "string" && (e.type = vh[e.type]);
}
function cc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: pe.now(),
    frameTimestamp: ce.timestamp,
    frameIsProcessing: ce.isProcessing
  };
}
function uc(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...cc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function wh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...cc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class cs {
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
const kh = (e) => e / 100;
class Yn extends cs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== pe.now() && this.tick(pe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), uc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    lc(t);
    const { type: n = Pt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Pt;
    process.env.NODE_ENV !== "production" && l !== Pt && Pe(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Pt && typeof a[0] != "number" && (this.mixKeyframes = mn(kh, os(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = ls(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: b } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const v = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? v < 0 : v > r;
    this.currentTime = Math.max(v, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let x = this.currentTime, T = i;
    if (f) {
      const P = Math.min(this.currentTime, r) / a;
      let D = Math.floor(P), k = P % 1;
      !k && P >= 1 && (k = 1), k === 1 && D--, D = Math.min(D, f + 1), D % 2 && (h === "reverse" ? (k = 1 - k, p && (k -= p / a)) : h === "mirror" && (T = s)), x = Fe(0, 1, k) * a;
    }
    let E;
    w ? (this.delayState.value = d[0], E = this.delayState) : E = T.next(x), o && !w && (E.value = o(E.value));
    let { done: C } = E;
    !w && l !== null && (C = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && C);
    return N && m !== or && (E.value = ci(d, this.options, b, this.speed)), g && g(E.value), N && this.finish(), E;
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
    return /* @__PURE__ */ Ae(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ae(t);
  }
  get time() {
    return /* @__PURE__ */ Ae(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Te(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return xh(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(pe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ae(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = lh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(pe.now()), this.holdTime = this.currentTime;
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
const Th = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Nh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(is) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Th.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Sh = /\b([a-z-]*)\(.*?\)/gu, ar = {
  ...Ce,
  getAnimatableNone: (e) => {
    const t = e.match(Sh);
    return t ? t.map(Nh).join(" ") : e;
  }
}, lr = {
  ...Ce,
  getAnimatableNone: (e) => {
    const t = Ce.parse(e);
    return Ce.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, co = {
  ...jt,
  transform: Math.round
}, cr = {
  rotate: Ke,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Ke,
  rotateX: Ke,
  rotateY: Ke,
  rotateZ: Ke,
  scale: Nn,
  scaleX: Nn,
  scaleY: Nn,
  scaleZ: Nn,
  skew: Ke,
  skewX: Ke,
  skewY: Ke,
  distance: B,
  translateX: B,
  translateY: B,
  translateZ: B,
  x: B,
  y: B,
  z: B,
  perspective: B,
  transformPerspective: B,
  opacity: nn,
  originX: ro,
  originY: ro,
  originZ: B
}, Ue = {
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
  ...cr,
  zIndex: co,
  // SVG
  fillOpacity: nn,
  strokeOpacity: nn,
  numOctaves: co
}, Ah = {
  ...Ue,
  // Color props
  color: ue,
  backgroundColor: ue,
  outlineColor: ue,
  fill: ue,
  stroke: ue,
  // Border props
  borderColor: ue,
  borderTopColor: ue,
  borderRightColor: ue,
  borderBottomColor: ue,
  borderLeftColor: ue,
  filter: ar,
  WebkitFilter: ar,
  mask: lr,
  WebkitMask: lr
}, dc = (e) => Ah[e], Ch = /* @__PURE__ */ new Set([ar, lr]);
function us(e, t) {
  let n = dc(e);
  return Ch.has(n) || (n = Ce), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Ph(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const pt = (e) => e * 180 / Math.PI, ur = (e) => {
  const t = pt(Math.atan2(e[1], e[0]));
  return dr(t);
}, Mh = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ur,
  rotateZ: ur,
  skewX: (e) => pt(Math.atan(e[1])),
  skewY: (e) => pt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, dr = (e) => (e = e % 360, e < 0 && (e += 360), e), uo = ur, fo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ho = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Eh = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: fo,
  scaleY: ho,
  scale: (e) => (fo(e) + ho(e)) / 2,
  rotateX: (e) => dr(pt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => dr(pt(Math.atan2(-e[2], e[0]))),
  rotateZ: uo,
  rotate: uo,
  skewX: (e) => pt(Math.atan(e[4])),
  skewY: (e) => pt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function fr(e) {
  return e.includes("scale") ? 1 : 0;
}
function hr(e, t) {
  if (!e || e === "none")
    return fr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Eh, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Mh, r = a;
  }
  if (!r)
    return fr(t);
  const o = i[t], s = r[1].split(",").map(Dh);
  return typeof o == "function" ? o(s) : s[o];
}
const fc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return hr(n, t);
};
function Dh(e) {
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
], et = /* @__PURE__ */ new Set([...at, "pathRotation"]), po = (e) => e === jt || e === B, Rh = /* @__PURE__ */ new Set(["x", "y", "z"]), Lh = at.filter((e) => !Rh.has(e));
function Vh(e) {
  const t = [];
  return Lh.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Fh = /* @__PURE__ */ new Set(["bottom", "right"]);
function mo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const mt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => mo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => mo(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => hr(e, "x"),
  y: ({ transform: e }) => hr(e, "y")
};
mt.translateX = mt.x;
mt.translateY = mt.y;
const gt = /* @__PURE__ */ new Set();
let pr = !1, mr = !1, gr = !1;
function hc() {
  if (mr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    gt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Fh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Vh(r);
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
  mr = !1, pr = !1, gt.forEach((e) => e.complete(gr)), gt.clear();
}
function pc() {
  gt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (mr = !0);
  });
}
function Ih() {
  gr = !0, pc(), hc(), gr = !1;
}
function Oh(e, t, n) {
  if (typeof e == "string") {
    if (Xr(e) || Zr(e))
      return parseFloat(e);
    if (!Ce.test(e) && Ce.test(n))
      return us(t, n);
  }
  return e ?? void 0;
}
class ds {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (gt.add(this), pr || (pr = !0, q.read(pc), q.resolveKeyframes(hc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Oh(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Ph(t);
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
const fs = (e) => e.startsWith("--");
function mc(e, t, n) {
  fs(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Bh = {};
function gc(e, t) {
  const n = /* @__PURE__ */ Rl(e);
  return () => Bh[t] ?? n();
}
const $h = /* @__PURE__ */ gc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), yc = /* @__PURE__ */ gc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), qt = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, go = {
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
function xc(e, t) {
  if (e)
    return typeof e == "function" ? yc() ? tc(e, t) : "ease-out" : /* @__PURE__ */ Wl(e) ? qt(e) : Array.isArray(e) ? e.map((n) => xc(n, t) || go.easeOut) : go[e];
}
function jh(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = xc(a, r);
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
function hs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function zh({ type: e, ...t }) {
  return hs(e) && yc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class bc extends cs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Pe(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = zh(t);
    this.animation = jh(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = ci(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), mc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, uc(this, t, c);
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
    return /* @__PURE__ */ Ae(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ae(t);
  }
  get time() {
    return /* @__PURE__ */ Ae(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Te(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && $h() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Ve) : r(this);
  }
}
const vc = {
  anticipate: Bl,
  backInOut: Ol,
  circInOut: jl
};
function _h(e) {
  return e in vc;
}
function Uh(e) {
  typeof e.ease == "string" && _h(e.ease) && (e.ease = vc[e.ease]);
}
const Pi = 10;
class Wh extends bc {
  constructor(t) {
    Uh(t), lc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    }), l = Math.max(Pi, pe.now() - this.startTime), c = Fe(0, Pi, l - Pi), d = a.sample(l).value, { name: f } = this.options;
    o && f && mc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const yo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ce.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Hh(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Gh(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = yo(r, t), a = yo(o, t);
  return !s || !a ? (s !== a && wt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Hh(e) || (n === "spring" || hs(n)) && i;
}
function yr(e) {
  e.duration = 0, e.type = "keyframes";
}
const xr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Kh = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function qh(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Kh.test(e[t]))
      return !0;
  return !1;
}
const xo = /* @__PURE__ */ new Set([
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
]), Yh = /* @__PURE__ */ Rl(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Xh(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(xr.has(n) || xo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Yh() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (xr.has(n) || xo.has(n) && qh(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Qh = 40;
class Zh extends cs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = pe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || ds;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = pe.now();
    let f = !0;
    Gh(t, o, s, a) || (f = !1, (Xe.instantAnimations || !l) && d?.(ci(t, i, n)), t[0] = t[t.length - 1], yr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Qh ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Xh(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Wh(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Ih()), this._animation;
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
class Jh {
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
    return bo(this.animations, "duration");
  }
  get iterationDuration() {
    return bo(this.animations, "iterationDuration");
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
function bo(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class ep extends Jh {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function wc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const vo = 30, tp = (e) => !isNaN(parseFloat(e)), Yt = {
  current: void 0
};
class Xt {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = pe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = pe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = tp(this.current));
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
    q.read(() => {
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
    return Yt.current && Yt.current.push(this), this.current;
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
    const t = pe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > vo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, vo);
    return /* @__PURE__ */ Ll(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Ze(e, t) {
  return new Xt(e, t);
}
function kc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function ps(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? kc(n, e) : n;
}
const np = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, ip = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), rp = {
  type: "keyframes",
  duration: 0.8
}, sp = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, op = (e, { keyframes: t }) => t.length > 2 ? rp : et.has(e) ? e.startsWith("scale") ? ip(t[1]) : np : sp, ap = /* @__PURE__ */ new Set([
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
function lp(e) {
  for (const t in e)
    if (!ap.has(t))
      return !0;
  return !1;
}
const ui = (e, t, n, i = {}, r, o) => (s) => {
  const a = ps(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Te(l);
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
  lp(a) || Object.assign(d, op(e, d)), d.duration && (d.duration = /* @__PURE__ */ Te(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Te(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (yr(d), d.delay === 0 && (f = !0)), (Xe.instantAnimations || Xe.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, yr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = ci(d.keyframes, a);
    if (h !== void 0) {
      q.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Yn(d) : new Zh(d);
}, cp = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function up(e) {
  const t = cp.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const dp = 4;
function Tc(e, t, n = 1) {
  Pe(n <= dp, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = up(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Xr(s) ? parseFloat(s) : s;
  }
  return ns(r) ? Tc(r, t, n + 1) : r;
}
function wo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ms(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = wo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = wo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function yt(e, t, n) {
  const i = e.getProps();
  return ms(i, t, n !== void 0 ? n : i.custom, e);
}
const gs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...at
]), br = (e) => Array.isArray(e);
function fp(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Ze(n));
}
function hp(e) {
  return br(e) ? e[e.length - 1] || 0 : e;
}
function pp(e, t) {
  const n = yt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = hp(o[s]);
    fp(e, s, a);
  }
}
const de = (e) => !!(e && e.getVelocity);
function mp(e) {
  return !!(de(e) && e.add);
}
function vr(e, t) {
  const n = e.getValue("willChange");
  if (mp(n))
    return n.add(t);
  if (!n && Xe.WillChange) {
    const i = new Xe.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function xn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const gp = "framerAppearId", Nc = "data-" + xn(gp);
function Sc(e) {
  return e.props[Nc];
}
const yp = typeof window < "u";
function xp({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Ac(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? kc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), b = a[m];
    if (b === void 0 || h && xp(h, m))
      continue;
    const v = {
      delay: n,
      ...ps(o || {}, m)
    };
    d && (v.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(b) && b === w && !v.velocity) {
      q.update(() => g.set(b));
      continue;
    }
    let x = !1;
    if (yp && window.MotionHandoffAnimation) {
      const C = Sc(e);
      if (C) {
        const N = window.MotionHandoffAnimation(C, m, q);
        N !== null && (v.startTime = N, x = !0);
      }
    }
    vr(e, m);
    const T = c ?? e.shouldReduceMotion;
    g.start(ui(m, g, b, T && gs.has(m) ? { type: !1 } : v, e, x));
    const E = g.animation;
    E && f.push(E);
  }
  if (s) {
    const m = () => q.update(() => {
      s && pp(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function wr(e, t, n = {}) {
  const i = yt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Ac(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return bp(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function bp(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(wr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + wc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function vp(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => wr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = wr(e, t, n);
  else {
    const r = typeof t == "function" ? yt(e, t, n.custom) : t;
    i = Promise.all(Ac(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const wp = {
  test: (e) => e === "auto",
  parse: (e) => e
}, kp = (e) => (t) => t.test(e), Tp = [jt, B, _e, Ke, zf, jf, wp], ko = (e) => Tp.find(kp(e));
function Np(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Zr(e) : !0;
}
const Sp = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Ap(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Sp.has(o) && Kf(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = us(n, r));
}
class Cc extends ds {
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
      if (typeof f == "string" && (f = f.trim(), ns(f))) {
        const h = Tc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !gs.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = ko(r), a = ko(o), l = io(r), c = io(o);
    if (l !== c && mt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (po(s) && po(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else mt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Np(t[r])) && i.push(r);
    i.length && Ap(t, i, n);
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
const ys = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], xs = [];
function Cp(e) {
  Pe(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Pc(e), xs.unshift(e);
}
function Pc(e) {
  bt(xs, e);
}
function Pp(e) {
  return xs.find((t) => t.test(e));
}
function Mc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      q.update(() => d.set(c));
      continue;
    }
    d.start(ui(l, d, c, s && gs.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => q.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Ec(e, t, n, i, r) {
  return Mc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Mp(l) ?? e.read(t, o, l), Pe(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Ze(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Mp(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Vt(e) {
  return Qr(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function zt(e) {
  return Qr(e) && "ownerSVGElement" in e;
}
const Je = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function bs(e, t, n) {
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
class Ep {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = q.render) {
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
function vs(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Ep(t);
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
const Dp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, To = {};
function Rp(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (To[s] || (To[s] = (Dp[s] || s) + "(")) + Je(a, cr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Je(r, cr.pathRotation) + ")"), t || "none";
}
const Lp = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Mi = (e, t) => Je(e.get(t)?.get(), Ue[t]), ws = (e, t, n, i) => {
  let r, o;
  if (et.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => at.indexOf(a) - at.indexOf(l)));
    }
    t.get("transform") || (!Vt(e) && !t.get("transformBox") && ws(e, t, "transformBox", new Xt("fill-box")), t.set("transform", new Xt("none"), () => {
      e.style.transform = Rp(t);
    })), o = t.get("transform");
  } else Lp.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Xt(""), () => {
    const s = Mi(t, "originX") ?? "50%", a = Mi(t, "originY") ?? "50%", l = Mi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : fs(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Je(i.get(), Ue[n]);
  };
  return t.set(n, i, r, o);
}, Vp = (e) => Vt(e) || zt(e), Dc = (e, t) => {
  if (et.has(t))
    return fc(e, t);
  const n = getComputedStyle(e), i = fs(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Fp = /* @__PURE__ */ vs(ws, {
  test: Vp,
  read: Dc
}), Ip = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Op = at.length;
function Bp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Op; s++) {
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
      const d = Je(l, Ue[a]);
      if (!c) {
        r = !1;
        const f = Ip[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Je(o, Ue.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function ks(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (et.has(l)) {
      s = !0;
      continue;
    } else if (Kl(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Je(c, Ue[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Bp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const $p = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, jp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function zp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? $p : jp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Ts = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Rc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (ks(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Ts)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && zp(f, r, o, s, !1);
}
function _p(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const No = (e, t, n, i, r = n) => {
  const o = _p(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = xn(r));
  const s = Ue[n] || Ue[r], a = o ? () => {
    e[r] = Je(i.get(), Ue[n]);
  } : () => {
    const l = Je(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Up(e, t, n, i) {
  return q.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Xt("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Wp = (e, t, n, i) => n.startsWith("path") ? Up(e, t, n, i) : n.startsWith("attr") ? No(e, t, n, i, Lc(n)) : (n in e.style ? ws : No)(e, t, n, i), Hp = (e, t) => et.has(t) ? Ue[t]?.default || 0 : Ts.includes(t) ? Dc(e, t) : (t = Lc(t), e.getAttribute(xn(t)) ?? e.getAttribute(t) ?? void 0), Gp = /* @__PURE__ */ vs(Wp, {
  test: zt,
  read: Hp
});
function Lc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Vc({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Kp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function qp(e, t) {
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
function kr({ scale: e, scaleX: t, scaleY: n }) {
  return !Ei(e) || !Ei(t) || !Ei(n);
}
function dt(e) {
  return kr(e) || Fc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Fc(e) {
  return So(e.x) || So(e.y);
}
function So(e) {
  return e && e !== "0%";
}
function Xn(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Ao(e, t, n, i, r) {
  return r !== void 0 && (e = Xn(e, r, i)), Xn(e, n, i) + t;
}
function Tr(e, t = 0, n = 1, i, r) {
  e.min = Ao(e.min, t, n, i, r), e.max = Ao(e.max, t, n, i, r);
}
function Ic(e, { x: t, y: n }) {
  Tr(e.x, t.translate, t.scale, t.originPoint), Tr(e.y, n.translate, n.scale, n.originPoint);
}
const Co = 0.999999999999, Po = 1.0000000000001;
function Yp(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && ($e(e.x, -o.scroll.offset.x), $e(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, Ic(e, s)), i && dt(o.latestValues) && In(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Po && t.x > Co && (t.x = 1), t.y < Po && t.y > Co && (t.y = 1);
}
function $e(e, t) {
  e.min += t, e.max += t;
}
function Mo(e, t, n, i, r = 0.5) {
  const o = X(e.min, e.max, r);
  Tr(e, t, n, o, i);
}
function Eo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function In(e, t, n) {
  const i = n ?? e;
  Mo(e.x, Eo(t.x, i.x), t.scaleX, t.scale, t.originX), Mo(e.y, Eo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ns(e, t) {
  return Vc(qp(e.getBoundingClientRect(), t));
}
function Xp(e, t, n) {
  const i = Ns(e, n), { scroll: r } = t;
  return r && ($e(i.x, r.offset.x), $e(i.y, r.offset.y)), i;
}
const Qp = {}, Zp = (e) => zt(e) ? Gp : Fp;
class Jp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Cc;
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
    return Ns(this.current);
  }
  getProps() {
    return Qp;
  }
}
function em(e, t, n, i) {
  if (i)
    return Mc((o) => i.getValue(o, null), t, n, i);
  const r = Zp(e);
  return Ec(r, e, t, n, new Jp(r, e));
}
const tm = /* @__PURE__ */ vs((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Qr(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Ss } = /* @__PURE__ */ Hl(queueMicrotask, !1), Le = {
  x: !1,
  y: !1
};
function Oc() {
  return Le.x || Le.y;
}
function nm(e) {
  return e === "x" || e === "y" ? Le[e] ? null : (Le[e] = !0, () => {
    Le[e] = !1;
  }) : Le.x || Le.y ? null : (Le.x = Le.y = !0, () => {
    Le.x = Le.y = !1;
  });
}
function Bc(e, t) {
  const n = bs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function im(e) {
  return !(e.pointerType === "touch" || Oc());
}
function rm(e, t, n = {}) {
  const [i, r, o] = Bc(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (b) => {
      c && (c(b), c = void 0), d();
    }, h = (b) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(b));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (b) => {
      if (b.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(b);
      }
    }, g = (b) => {
      if (!im(b))
        return;
      l = !1;
      const v = t(s, b);
      typeof v == "function" && (c = v, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const $c = (e, t) => t ? e === t ? !0 : $c(e, t.parentElement) : !1, As = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, sm = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function om(e) {
  return sm.has(e.tagName) || e.isContentEditable === !0;
}
const am = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function lm(e) {
  return am.has(e.tagName) || e.isContentEditable === !0;
}
const On = /* @__PURE__ */ new WeakSet();
function Do(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Di(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const cm = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Do(() => {
    if (On.has(n))
      return;
    Di(n, "down");
    const r = Do(() => {
      Di(n, "up");
    }), o = () => Di(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Ro(e) {
  return As(e) && !Oc();
}
const Lo = /* @__PURE__ */ new WeakSet();
function um(e, t, n = {}) {
  const [i, r, o] = Bc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Ro(a) || Lo.has(a))
      return;
    On.add(l), n.stopPropagation && Lo.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), On.has(l) && On.delete(l), Ro(m) && typeof c == "function" && c(m, { success: g });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || $c(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Vt(a) && (a.addEventListener("focus", (c) => cm(c, r)), !om(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Bn = /* @__PURE__ */ new WeakMap();
let $n;
const jc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : zt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], dm = /* @__PURE__ */ jc("inline", "width", "offsetWidth"), fm = /* @__PURE__ */ jc("block", "height", "offsetHeight");
function hm({ target: e, borderBoxSize: t }) {
  Bn.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return dm(e, t);
      },
      get height() {
        return fm(e, t);
      }
    });
  });
}
function pm(e) {
  e.forEach(hm);
}
function mm() {
  typeof ResizeObserver > "u" || ($n = new ResizeObserver(pm));
}
function gm(e, t) {
  $n || mm();
  const n = bs(e);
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
function ym() {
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
function xm(e) {
  return jn.add(e), Mt || ym(), () => {
    jn.delete(e), !jn.size && typeof Mt == "function" && (window.removeEventListener("resize", Mt), Mt = void 0);
  };
}
function Vo(e, t) {
  return typeof e == "function" ? xm(e) : gm(e, t);
}
function bm(e) {
  return zt(e) && e.tagName === "svg";
}
function vm(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = sc(r, o, s);
  return t ? a(i) : a;
}
const Fo = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Et = () => ({
  x: Fo(),
  y: Fo()
}), Io = () => ({ min: 0, max: 0 }), le = () => ({
  x: Io(),
  y: Io()
}), zc = /* @__PURE__ */ new WeakMap();
function di(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function on(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Cs = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Qn = ["initial", ...Cs];
function fi(e) {
  if (di(e.animate))
    return !0;
  for (let t = 0; t < Qn.length; t++)
    if (on(e[Qn[t]]))
      return !0;
  return !1;
}
function _c(e) {
  return !!(fi(e) || e.variants);
}
function wm(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (de(r))
      e.addValue(i, r);
    else if (de(o))
      e.addValue(i, Ze(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Ze(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Zn = { current: null }, Ps = { current: !1 }, km = typeof window < "u";
function Uc() {
  if (Ps.current = !0, !!km)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Zn.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Zn.current = !1;
}
const Oo = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Jn = {};
function Wc(e) {
  Jn = e;
}
function Tm() {
  return Jn;
}
class Nm {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ds, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = pe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, q.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = fi(n), this.isVariantNode = _c(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && de(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, zc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ps.current || Uc(), this.shouldReduceMotion = Zn.current), process.env.NODE_ENV !== "production" && li(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Qe(this.notifyUpdate), Qe(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && xr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new bc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Te(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = et.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && q.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : le();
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
    for (let i = 0; i < Oo.length; i++) {
      const r = Oo[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = wm(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Ze(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Xr(i) || Zr(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ce.test(i) && Ce.test(n) && (i = us(t, n))
    ), this.setBaseTarget(t, de(i) ? i.get() : i)), de(i) ? i.get() : i;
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
      const o = ms(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !de(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Gn()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Ss.render(this.render);
  }
}
class Hc extends Nm {
  constructor() {
    super(...arguments), this.KeyframeResolver = Cc;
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
    de(t) && (this.childSubscription = t.on("change", (n) => {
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
function Gc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Bo(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Ut = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (B.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Bo(e, t.target.x), i = Bo(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Sm = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ce.parse(e);
    if (r.length > 5)
      return i;
    const o = Ce.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = X(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Nr = {
  borderRadius: {
    ...Ut,
    applyTo: [...ys]
  },
  borderTopLeftRadius: Ut,
  borderTopRightRadius: Ut,
  borderBottomLeftRadius: Ut,
  borderBottomRightRadius: Ut,
  boxShadow: Sm
};
function Kc(e, { layout: t, layoutId: n }) {
  return et.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Nr[e] || e === "opacity");
}
function Ms(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (de(i[s]) || r && de(r[s]) || Kc(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Am(e) {
  return window.getComputedStyle(e);
}
class Cm extends Hc {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Gc;
  }
  mount(t) {
    Pe(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (et.has(n))
      return this.projection?.isProjecting ? fr(n) : fc(t, n);
    {
      const i = Am(t), r = (Kl(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ns(t, n);
  }
  build(t, n, i) {
    ks(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ms(t, n, i);
  }
}
const qc = /* @__PURE__ */ new Set([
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
]), Yc = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Pm(e, t, n, i) {
  Gc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(qc.has(r) ? r : xn(r), t.attrs[r]);
}
function Xc(e, t, n) {
  const i = Ms(e, t, n);
  for (const r in e)
    if (de(e[r]) || de(t[r])) {
      const o = at.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Mm extends Hc {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = le;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (et.has(n)) {
      const i = dc(n);
      return i && i.default || 0;
    }
    if (Ts.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = qc.has(n) ? n : xn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Xc(t, n, i);
  }
  build(t, n, i) {
    Rc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Pm(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Yc(t.tagName), super.mount(t);
  }
}
const Em = Qn.length;
function Qc(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Qc(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Em; n++) {
    const i = Qn[n], r = e.props[i];
    (on(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Zc(e, t) {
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
const Dm = [...Cs].reverse(), Rm = Cs.length;
function Lm(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => vp(e, n, i)));
}
function Vm(e) {
  let t = Lm(e), n = $o(), i = !0, r = !1;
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
    const { props: d } = e, f = Qc(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let v = 0; v < Rm; v++) {
      const w = Dm[v], x = n[w], T = d[w] !== void 0 ? d[w] : f[w], E = on(T), C = w === c ? x.isActive : null;
      C === !1 && (g = v);
      let N = T === f[w] && T !== d[w] && E;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), x.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !x.isActive && C === null || // If we didn't and don't have any defined prop for this animation type
      !T && !x.prevProp || // Or if the prop doesn't define an animation
      di(T) || typeof T == "boolean")
        continue;
      if (w === "exit" && x.isActive && C !== !0) {
        x.prevResolvedValues && (m = {
          ...m,
          ...x.prevResolvedValues
        });
        continue;
      }
      const P = Fm(x.prevProp, T);
      let D = P || // If we're making this variant active, we want to always make it active
      w === c && x.isActive && !N && E || // If we removed a higher-priority variant (i is in reverse order)
      v > g && E, k = !1;
      const _ = Array.isArray(T) ? T : [T];
      let Y = _.reduce(o(w), {});
      C === !1 && (Y = {});
      const { prevResolvedValues: K = {} } = x, he = {
        ...K,
        ...Y
      }, oe = (W) => {
        D = !0, p.has(W) && (k = !0, p.delete(W)), x.needsAnimating[W] = !0;
        const S = e.getValue(W);
        S && (S.liveStyle = !1);
      };
      for (const W in he) {
        const S = Y[W], O = K[W];
        if (m.hasOwnProperty(W))
          continue;
        let F = !1;
        br(S) && br(O) ? F = !Zc(S, O) || P : F = S !== O, F ? S != null ? oe(W) : p.add(W) : S !== void 0 && p.has(W) ? oe(W) : x.protectedKeys[W] = !0;
      }
      x.prevProp = T, x.prevResolvedValues = Y, x.isActive && (m = { ...m, ...Y }), (i || r) && e.blockInitialAnimation && (D = !1);
      const ge = N && P;
      D && (!ge || k) && h.push(..._.map((W) => {
        const S = { type: w };
        if (typeof W == "string" && (i || r) && !ge && e.manuallyAnimateOnMount && e.parent) {
          const { parent: O } = e, F = yt(O, W);
          if (O.enteringChildren && F) {
            const { delayChildren: R } = F.transition || {};
            S.delay = wc(O.enteringChildren, e, R);
          }
        }
        return {
          animation: W,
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
        const x = e.getBaseTarget(w), T = e.getValue(w);
        T && (T.liveStyle = !0), v[w] = x ?? null;
      }), h.push({ animation: v });
    }
    let b = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (b = !1), i = !1, r = !1, b ? t(h) : Promise.resolve();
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
      n = $o(), r = !0;
    }
  };
}
function Fm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Zc(t, e) : !1;
}
function ct(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function $o() {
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
function Re(e, t) {
  Sr(e.x, t.x), Sr(e.y, t.y);
}
function jo(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Jc = 1e-4, Im = 1 - Jc, Om = 1 + Jc, eu = 0.01, Bm = 0 - eu, $m = 0 + eu;
function be(e) {
  return e.max - e.min;
}
function jm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function zo(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = X(t.min, t.max, e.origin), e.scale = be(n) / be(t), e.translate = X(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Im && e.scale <= Om || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Bm && e.translate <= $m || isNaN(e.translate)) && (e.translate = 0);
}
function Qt(e, t, n, i) {
  zo(e.x, t.x, n.x, i ? i.originX : void 0), zo(e.y, t.y, n.y, i ? i.originY : void 0);
}
function _o(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + be(t);
}
function zm(e, t, n, i) {
  _o(e.x, t.x, n.x, i?.x), _o(e.y, t.y, n.y, i?.y);
}
function Uo(e, t, n, i = 0) {
  const r = i ? X(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + be(t);
}
function ei(e, t, n, i) {
  Uo(e.x, t.x, n.x, i?.x), Uo(e.y, t.y, n.y, i?.y);
}
function Wo(e, t, n, i, r) {
  return e -= t, e = Xn(e, 1 / n, i), r !== void 0 && (e = Xn(e, 1 / r, i)), e;
}
function _m(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (_e.test(t) && (t = parseFloat(t), t = X(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = X(o.min, o.max, i);
  e === o && (a -= t), e.min = Wo(e.min, t, n, a, r), e.max = Wo(e.max, t, n, a, r);
}
function Ho(e, t, [n, i, r], o, s) {
  _m(e, t[n], t[i], t[r], t.scale, o, s);
}
const Um = ["x", "scaleX", "originX"], Wm = ["y", "scaleY", "originY"];
function Go(e, t, n, i) {
  Ho(e.x, t, Um, n ? n.x : void 0, i ? i.x : void 0), Ho(e.y, t, Wm, n ? n.y : void 0, i ? i.y : void 0);
}
function Ko(e) {
  return e.translate === 0 && e.scale === 1;
}
function tu(e) {
  return Ko(e.x) && Ko(e.y);
}
function qo(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Hm(e, t) {
  return qo(e.x, t.x) && qo(e.y, t.y);
}
function Yo(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function nu(e, t) {
  return Yo(e.x, t.x) && Yo(e.y, t.y);
}
function Xo(e) {
  return be(e.x) / be(e.y);
}
function Qo(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Be(e) {
  return [e("x"), e("y")];
}
function Gm(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Km = ys.length, Zo = (e) => typeof e == "string" ? parseFloat(e) : e, Jo = (e) => typeof e == "number" || B.test(e);
function qm(e, t, n, i, r, o) {
  r ? (e.opacity = X(0, n.opacity ?? 1, Ym(i)), e.opacityExit = X(t.opacity ?? 1, 0, Xm(i))) : o && (e.opacity = X(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Km; s++) {
    const a = ys[s];
    let l = ea(t, a), c = ea(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Jo(l) === Jo(c) ? (e[a] = Math.max(X(Zo(l), Zo(c), i), 0), (_e.test(c) || _e.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = X(t.rotate || 0, n.rotate || 0, i));
}
function ea(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ym = /* @__PURE__ */ iu(0, 0.5, $l), Xm = /* @__PURE__ */ iu(0.5, 0.95, Ve);
function iu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ It(e, t, i));
}
function ru(e, t, n) {
  const i = de(e) ? e : Ze(e);
  return i.start(ui("", i, t, n)), i.animation;
}
function an(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Qm = (e, t) => e.depth - t.depth;
class Zm {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Yr(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    bt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Qm), this.isDirty = !1, this.children.forEach(t);
  }
}
function Jm(e, t) {
  const n = pe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Qe(i), e(o - t));
  };
  return q.setup(i, !0), () => Qe(i);
}
function zn(e) {
  return de(e) ? e.get() : e;
}
class eg {
  constructor() {
    this.members = [];
  }
  add(t) {
    Yr(this.members, t);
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
}, Ri = ["", "X", "Y", "Z"], tg = 1e3;
let ng = 0;
function Li(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function su(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Sc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", q, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && su(i);
}
function ou({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = ng++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(sg), this.nodes.forEach(dg), this.nodes.forEach(fg), this.nodes.forEach(og);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Zm());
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
      this.isSVG = zt(s) && !bm(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        q.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Jm(h, 250), _n.hasAnimatedSinceResize && (_n.hasAnimatedSinceResize = !1, this.nodes.forEach(ia)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || yg, { onLayoutAnimationStart: g, onLayoutAnimationComplete: b } = c.getProps(), v = !this.targetLayout || !nu(this.targetLayout, p), w = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || w || f && (v || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const x = {
            ...ps(m, "layout"),
            onPlay: g,
            onComplete: b
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (x.delay = 0, x.type = !1), this.startAnimation(x), this.setAnimationOrigin(d, w, x.path);
        } else
          f || ia(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Qe(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(hg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && su(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(lg), this.nodes.forEach(ta);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(na);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(cg), this.nodes.forEach(ug), this.nodes.forEach(ig), this.nodes.forEach(rg)) : this.nodes.forEach(na), this.clearAllSnapshots();
      const a = pe.now();
      ce.delta = Fe(0, 1e3 / 60, a - ce.timestamp), ce.timestamp = a, ce.isProcessing = !0, Ti.update.process(ce), Ti.preRender.process(ce), Ti.render.process(ce), ce.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Ss.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(ag), this.sharedNodes.forEach(pg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, q.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      q.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !be(this.snapshot.measuredBox.x) && !be(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = le()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !tu(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || dt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), xg(l), {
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
        return le();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(bg))) {
        const { scroll: c } = this.root;
        c && ($e(a.x, c.offset.x), $e(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = le();
      if (Re(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Re(a, s), $e(a.x, d.offset.x), $e(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || le();
      Re(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && ($e(c.x, -f.scroll.offset.x), $e(c.y, -f.scroll.offset.y)), dt(f.latestValues) && In(c, f.latestValues, f.layout?.layoutBox);
      }
      return dt(this.latestValues) && In(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = le();
      Re(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!dt(c.latestValues))
          continue;
        let d;
        c.instance && (kr(c.latestValues) && c.updateSnapshot(), d = le(), Re(d, c.measurePageBox())), Go(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return dt(this.latestValues) && Go(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ce.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = ce.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = le(), this.targetWithTransforms = le()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), zm(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Re(this.target, this.layout.layoutBox), Ic(this.target, this.targetDelta)) : Re(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || kr(this.parent.latestValues) || Fc(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = le(), this.relativeTargetOrigin = le(), ei(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Re(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ce.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      Re(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Yp(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = le());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (jo(this.prevProjectionDelta.x, this.projectionDelta.x), jo(this.prevProjectionDelta.y, this.projectionDelta.y)), Qt(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !Qo(this.projectionDelta.x, this.prevProjectionDelta.x) || !Qo(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      const p = le(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, b = m !== g, v = this.getStack(), w = !v || v.members.length <= 1, x = !!(b && !w && this.options.crossfade === !0 && !this.path.some(gg));
      this.animationProgress = 0;
      let T;
      const E = l?.interpolateProjection(s);
      this.mixTargetDelta = (C) => {
        const N = C / 1e3, P = E?.(N);
        P ? (h.x.translate = P.x, h.x.scale = X(s.x.scale, 1, N), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = P.y, h.y.scale = X(s.y.scale, 1, N), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (ra(h.x, s.x, N), ra(h.y, s.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ei(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), mg(this.relativeTarget, this.relativeTargetOrigin, p, N), T && Hm(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = le()), Re(T, this.relativeTarget)), b && (this.animationValues = f, qm(f, d, this.latestValues, N, x, w)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Qe(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = q.update(() => {
        _n.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Ze(0)), this.motionValue.jump(0, !1), this.currentAnimation = ru(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), wh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(tg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && au(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || le();
          const f = be(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = be(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Re(a, d), In(a, c), Qt(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new eg()), this.sharedNodes.get(s).add(a);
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
      let f = Gm(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Nr) {
        if (d[m] === void 0)
          continue;
        const { correct: g, applyTo: b, isCSSVariable: v } = Nr[m], w = f === "none" ? d[m] : g(d[m], c);
        if (b) {
          const x = b.length;
          for (let T = 0; T < x; T++)
            s[b[T]] = w;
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
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(ta), this.root.sharedNodes.clear();
    }
  };
}
function ig(e) {
  e.updateLayout();
}
function rg(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Be((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = be(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Sr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else au(r, t.layoutBox, n) && Be((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = be(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Et();
    Qt(s, n, t.layoutBox);
    const a = Et();
    o ? Qt(a, e.applyTransform(i, !0), t.measuredBox) : Qt(a, n, t.layoutBox);
    const l = !tu(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = le();
          ei(m, t.layoutBox, f.layoutBox, p);
          const g = le();
          ei(g, n, h.layoutBox, p), nu(m, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function sg(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function og(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function ag(e) {
  e.clearSnapshot();
}
function ta(e) {
  e.clearMeasurements();
}
function lg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function na(e) {
  e.isLayoutDirty = !1;
}
function cg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function ug(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function ia(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function dg(e) {
  e.resolveTargetDelta();
}
function fg(e) {
  e.calcProjection();
}
function hg(e) {
  e.resetSkewAndRotation();
}
function pg(e) {
  e.removeLeadSnapshot();
}
function ra(e, t, n) {
  e.translate = X(t.translate, 0, n), e.scale = X(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function sa(e, t, n, i) {
  e.min = X(t.min, n.min, i), e.max = X(t.max, n.max, i);
}
function mg(e, t, n, i) {
  sa(e.x, t.x, n.x, i), sa(e.y, t.y, n.y, i);
}
function gg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const yg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, oa = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), aa = oa("applewebkit/") && !oa("chrome/") ? Math.round : Ve;
function la(e) {
  e.min = aa(e.min), e.max = aa(e.max);
}
function xg(e) {
  la(e.x), la(e.y);
}
function au(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !jm(Xo(t), Xo(n), 0.2);
}
function bg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const vg = ou({
  attachResizeListener: (e, t) => an(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Vi = {
  current: void 0
}, lu = ou({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Vi.current) {
      const e = new vg({});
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
function ca(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function wg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = ca(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : ca(e[r], null);
        }
      };
  };
}
function kg(...e) {
  return ai.useCallback(wg(...e), e);
}
class Tg extends ai.Component {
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
function Ng({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Me(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = fe(hi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = kg(a, d);
  return Or(() => {
    const { width: h, height: p, top: m, left: g, right: b, bottom: v, direction: w } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const x = w === "rtl", T = n === "left" ? x ? `right: ${b}` : `left: ${g}` : x ? `left: ${g}` : `right: ${b}`, E = i === "bottom" ? `bottom: ${v}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const C = document.createElement("style");
    c && (C.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(C), C.sheet && C.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${T}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(C) && N.removeChild(C);
    };
  }, [t]), u(Tg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : ai.cloneElement(e, { ref: f }) });
}
const Sg = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = hn(Ag), f = Me(), h = V(n), p = V(i);
  tn(() => {
    h.current = n, p.current = i;
  });
  let m = !0, g = ae(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (b) => {
      d.set(b, !0);
      for (const v of d.values())
        if (!v)
          return;
      i && i();
    },
    register: (b) => (d.set(b, !1), () => {
      d.delete(b), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (g = { ...g }), ae(() => {
    d.forEach((b, v) => d.set(v, !1));
  }, [n]), ai.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Ng, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(pn.Provider, { value: g, children: e });
};
function Ag() {
  return /* @__PURE__ */ new Map();
}
function cu(e = !0) {
  const t = fe(pn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Me();
  j(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = J(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Cg() {
  return Pg(fe(pn));
}
function Pg(e) {
  return e === null ? !0 : e.isPresent;
}
const Sn = (e) => e.key || "";
function ua(e) {
  const t = [];
  return Ld.forEach(e, (n) => {
    Vd(n) && t.push(n);
  }), t;
}
const me = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = cu(s), h = ae(() => ua(e), [e]), p = s && !d ? [] : h.map(Sn), m = V(!0), g = V(h), b = hn(() => /* @__PURE__ */ new Map()), v = V(/* @__PURE__ */ new Set()), [w, x] = I(h), [T, E] = I(h);
  tn(() => {
    s && !d && !T.length && f?.();
  }, [d, s, T.length, f]), tn(() => {
    m.current = !1, g.current = h;
    for (let P = 0; P < T.length; P++) {
      const D = Sn(T[P]);
      p.includes(D) ? (b.delete(D), v.current.delete(D)) : b.get(D) !== !0 && b.set(D, !1);
    }
  }, [T, p.length, p.join("-")]);
  const C = [];
  if (h !== w) {
    let P = [...h], D = 0;
    for (const k of T) {
      const _ = p.indexOf(Sn(k));
      _ === -1 ? (P.splice(D++, 0, k), C.push(k)) : D = _ + C.length + 1;
    }
    return o === "wait" && C.length && (P = C), E(ua(P)), x(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = fe(qr);
  return u(G, { children: T.map((P) => {
    const D = Sn(P), k = s && !d ? !1 : h === T || p.includes(D), _ = () => {
      if (v.current.has(D))
        return;
      if (b.has(D))
        v.current.add(D), b.set(D, !0);
      else
        return;
      let Y = !0;
      b.forEach((K) => {
        K || (Y = !1);
      }), Y && (N?.(), E(g.current), s && f?.(), i && i());
    };
    return u(Sg, { isPresent: k, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: k ? void 0 : _, anchorX: a, anchorY: l, children: P }, D);
  }) });
}, uu = Bt({ strict: !1 }), da = {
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
let fa = !1;
function Mg() {
  if (fa)
    return;
  const e = {};
  for (const t in da)
    e[t] = {
      isEnabled: (n) => da[t].some((i) => !!n[i])
    };
  Wc(e), fa = !0;
}
function du() {
  return Mg(), Tm();
}
function Eg(e) {
  const t = du();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Wc(t);
}
const pi = /* @__PURE__ */ Bt({});
function Dg(e, t) {
  if (fi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || on(n) ? n : void 0,
      animate: on(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Rg(e) {
  const { initial: t, animate: n } = Dg(e, fe(pi));
  return ae(() => ({ initial: t, animate: n }), [ha(t), ha(n)]);
}
function ha(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Es = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function fu(e, t, n) {
  for (const i in t)
    !de(t[i]) && !Kc(i, n) && (e[i] = t[i]);
}
function Lg({ transformTemplate: e }, t) {
  return ae(() => {
    const n = Es();
    return ks(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Vg(e, t) {
  const n = e.style || {}, i = {};
  return fu(i, n, e), Object.assign(i, Lg(e, t)), i;
}
function Fg(e, t) {
  const n = {}, i = Vg(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const hu = () => ({
  ...Es(),
  attrs: {}
});
function Ig(e, t, n, i) {
  const r = ae(() => {
    const o = hu();
    return Rc(o, t, Yc(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    fu(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Og = /* @__PURE__ */ new Set([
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
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Og.has(e);
}
function Bg(e, t) {
  return e.startsWith("on") ? !ti(e) : t?.(e) ?? !ti(e);
}
function $g(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || de(e[o]) || (Bg(o, i) || n === !0 && ti(o) || !t && !ti(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const jg = [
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
function Ds(e) {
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
      !!(jg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function zg(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Ds(e) ? Ig : Fg)(t, i, r, e), d = $g(t, typeof e == "string", o, a), f = e !== Br ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = ae(() => de(h) ? h.get() : h, [h]);
  return Fd(e, {
    ...f,
    children: p
  });
}
function _g({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Ug(n, i, r, e),
    renderState: t()
  };
}
function Ug(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = zn(o[h]);
  let { initial: s, animate: a } = e;
  const l = fi(e), c = _c(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !di(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = ms(e, h[p]);
      if (m) {
        const { transitionEnd: g, transition: b, ...v } = m;
        for (const w in v) {
          let x = v[w];
          if (Array.isArray(x)) {
            const T = d ? x.length - 1 : 0;
            x = x[T];
          }
          x !== null && (r[w] = x);
        }
        for (const w in g)
          r[w] = g[w];
      }
    }
  }
  return r;
}
const pu = (e) => (t, n) => {
  const i = fe(pi), r = fe(pn), o = () => _g(e, t, i, r);
  return n ? o() : hn(o);
}, Wg = /* @__PURE__ */ pu({
  scrapeMotionValuesFromProps: Ms,
  createRenderState: Es
}), Hg = /* @__PURE__ */ pu({
  scrapeMotionValuesFromProps: Xc,
  createRenderState: hu
}), Gg = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Kg(e, t, n) {
  const i = V(n);
  Or(() => {
    i.current = n;
  });
  const r = V(null);
  return J((o) => {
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
const mu = Bt({});
function Nt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function qg(e, t, n, i, r, o) {
  const { visualElement: s } = fe(pi), a = fe(uu), l = fe(pn), c = fe(hi), d = c.reducedMotion, f = c.skipAnimations, h = V(null), p = V(!1);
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
  const m = h.current, g = fe(mu);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Yg(h.current, n, r, g);
  const b = V(!1);
  Or(() => {
    m && b.current && m.update(n, l);
  });
  const v = n[Nc], w = V(!!v && typeof window < "u" && !window.MotionHandoffIsComplete?.(v) && window.MotionHasOptimisedAnimation?.(v));
  return tn(() => {
    p.current = !0, m && (b.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), w.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!w.current && m.animationState && m.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(v);
    }), w.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Yg(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : gu(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Nt(a),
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
function gu(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : gu(e.parent);
}
function Fi(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Eg(i);
  const o = n ? n === "svg" : Ds(e), s = o ? Hg : Wg;
  function a(c, d) {
    let f;
    const h = {
      ...fe(hi),
      ...c,
      layoutId: Xg(c)
    }, { isStatic: p, isValidProp: m } = h, g = Rg(c), b = s(c, p);
    if (!p && typeof window < "u") {
      Qg(h, i);
      const v = Zg(h);
      f = v.MeasureLayout, g.visualElement = qg(e, b, h, r, v.ProjectionNode, o);
    }
    return y(pi.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, zg(e, c, Kg(b, g.visualElement, d), b, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = $r(a);
  return l[Gg] = e, l;
}
function Xg({ layoutId: e }) {
  const t = fe(qr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Qg(e, t) {
  const n = fe(uu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? wt(!1, i, "lazy-strict-mode") : Pe(!1, i, "lazy-strict-mode");
  }
}
function Zg(e) {
  const t = du(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Jg(e, t) {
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
const e0 = (e, t) => t.isSVG ?? Ds(e) ? new Mm(t) : new Cm(t, {
  allowProjection: e !== Br
});
class t0 extends lt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Vm(t));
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
let n0 = 0;
class i0 extends lt {
  constructor() {
    super(...arguments), this.id = n0++, this.isExitComplete = !1;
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
const r0 = {
  animation: {
    Feature: t0
  },
  exit: {
    Feature: i0
  }
};
function bn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const s0 = (e) => (t) => As(t) && e(t, bn(t));
function Zt(e, t, n, i) {
  return an(e, t, s0(n), i);
}
const yu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, pa = (e, t) => Math.abs(e - t);
function o0(e, t) {
  const n = pa(e.x, t.x), i = pa(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const ma = /* @__PURE__ */ new Set(["auto", "scroll"]);
class xu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = An(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Ii(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, b = o0(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !b)
        return;
      const { point: v } = m, { timestamp: w } = ce;
      this.history.push({ ...v, timestamp: w });
      const { onStart: x, onMove: T } = this.handlers;
      g || (x && x(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = An(g, this.transformPagePoint), q.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: b, onSessionEnd: v, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const x = Ii(m.type === "pointercancel" ? this.lastMoveEventInfo : An(g, this.transformPagePoint), this.history);
      this.startEvent && b && b(m, x), v && v(m, x);
    }, !As(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = bn(t), c = An(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = ce;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Ii(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = mn(Zt(this.contextWindow, "pointermove", this.handlePointerMove, p), Zt(this.contextWindow, "pointerup", this.handlePointerUp, p), Zt(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (ma.has(i.overflowX) || ma.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), q.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Qe(this.updatePoint);
  }
}
function An(e, t) {
  return t ? { point: t(e.point) } : e;
}
function ga(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Ii({ point: e }, t) {
  return {
    point: e,
    delta: ga(e, bu(t)),
    offset: ga(e, a0(t)),
    velocity: l0(t, 0.1)
  };
}
function a0(e) {
  return e[0];
}
function bu(e) {
  return e[e.length - 1];
}
function l0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = bu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Te(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Te(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ae(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function c0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? X(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? X(n, e, i.max) : Math.min(e, n)), e;
}
function ya(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function u0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: ya(e.x, n, r),
    y: ya(e.y, t, i)
  };
}
function xa(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function d0(e, t) {
  return {
    x: xa(e.x, t.x),
    y: xa(e.y, t.y)
  };
}
function f0(e, t) {
  let n = 0.5;
  const i = be(e), r = be(t);
  return r > i ? n = /* @__PURE__ */ It(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ It(e.min, e.max - r, t.min)), Fe(0, 1, n);
}
function h0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ar = 0.35;
function p0(e = Ar) {
  return e === !1 ? e = 0 : e === !0 && (e = Ar), {
    x: ba(e, "left", "right"),
    y: ba(e, "top", "bottom")
  };
}
function ba(e, t, n) {
  return {
    min: va(e, t),
    max: va(e, n)
  };
}
function va(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const m0 = /* @__PURE__ */ new WeakMap();
class g0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = le(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(bn(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = nm(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Be((v) => {
        let w = this.getAxisMotionValue(v).get() || 0;
        if (_e.test(w)) {
          const { projection: x } = this.visualElement;
          if (x && x.layout) {
            const T = x.layout.layoutBox[v];
            T && (w = be(T) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[v] = w;
      }), g && q.update(() => g(f, h), !1, !0), vr(this.visualElement, "transform");
      const { animationState: b } = this.visualElement;
      b && b.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: b } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: v } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = x0(v), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), b && q.update(() => b(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new xu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: yu(this.visualElement),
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
    a && q.postRender(() => a(i, r));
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
    this.constraints && this.constraints[t] && (s = c0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Nt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = u0(i.layoutBox, t) : this.constraints = !1, this.elastic = p0(n), r !== this.constraints && !Nt(t) && i && this.constraints && !this.hasMutatedConstraints && Be((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = h0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Nt(t))
      return !1;
    const i = t.current;
    Pe(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Xp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = d0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Kp(s));
      this.hasMutatedConstraints = !!a, a && (s = Vc(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Be((d) => {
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
    return vr(this.visualElement, t), i.start(ui(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Be((t) => this.getAxisMotionValue(t).stop());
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
    Be((n) => {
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
    if (!Nt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Be((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = f0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Be((s) => {
      if (!Cn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(X(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    m0.set(this.visualElement, this);
    const t = this.visualElement.current, n = Zt(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && lm(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Nt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = y0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), q.read(r);
    const a = an(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Be((f) => {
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
function wa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function y0(e, t, n) {
  const i = Vo(e, wa(n)), r = Vo(t, wa(n));
  return () => {
    i(), r();
  };
}
function Cn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function x0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class b0 extends lt {
  constructor(t) {
    super(t), this.removeGroupControls = Ve, this.removeListeners = Ve, this.controls = new g0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Ve;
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
  e && q.update(() => e(t, n), !1, !0);
};
class v0 extends lt {
  constructor() {
    super(...arguments), this.removePointerDownListener = Ve;
  }
  onPointerDown(t) {
    this.session = new xu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: yu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Oi(t),
      onStart: Oi(n),
      onMove: Oi(i),
      onEnd: (o, s) => {
        delete this.session, r && q.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Zt(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Bi = !1;
class w0 extends Id {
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
    }), Bi = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || q.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Ss.postRender(() => {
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
function vu(e) {
  const [t, n] = cu(), i = fe(qr);
  return u(w0, { ...e, layoutGroup: i, switchLayoutGroup: fe(mu), isPresent: t, safeToRemove: n });
}
const k0 = {
  pan: {
    Feature: v0
  },
  drag: {
    Feature: b0,
    ProjectionNode: lu,
    MeasureLayout: vu
  }
};
function ka(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && q.postRender(() => o(t, bn(t)));
}
class T0 extends lt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = rm(t, (n, i) => (ka(this.node, i, "Start"), (r) => ka(this.node, r, "End"))));
  }
  unmount() {
  }
}
class N0 extends lt {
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
    this.unmount = mn(an(this.node.current, "focus", () => this.onFocus()), an(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ta(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && q.postRender(() => o(t, bn(t)));
}
class S0 extends lt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = um(t, (r, o) => (Ta(this.node, o, "Start"), (s, { success: a }) => Ta(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Cr = /* @__PURE__ */ new WeakMap(), $i = /* @__PURE__ */ new WeakMap(), A0 = (e) => {
  const t = Cr.get(e.target);
  t && t(e);
}, C0 = (e) => {
  e.forEach(A0);
};
function P0({ root: e, ...t }) {
  const n = e || document;
  $i.has(n) || $i.set(n, {});
  const i = $i.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(C0, { root: e, ...t })), i[r];
}
function M0(e, t, n) {
  const i = P0(t);
  return Cr.set(e, n), i.observe(e), () => {
    Cr.delete(e), i.unobserve(e);
  };
}
const E0 = {
  some: 0,
  all: 1
};
class D0 extends lt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : E0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = M0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(R0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function R0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const L0 = {
  inView: {
    Feature: D0
  },
  tap: {
    Feature: S0
  },
  focus: {
    Feature: N0
  },
  hover: {
    Feature: T0
  }
}, V0 = {
  layout: {
    ProjectionNode: lu,
    MeasureLayout: vu
  }
}, F0 = {
  ...r0,
  ...L0,
  ...k0,
  ...V0
}, I0 = /* @__PURE__ */ Jg(F0, e0);
function wu(e) {
  const t = hn(() => Ze(e)), { isStatic: n } = fe(hi);
  if (n) {
    const [, i] = I(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function ku(e, t) {
  const n = wu(t()), i = () => n.set(t());
  return i(), tn(() => {
    const r = () => q.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Qe(i);
    };
  }), n;
}
function O0(e) {
  Yt.current = [], e();
  const t = ku(Yt.current, e);
  return Yt.current = void 0, t;
}
function B0(e, t, n, i) {
  if (typeof e == "function")
    return O0(e);
  const o = typeof t == "function" ? t : vm(t, n, i), s = Array.isArray(e) ? Na(e, o) : Na([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Na(e, t) {
  const n = hn(() => []);
  return ku(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function se() {
  !Ps.current && Uc();
  const [e] = I(Zn.current);
  return process.env.NODE_ENV !== "production" && li(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Rs(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Tu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Rs(t) ? bs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function $0(e, t, n) {
  return e * (t + 1) + n * t;
}
function Sa(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function j0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (bt(e, r), i--);
  }
}
function z0(e, t, n, i, r, o) {
  j0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: X(r, o, i[s]),
      easing: /* @__PURE__ */ Ul(n, s)
    });
}
function _0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function U0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const W0 = "easeInOut", ji = 20;
function H0(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Sa(f, m.at, d, c));
      continue;
    }
    let [g, b, v = {}] = m;
    v.at !== void 0 && (f = Sa(f, v.at, d, c));
    let w = 0;
    const x = (T, E, C, N = 0, P = 0) => {
      const D = G0(T), { delay: k = 0, times: _ = ac(D), type: Y = t.type || "keyframes", repeat: K, repeatType: he, repeatDelay: oe = 0, ...ge } = E;
      let { ease: ie = t.ease || "easeOut", duration: W } = E;
      const S = typeof k == "function" ? k(N, P) : k, O = D.length, F = hs(Y) ? Y : r?.[Y || "keyframes"];
      if (O <= 2 && F) {
        let M = 100;
        if (O === 2 && Y0(D)) {
          const Ee = D[1] - D[0];
          M = Math.abs(Ee);
        }
        const ye = {
          ...t,
          ...ge
        };
        W !== void 0 && (ye.duration = /* @__PURE__ */ Te(W));
        const Q = nc(ye, M, F);
        ie = Q.ease, W = Q.duration;
      }
      W ?? (W = o);
      const R = f + S;
      _.length === 1 && _[0] === 0 && (_[1] = 1);
      const A = _.length - D.length;
      if (A > 0 && oc(_, A), D.length === 1 && D.unshift(null), K && wt(K < ji, `Sequence segments can't repeat ${K} times — ignoring repeat option. Use a value below ${ji} or apply repeat at the sequence level instead.`), K && K < ji) {
        const M = W > 0 ? oe / W : 0;
        W = $0(W, K, oe);
        const ye = [...D], Q = [..._];
        ie = Array.isArray(ie) ? [...ie] : [ie];
        const Ee = [...ie], nt = he === "reverse" || he === "mirror";
        let it = ye, Ie = Ee;
        nt && (it = [...ye].reverse(), he === "reverse" && (Ie = [...Ee].reverse().map((ne) => typeof ne == "function" ? /* @__PURE__ */ Jr(ne) : ne)));
        for (let ne = 0; ne < K; ne++) {
          const Z = nt && ne % 2 === 0, De = Z ? it : ye, Ge = Z ? Ie : Ee, ve = (ne + 1) * (1 + M);
          M > 0 && (D.push(D[D.length - 1]), _.push(ve), ie.push("linear")), D.push(...De);
          for (let Oe = 0; Oe < De.length; Oe++)
            _.push(Q[Oe] + ve), ie.push(Oe === 0 ? "linear" : /* @__PURE__ */ Ul(Ge, Oe - 1));
        }
        _0(_, K, M);
      }
      const $ = R + W;
      z0(C, D, ie, _, R, $), w = Math.max(S + W, w), h = Math.max($, h);
    };
    if (de(g)) {
      const T = Aa(g, a);
      x(b, v, Ca("default", T));
    } else {
      const T = Tu(g, b, i, l), E = T.length;
      for (let C = 0; C < E; C++) {
        b = b, v = v;
        const N = T[C], P = Aa(N, a);
        for (const D in b)
          x(b[D], K0(v, D), Ca(D, P), C, E);
      }
    }
    d = f, f += w;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const b = p[g];
      b.sort(U0);
      const v = [], w = [], x = [];
      for (let N = 0; N < b.length; N++) {
        const { at: P, value: D, easing: k } = b[N];
        v.push(D), w.push(/* @__PURE__ */ It(0, h, P)), x.push(k || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), v.unshift(v[0]), x.unshift(W0)), w[w.length - 1] !== 1 && (w.push(1), v.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const T = s.get(m);
      T.keyframes[g] = v;
      const { type: E, ...C } = t;
      T.transition[g] = {
        ...C,
        duration: h,
        ease: x,
        times: w,
        ...n
      };
    }
  }), s;
}
function Aa(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Ca(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function G0(e) {
  return Array.isArray(e) ? e : [e];
}
function K0(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const q0 = (e) => typeof e == "number", Y0 = (e) => e.every(q0);
function X0(e, t) {
  return de(e) || typeof e == "number" || typeof e == "string" && !Rs(t);
}
function Nu(e, t, n, i) {
  const r = [];
  if (X0(e, t))
    r.push(ru(e, Rs(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Tu(e, t, i), s = o.length;
    Pe(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...em(l, t, c, zc.get(l))) : r.push(...Ec(Pp(l) ?? tm, l, t, c));
    }
  }
  return r;
}
function Q0(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Ze(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return H0(r, t, n, { spring: sn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Nu(l, s, a));
  }), i;
}
function Z0(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function J0(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Z0(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = Q0(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = Nu(o, s, { ...d, ...p }, t);
    }
    const f = new ep(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      bt(t.animations, f);
    })), f;
  }
  return r;
}
const zi = Object.assign(J0(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Cp,
  removeEffect: Pc
}), U = I0;
function ln(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function Bw(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Su(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function vn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Su(t);
}
function Au(e, t = Date.now()) {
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
function e1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function $w(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function je(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const t1 = typeof window > "u" ? j : $t, n1 = te.out;
function Ls(e) {
  const t = V(null), [n, i] = I(0), [r, o] = I(!1), [s, a] = I(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), t1(() => {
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
  const c = se();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : H.settle, ease: n1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const i1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ni(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function r1({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  j(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: vn(r) });
}
function Cu({ open: e }) {
  const t = se() === !0;
  return /* @__PURE__ */ u(
    U.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : H.tick, ease: te.out },
      children: /* @__PURE__ */ u(z, { name: "chevron-down" })
    }
  );
}
function Pu({ open: e, id: t, className: n, children: i }) {
  const r = Ls(e);
  return /* @__PURE__ */ u(U.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function s1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ni(e, Date.now()))} seconds`;
  const n = ni(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Mu({ step: e, defaultOpen: t }) {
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
        className: L(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: L("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(z, { name: i1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: L("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(r1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: vn(ni(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Cu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: s1(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(Pu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function o1(e) {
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
function a1({ steps: e, defaultCollapsed: t }) {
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(z, { name: "dots" }) }),
          /* @__PURE__ */ y("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ y("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            vn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Cu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Pu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Mu, { step: s }, s.id)) })
  ] });
}
function l1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: o1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(a1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Mu, { step: n.step }, n.step.id)
  ) });
}
function c1({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ y("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(z, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(z, { name: "xmark" }) }),
      /* @__PURE__ */ y("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ y("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: L("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(z, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function u1({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(G, { children: vn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function jw({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? ln(e.revision) : null,
    n ? /* @__PURE__ */ u(u1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Su(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(z, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(z, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ y("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(l1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(c1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Pa(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const cn = gi(/[A-Za-z]/), Vs = gi(/[\dA-Za-z]/);
function d1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Dt(e) {
  return e !== null && e < -2;
}
function Se(e) {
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
function f1(e) {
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
      return g1;
    if (typeof e == "function")
      return xi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? h1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        p1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return m1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function h1(e) {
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
function p1(e) {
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
function m1(e) {
  return xi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function xi(e) {
  return t;
  function t(n, i, r) {
    return !!(y1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function g1() {
  return !0;
}
function y1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Eu = [], x1 = !0, Jt = !1, Pr = "skip";
function Du(e, t, n, i) {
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
      Object.defineProperty(b, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return b;
    function b() {
      const v = !o || c(h, p, m[m.length - 1] || void 0);
      let w = Eu;
      if (a && v && (w = Ma(a(h, m, p)), w[0] === Jt))
        return w;
      if ("children" in h && h.children) {
        const x = (
          /** @type {UnistParent} */
          h
        );
        if (x.children && w[0] !== Pr) {
          let T = (r ? -1 : x.children.length) + d;
          const E = [...m, x];
          for (; T > -1 && T < x.children.length; ) {
            const C = x.children[T], N = f(C, T, E)();
            if (N[0] === Jt)
              return N;
            T = typeof N[1] == "number" ? N[1] : T + d;
          }
        }
      }
      if (l && v) {
        const x = Ma(l(h, m, p));
        if (x[0] === Pr)
          throw new Error(
            "Unexpected value `" + x[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (x[0] === Jt || typeof x[1] == "number")
          return x;
      }
      return w;
    }
  }
}
function Ma(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [x1, e] : e == null ? Eu : [e];
}
function b1(e, t, n) {
  const r = yi((n || {}).ignore || []), o = v1(t);
  let s = -1;
  for (; ++s < o.length; )
    Du(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Pr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let g = 0, b = !1, v = [];
    p.lastIndex = 0;
    let w = p.exec(c.value);
    for (; w; ) {
      const T = w.index, E = {
        index: w.index,
        input: w.input,
        stack: [...d, c]
      };
      let C = m(...w, E);
      if (typeof C == "string" && (C = C.length > 0 ? { type: "text", value: C } : void 0), C === !1)
        p.lastIndex = T + 1;
      else {
        if (g !== T && x({ type: "text", value: c.value.slice(g, T) }), Array.isArray(C))
          for (const N of C) x(N);
        else C && x(C);
        g = T + w[0].length, b = !0;
      }
      if (!p.global)
        break;
      w = p.exec(c.value);
    }
    return b ? (g < c.value.length && x({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...v)) : v = [c], f + v.length;
    function x(T) {
      const E = v[v.length - 1];
      E && E.type === "text" && T.type === "text" ? E.value += T.value : v.push(T);
    }
  }
}
function v1(e) {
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
    t.push([w1(r[0]), k1(r[1])]);
  }
  return t;
}
function w1(e) {
  return typeof e == "string" ? new RegExp(f1(e), "g") : e;
}
function k1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const _i = "phrasing", Ui = ["autolink", "link", "image", "label"];
function T1() {
  return {
    transforms: [E1],
    enter: {
      literalAutolink: S1,
      literalAutolinkEmail: Wi,
      literalAutolinkHttp: Wi,
      literalAutolinkWww: Wi
    },
    exit: {
      literalAutolink: M1,
      literalAutolinkEmail: P1,
      literalAutolinkHttp: A1,
      literalAutolinkWww: C1
    }
  };
}
function N1() {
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
function S1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Wi(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function A1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function C1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function P1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function M1(e) {
  this.exit(e);
}
function E1(e) {
  b1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, D1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, R1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function D1(e, t, n, i, r) {
  let o = "";
  if (!Ru(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !L1(n)))
    return !1;
  const s = V1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function R1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Ru(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function L1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function V1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Pa(e, "(");
  let o = Pa(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Ru(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || vt(n) || mi(n)) && (!t || n !== 47);
}
function wn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Lu.peek = U1;
function F1() {
  this.buffer();
}
function I1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function O1() {
  this.buffer();
}
function B1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function $1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = wn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function j1(e) {
  this.exit(e);
}
function z1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = wn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function _1(e) {
  this.exit(e);
}
function U1() {
  return "[";
}
function Lu(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function W1() {
  return {
    enter: {
      gfmFootnoteCallString: F1,
      gfmFootnoteCall: I1,
      gfmFootnoteDefinitionLabelString: O1,
      gfmFootnoteDefinition: B1
    },
    exit: {
      gfmFootnoteCallString: $1,
      gfmFootnoteCall: j1,
      gfmFootnoteDefinitionLabelString: z1,
      gfmFootnoteDefinition: _1
    }
  };
}
function H1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Lu },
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
        t ? Vu : G1
      )
    )), c(), l;
  }
}
function G1(e, t, n) {
  return t === 0 ? e : Vu(e, t, n);
}
function Vu(e, t, n) {
  return (n ? "" : "    ") + e;
}
const K1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Fs.attention = Z1;
Fs.peek = J1;
function q1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: X1 },
    exit: { strikethrough: Q1 }
  };
}
function Y1() {
  return {
    handlers: { delete: Fs },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: K1
      }
    ]
  };
}
function X1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Q1(e) {
  this.exit(e);
}
function Fs(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function Z1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function J1() {
  return "~";
}
function ey(e) {
  return e.length;
}
function ty(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || ey, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], b = [];
    let v = -1;
    for (e[d].length > c && (c = e[d].length); ++v < e[d].length; ) {
      const w = ny(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const x = r(w);
        b[v] = x, (l[v] === void 0 || x > l[v]) && (l[v] = x);
      }
      g.push(w);
    }
    s[d] = g, a[d] = b;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Ea(i[f]);
  else {
    const g = Ea(i);
    for (; ++f < c; )
      o[f] = g;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const g = o[f];
    let b = "", v = "";
    g === 99 ? (b = ":", v = ":") : g === 108 ? b = ":" : g === 114 && (v = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - b.length - v.length
    );
    const x = b + "-".repeat(w) + v;
    n.alignDelimiters !== !1 && (w = b.length + w + v.length, w > l[f] && (l[f] = w), p[f] = w), h[f] = x;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const g = s[d], b = a[d], v = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const w = [];
    for (; ++f < v; ) {
      const x = g[f] || "";
      let T = "", E = "";
      if (n.alignDelimiters !== !1) {
        const C = l[f] - (b[f] || 0), N = o[f];
        if (N === 114)
          T = " ".repeat(C);
        else if (N === 99) {
          const P = C / 2;
          C % 2 ? (T = " ".repeat(P + 0.5), E = " ".repeat(P - 0.5)) : (T = " ".repeat(P), E = T);
        } else
          E = " ".repeat(C);
      }
      n.delimiterStart !== !1 && !f && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && x === "") && (n.delimiterStart !== !1 || f) && w.push(" "), n.alignDelimiters !== !1 && w.push(T), w.push(x), n.alignDelimiters !== !1 && w.push(E), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || f !== v - 1) && w.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return m.join(`
`);
}
function ny(e) {
  return e == null ? "" : String(e);
}
function Ea(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function iy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    ry
  );
  return r(), s;
}
function ry(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function sy(e, t) {
  return Da(e, t.inConstruct, !0) && !Da(e, t.notInConstruct, !1);
}
function Da(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ra(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && sy(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function oy(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function ay(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function ly(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function cy(e, t, n, i) {
  const r = ly(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (ay(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, uy);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(oy(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function uy(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Is(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function dy(e, t, n, i) {
  const r = Is(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function fy(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function un(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function ii(e) {
  if (e === null || Se(e) || vt(e))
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
Fu.peek = hy;
function Fu(e, t, n, i) {
  const r = fy(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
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
  d.inside && (l = un(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = ri(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + un(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function hy(e, t, n) {
  return n.options.emphasis || "*";
}
function Iu(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Du(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const py = {};
function Os(e, t) {
  const n = py, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Ou(e, i, r);
}
function Ou(e, t, n) {
  if (my(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return La(e.children, t, n);
  }
  return Array.isArray(e) ? La(e, t, n) : "";
}
function La(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Ou(e[r], t, n);
  return i.join("");
}
function my(e) {
  return !!(e && typeof e == "object");
}
function gy(e, t) {
  let n = !1;
  return Iu(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Jt;
  }), !!((!e.depth || e.depth < 3) && Os(e) && (t.options.setext || n));
}
function yy(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (gy(e, n)) {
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
  return /^[\t ]/.test(c) && (c = un(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
Bu.peek = xy;
function Bu(e) {
  return e.value || "";
}
function xy() {
  return "<";
}
$u.peek = by;
function $u(e, t, n, i) {
  const r = Is(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function by() {
  return "!";
}
ju.peek = vy;
function ju(e, t, n, i) {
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
function vy() {
  return "!";
}
zu.peek = wy;
function zu(e, t, n) {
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
function wy() {
  return "`";
}
function _u(e, t) {
  const n = Os(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Uu.peek = ky;
function Uu(e, t, n, i) {
  const r = Is(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (_u(e, n)) {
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
function ky(e, t, n) {
  return _u(e, n) ? "<" : "[";
}
Wu.peek = Ty;
function Wu(e, t, n, i) {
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
function Ty() {
  return "[";
}
function Bs(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Ny(e) {
  const t = Bs(e), n = e.options.bulletOther;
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
function Sy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Hu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Ay(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Sy(n) : Bs(n);
  const a = e.ordered ? s === "." ? ")" : "." : Ny(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Hu(n) === s && d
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
function Cy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Py(e, t, n, i) {
  const r = Cy(n);
  let o = n.bulletCurrent || Bs(n);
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
function My(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Ey = (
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
function Dy(e, t, n, i) {
  return (e.children.some(function(s) {
    return Ey(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Ry(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Gu.peek = Ly;
function Gu(e, t, n, i) {
  const r = Ry(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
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
  d.inside && (l = un(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = ri(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + un(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Ly(e, t, n) {
  return n.options.strong || "*";
}
function Vy(e, t, n, i) {
  return n.safe(e.value, i);
}
function Fy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Iy(e, t, n) {
  const i = (Hu(n) + (n.options.ruleSpaces ? " " : "")).repeat(Fy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Mr = {
  blockquote: iy,
  break: Ra,
  code: cy,
  definition: dy,
  emphasis: Fu,
  hardBreak: Ra,
  heading: yy,
  html: Bu,
  image: $u,
  imageReference: ju,
  inlineCode: zu,
  link: Uu,
  linkReference: Wu,
  list: Ay,
  listItem: Py,
  paragraph: My,
  root: Dy,
  strong: Gu,
  text: Vy,
  thematicBreak: Iy
};
function Oy() {
  return {
    enter: {
      table: By,
      tableData: Va,
      tableHeader: Va,
      tableRow: jy
    },
    exit: {
      codeText: zy,
      table: $y,
      tableData: Hi,
      tableHeader: Hi,
      tableRow: Hi
    }
  };
}
function By(e) {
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
function $y(e) {
  this.exit(e), this.data.inTable = void 0;
}
function jy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Hi(e) {
  this.exit(e);
}
function Va(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function zy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, _y));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function _y(e, t) {
  return t === "|" ? t : e;
}
function Uy(e) {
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
    join: [Wy],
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
  function s(p, m, g, b) {
    const v = d(p, g, b), w = v[0];
    if (w) {
      let x = p.align ? p.align.length : 0, T = -1;
      if (!x)
        for (; ++T < v.length; )
          v[T].length > x && (x = v[T].length);
      for (; w.length < x; ) w.push("");
    }
    return c(v, p.align);
  }
  function a(p, m, g, b) {
    const v = f(p, g, b), w = c([v]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(p, m, g, b) {
    const v = g.enter("tableCell"), w = g.enter("phrasing"), x = g.containerPhrasing(p, {
      ...b,
      before: o,
      after: o
    });
    return w(), v(), x;
  }
  function c(p, m) {
    return ty(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, g) {
    const { children: b } = p;
    let v = -1;
    const w = [], x = m.enter("table");
    for (; ++v < b.length; )
      w[v] = f(b[v], m, g);
    return x(), w;
  }
  function f(p, m, g) {
    const { children: b } = p;
    let v = -1;
    const w = [], x = m.enter("tableRow");
    for (; ++v < b.length; )
      w[v] = l(b[v], p, m, g);
    return x(), w;
  }
  function h(p, m, g) {
    const b = Mr.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return b;
    const v = [];
    let w = 0, x = b.indexOf("|");
    for (; x !== -1; ) {
      let T = x;
      for (; T > w && b.charCodeAt(T - 1) === 92; )
        T--;
      v.push(b.slice(w, x)), (x - T) % 2 === 0 && v.push("\\"), w = x, x = b.indexOf("|", x + 1);
    }
    return v.push(b.slice(w)), v.join("");
  }
}
function Wy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Hy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Hy(e, t) {
  let n = !1;
  return Iu(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Jt;
  }), !!((!e.depth || e.depth < 3) && Os(e) && (t.options.setext || n));
}
function Gy() {
  return {
    exit: {
      taskListCheckValueChecked: Fa,
      taskListCheckValueUnchecked: Fa,
      paragraph: qy
    }
  };
}
function Ky() {
  return {
    handlers: { paragraph: Yy },
    join: [Xy]
  };
}
function Fa(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function qy(e) {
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
function Yy(e, t, n, i) {
  if (!t || t.type !== "listItem" || Ku(t) !== e)
    return Mr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Mr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Xy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Ku(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Ku(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Qy() {
  return [
    T1(),
    W1(),
    q1(),
    Oy(),
    Gy()
  ];
}
function Zy(e) {
  return {
    extensions: [
      N1(),
      H1(e),
      Y1(),
      Uy(e),
      Ky()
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
const Ia = {}.hasOwnProperty;
function Jy(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ex(t, e[n]);
  return t;
}
function ex(e, t) {
  let n;
  for (n in t) {
    const r = (Ia.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Ia.call(r, s) || (r[s] = []);
        const a = o[s];
        tx(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function tx(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Un(e, 0, 0, i);
}
const nx = {
  tokenize: lx,
  partial: !0
}, qu = {
  tokenize: cx,
  partial: !0
}, Yu = {
  tokenize: ux,
  partial: !0
}, Xu = {
  tokenize: dx,
  partial: !0
}, ix = {
  tokenize: fx,
  partial: !0
}, Qu = {
  name: "wwwAutolink",
  tokenize: ox,
  previous: Ju
}, Zu = {
  name: "protocolAutolink",
  tokenize: ax,
  previous: ed
}, tt = {
  name: "emailAutolink",
  tokenize: sx,
  previous: td
}, He = {};
function rx() {
  return {
    text: He
  };
}
let ut = 48;
for (; ut < 123; )
  He[ut] = tt, ut++, ut === 58 ? ut = 65 : ut === 91 && (ut = 97);
He[43] = tt;
He[45] = tt;
He[46] = tt;
He[95] = tt;
He[72] = [tt, Zu];
He[104] = [tt, Zu];
He[87] = [tt, Qu];
He[119] = [tt, Qu];
function sx(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Er(f) || !td.call(i, i.previous) || $s(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Er(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(ix, d, c)(f) : f === 45 || f === 95 || Vs(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && cn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function ox(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Ju.call(i, i.previous) || $s(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(nx, e.attempt(qu, e.attempt(Yu, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function ax(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && ed.call(i, i.previous) && !$s(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (cn(f) && r.length < 5)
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
    return f === null || d1(f) || Se(f) || vt(f) || mi(f) ? n(f) : e.attempt(qu, e.attempt(Yu, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function lx(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function cx(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(Xu, l, a)(c) : c === null || Se(c) || vt(c) || c !== 45 && mi(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function ux(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Xu, t, o)(s) : s === null || Se(s) || vt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function dx(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Se(a) || vt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Se(a) || vt(a) ? t(a) : i(a);
  }
  function o(a) {
    return cn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : cn(a) ? (e.consume(a), s) : n(a);
  }
}
function fx(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Vs(o) ? n(o) : t(o);
  }
}
function Ju(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Se(e);
}
function ed(e) {
  return !cn(e);
}
function td(e) {
  return !(e === 47 || Er(e));
}
function Er(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Vs(e);
}
function $s(e) {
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
function hx(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Ye(e, t, n, i) {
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
const px = {
  partial: !0,
  tokenize: mx
};
function mx(e, t, n) {
  return i;
  function i(o) {
    return qe(o) ? Ye(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Dt(o) ? t(o) : n(o);
  }
}
const gx = {
  tokenize: Nx,
  partial: !0
};
function yx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: wx,
        continuation: {
          tokenize: kx
        },
        exit: Tx
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: vx
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: xx,
        resolveTo: bx
      }
    }
  };
}
function xx(e, t, n) {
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
    const c = wn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function bx(e, t) {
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
function vx(e, t, n) {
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
      f === null || f === 91 || Se(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(wn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Se(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function wx(e, t, n) {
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
      m === null || m === 91 || Se(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = wn(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Se(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Ye(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function kx(e, t, n) {
  return e.check(px, t, e.attempt(gx, t, n));
}
function Tx(e) {
  e.exit("gfmFootnoteDefinition");
}
function Nx(e, t, n) {
  const i = this;
  return Ye(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Sx(e) {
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
            p && Un(h, h.length, 0, hx(p, s.slice(c + 1, l), a)), Un(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Un(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const b = s.exit("strikethroughSequenceTemporary"), v = ii(m);
      return b._open = !v || v === 2 && !!g, b._close = !g || g === 2 && !!v, a(m);
    }
  }
}
class Ax {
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
    Cx(this, t, n, i);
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
function Cx(e, t, n, i) {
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
function Px(e, t) {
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
function Mx() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Ex,
        resolveAll: Dx
      }
    }
  };
}
function Ex(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(k) {
    let _ = i.events.length - 1;
    for (; _ > -1; ) {
      const {
        type: he
      } = i.events[_][1];
      if (he === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      he === "linePrefix")
        _--;
      else
        break;
    }
    const Y = _ > -1 ? i.events[_][1].type : null, K = Y === "tableHead" || Y === "tableRow" ? C : l;
    return K === C && i.parser.lazy[i.now().line] ? n(k) : K(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (s = !0, o += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : Dt(k) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), p) : n(k) : qe(k) ? Ye(e, d, "whitespace")(k) : (o += 1, s && (s = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || Se(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function p(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), s = !1, qe(k) ? Ye(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : m(k));
  }
  function m(k) {
    return k === 45 || k === 58 ? b(k) : k === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), g) : E(k);
  }
  function g(k) {
    return qe(k) ? Ye(e, b, "whitespace")(k) : b(k);
  }
  function b(k) {
    return k === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : k === 45 ? (o += 1, v(k)) : k === null || Dt(k) ? T(k) : E(k);
  }
  function v(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), w(k)) : E(k);
  }
  function w(k) {
    return k === 45 ? (e.consume(k), w) : k === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), x) : (e.exit("tableDelimiterFiller"), x(k));
  }
  function x(k) {
    return qe(k) ? Ye(e, T, "whitespace")(k) : T(k);
  }
  function T(k) {
    return k === 124 ? m(k) : k === null || Dt(k) ? !s || r !== o ? E(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : E(k);
  }
  function E(k) {
    return n(k);
  }
  function C(k) {
    return e.enter("tableRow"), N(k);
  }
  function N(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), N) : k === null || Dt(k) ? (e.exit("tableRow"), t(k)) : qe(k) ? Ye(e, N, "whitespace")(k) : (e.enter("data"), P(k));
  }
  function P(k) {
    return k === null || k === 124 || Se(k) ? (e.exit("data"), N(k)) : (e.consume(k), k === 92 ? D : P);
  }
  function D(k) {
    return k === 92 || k === 124 ? (e.consume(k), P) : P(k);
  }
}
function Dx(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Ax();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Oa(h, t, l, c, d), d = void 0, l = 0), c = {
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
  for (l !== 0 && Oa(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Px(t.events, n));
  }
  return e;
}
function Pn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, St(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = St(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = St(t.events, n[2]), d = St(t.events, n[3]), f = {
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
  return r !== void 0 && (o.end = Object.assign({}, St(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Oa(e, t, n, i, r) {
  const o = [], s = St(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function St(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Rx = {
  name: "tasklistCheck",
  tokenize: Vx
};
function Lx() {
  return {
    text: {
      91: Rx
    }
  };
}
function Vx(e, t, n) {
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
    return Se(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Dt(l) ? t(l) : qe(l) ? e.check({
      tokenize: Fx
    }, t, n)(l) : n(l);
  }
}
function Fx(e, t, n) {
  return Ye(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Ix(e) {
  return Jy([
    rx(),
    yx(),
    Sx(e),
    Mx(),
    Lx()
  ]);
}
const Ox = {};
function Bx(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Ox, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Ix(n)), o.push(Qy()), s.push(Zy(n));
}
const $x = ["img"], jx = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: L("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, zx = [Bx];
function zw({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: L(t && "md-streaming"), children: /* @__PURE__ */ u(
    Od,
    {
      skipHtml: !0,
      remarkPlugins: zx,
      disallowedElements: $x,
      components: jx,
      children: e
    }
  ) });
}
const _x = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Ux(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Ba({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function _w({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(z, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = Ux(t);
        return /* @__PURE__ */ y(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: je(t.name) }),
              /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: _x[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Ba, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Ba, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: je(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Wx(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function Uw({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Wx(e), c = e.provisional && n;
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(z, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ y("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: je(e.name) }),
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
const Hx = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Gx = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Ne = $r(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: L(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Hx[t],
        Gx[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(z, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(z, { name: r }) : null
      ]
    }
  );
});
function js({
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
      className: L(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(z, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Kx = te.out;
function $a({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Me(), s = se(), a = V([]), [l, c] = I(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (g) => {
    const b = (g + e.length) % e.length;
    a.current[b]?.focus();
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
      className: L(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, b) => /* @__PURE__ */ y(
        "button",
        {
          ref: (v) => {
            a.current[b] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === f,
          tabIndex: b === h ? 0 : -1,
          onFocus: () => c(b),
          onClick: () => m(g.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") p(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") p(b - 1);
            else if (v.key === "Home") p(0);
            else if (v.key === "End") p(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") m(g.value);
            else return;
            v.preventDefault();
          },
          className: L(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            b === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === f ? /* @__PURE__ */ u(
              U.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : H.settle, ease: Kx },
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
const qx = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Yx = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function Ww(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function Hw({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = I(""), [s, a] = I(null), [l, c] = I(""), [d, f] = I(null), [h, p] = I(null), m = e.filter((C) => C.state !== "open"), g = e.find((C) => C.state === "open"), [b, v] = I(g?.id);
  if (g && b !== g.id && (v(g.id), o(""), f(null)), !g) return null;
  const w = s ?? g.unit, x = h === g.id || !!i, T = async (C) => {
    if (!(!t || x)) {
      p(g.id), f(null);
      try {
        await t(g, C);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        p(null);
      }
    }
  }, E = (C) => {
    C.preventDefault(), r.trim() && T({ size: r.trim(), unit: w, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${je(g.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((C) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: je(C.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        C.value_mm,
        " mm"
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: je(g.name) }),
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
              "aria-label": `Skip ${je(g.name)}`,
              disabled: x,
              onClick: () => {
                T({ skip: !0 });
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
        t ? /* @__PURE__ */ y(G, { children: [
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ y("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${je(g.name)} in ${w === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: w === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (C) => {
                    o(C.target.value), f(null);
                  },
                  className: L(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u($a, { label: "Unit", options: qx, value: w, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u($a, { label: "Measured with", options: Yx, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Ne, { type: "submit", variant: "accent", size: "md", disabled: x || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(Ne, { className: "grow whitespace-nowrap", disabled: x, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Ne, { className: "grow whitespace-nowrap", disabled: x, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const xe = {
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
}, Dr = () => El() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: xe.stage, gridMinor: xe.gridMinor, gridMajor: xe.gridMajor, gridBorder: xe.gridBorder }, Xx = { fail: 0.4, warn: 0.38 }, Qx = 0.62, ja = 25, nd = (e, t) => e === "fail" ? t.fail : t.warn;
function Zx() {
  const e = new Bd(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new $d(16777215, xe.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Mn = (e, t) => {
  const n = new dn();
  return n.setAttribute("position", new fn(new Float32Array(e), 3)), new xt(n, t);
};
function Jx([e, t], n = 10) {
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
  ], f = Dr(), h = new Ft();
  return h.add(
    Mn(a, new ze({ color: f.gridMinor })),
    Mn(l, new ze({ color: f.gridMajor })),
    Mn(d, new ze({ color: f.gridBorder })),
    Mn(c, new ze({ color: xe.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const En = 1.2;
function eb(e) {
  const t = new We(
    new qd(1, En, En),
    new st({ color: xe.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + En * 2, En / 2), t;
}
const id = (e) => {
  const t = e.getSize(new ee());
  return Math.max(t.x, t.y, t.z) || 10;
};
function tb(e, t, n) {
  const i = n.getCenter(new ee()), r = id(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function rd(e, t, n) {
  const i = id(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function sd(e, t) {
  return e.updateMatrixWorld(), new Gd().setFromProjectionMatrix(
    new Kd().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const nb = /^color-([0-9a-f]{6})-/, ib = /^piece-\d+-1$/, rb = /^hardware-(brass|steel|rubber)$/, zs = (e) => rb.test(e), si = (e) => e === "context" || zs(e);
function sb(e) {
  const t = nb.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const ob = 0.4, za = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function ab(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Ft();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new jr({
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
    const l = new We(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), zs(l.name)) {
      const h = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : n.steel;
      a.color.setHex(h), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, l.add(
        new xt(
          new Qi(s, ja),
          new ze({ color: za(h), transparent: !0, opacity: Rr, clippingPlanes: [t] })
        )
      );
      const p = new We(
        s,
        new st({ color: h, transparent: !0, opacity: 0.35, depthFunc: _d, depthWrite: !1, clippingPlanes: [t] })
      );
      p.renderOrder = 2, l.add(p);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = sb(l.name);
      l.name === "text" && a.color.setHex(n.text), ib.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(ob);
      const p = new xt(
        new Qi(s, ja),
        new ze({
          color: h !== null ? za(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Rr,
          clippingPlanes: [t]
        })
      );
      l.add(p);
    }
    r.add(l);
  }
  return r;
}
const _s = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function lb(e) {
  return new Set(_s(e).map((t) => t.userData.piece.index)).size;
}
const cb = 0.06, ub = 0.25, Dn = 1e-3;
function db(e, t) {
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
const fb = (e, t) => e.lo[0] < t.hi[0] - Dn && t.lo[0] < e.hi[0] - Dn && e.lo[1] < t.hi[1] - Dn && t.lo[1] < e.hi[1] - Dn, _a = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function od(e, t, n = [0, 0, 1]) {
  const i = _s(e), r = new ee(...n).normalize(), o = new ee().crossVectors(r, Math.abs(r.z) < 0.9 ? new ee(0, 0, 1) : new ee(1, 0, 0)).normalize(), s = [o, new ee().crossVectors(r, o), r], a = db(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((b) => b.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((b) => b.hi[g]))), f = cb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, b], [v, w]) => b.lo[2] - w.lo[2] || _a(w) - _a(b) || g - v
  ), p = /* @__PURE__ */ new Map();
  for (const [g, b] of h) {
    let v = 0;
    for (const [w, x] of p) {
      const T = a.get(w);
      fb(b, T) && (v = Math.max(v, T.hi[2] + x + f - b.lo[2]));
    }
    p.set(g, v);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const b = g.userData.piece.index, v = a.get(b), w = [0, 1].map((x) => ((v.lo[x] + v.hi[x]) / 2 - m[x]) * ub);
    g.position.copy(s[0]).multiplyScalar(w[0]).addScaledVector(s[1], w[1]).addScaledVector(r, p.get(b)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Ua(e, t, n, i) {
  return t.intersectObjects(Us(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const hb = 5592405, Rr = 0.35, pb = 1;
function mb(e, t) {
  for (const n of _s(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? hb : 0);
    for (const r of n.children) r.material.opacity = i ? pb : Rr;
  }
}
const Us = (e) => e.children.filter((t) => t.isMesh && !si(t.name) && t.name !== "target");
function gb(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new en();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new en();
  for (const s of Us(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new ee()), r = new ee(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Ys()) : new Ys();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function ad(e) {
  const t = new en();
  for (const n of Us(e)) t.expandByObject(n);
  return t;
}
const Wa = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Wd
};
function yb(e, t) {
  const n = new st({
    ...Wa,
    clippingPlanes: [t],
    side: Ud,
    stencilFail: vi,
    stencilZFail: vi,
    stencilZPass: vi
  }), i = new st({
    ...Wa,
    clippingPlanes: [t],
    side: Hd,
    stencilFail: wi,
    stencilZFail: wi,
    stencilZPass: wi
  });
  return [n, i].map((r) => {
    const o = new We(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function xb() {
  const e = new We(
    new jd(1, 1),
    new jr({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: xe.cap,
      metalness: 0,
      roughness: 0.85,
      side: zr,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: zd,
      stencilFail: bi,
      stencilZFail: bi,
      stencilZPass: bi
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function bb(e, t, n, i) {
  const r = new dn();
  r.setAttribute("position", new fn(new Float32Array(e), 3));
  const o = new st({
    color: nd(t, i),
    transparent: !0,
    opacity: Xx[t],
    side: zr,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new We(r, o);
}
function vb(e, t, n) {
  const i = new dn();
  i.setAttribute("position", new fn(new Float32Array(e), 3));
  const r = new xt(
    new Qi(i, 1),
    new ze({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function wb(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new dn();
  s.setAttribute("position", new fn(new Float32Array(o), 3));
  const a = new Ft(), l = new xt(s, new ze({ color: r.sharp, clippingPlanes: [i] })), c = new xt(
    s,
    new ze({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new We(new _r(1, 12, 8), new st({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function kb(e, t, n, i) {
  const r = new Ft();
  if (e.length === 0) return r;
  const o = new _r(1, 12, 8), s = new st({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new We(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new dn();
    c.setAttribute("position", new fn(new Float32Array([...a, ...l]), 3));
    const d = new xt(
      c,
      new ze({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Tb(e, t, n, i) {
  const r = new st({ color: nd(t, i), depthTest: !1, depthWrite: !1 }), o = new We(new _r(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Nb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function we(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Nb(n.material));
  });
}
const Lr = 1e6, Sb = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Ha = 10, Ab = 42, Cb = 4e3, Pb = Math.PI / 12, Ga = 1.8, Mb = 2, Ka = 0.9, Eb = 320, Ws = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function ld(e, t) {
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
const qa = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Ya = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Db(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? qa(t) : [], a = e ? qa(e) : [];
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
    f = !1, Ya(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), Ya(s));
  };
}
const Rb = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Lb = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function cd(e, t, n) {
  if (!e.controls) return !1;
  const i = new ee().fromArray(t.position), r = new ee().fromArray(t.target);
  if (!rd(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new ee()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), sd(e.camera, n);
}
function Vb(e, t) {
  return !e.controls || !rd(e.camera.position, e.controls.target, t) ? !1 : sd(e.camera, t);
}
function Fb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function kt(e, t) {
  e.plate && (e.scene.remove(e.plate), we(e.plate), e.plate = null);
  const n = t ?? Ib(e);
  e.plateSize = n, n && (e.plate = Jx(n, e.pitch), e.scene.add(e.plate));
}
function Ib(e) {
  if (!e.part) return null;
  const t = new en().setFromObject(e.part).getSize(new ee()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Gi(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && od(e.part, e.explode, n), e.marks.visible = e.explode === 0, fd(e), Bb(e);
}
const Ob = 1.1;
function ud(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new ee(), added: 0 };
}
function Bb(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, ud(e), e.explode) {
    const t = ad(e.part), n = t.getCenter(new ee()).sub(e.box.getCenter(new ee())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new tf()).radius / Math.sin(r) * Ob, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Xa(e, t) {
  if (!e.part) return;
  ud(e), e.explode && od(e.part, 0), e.box = gb(e.part), e.size = e.box.getSize(new ee()).length(), e.quiet = !0, !(e.framed ? Vb(e, e.box) : t && cd(e, t, e.box)) && e.controls && tb(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function Qa(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), we(t.group));
}
function $b(e) {
  const t = e.controls;
  if (!t || Ws()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = H.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Pb * ld(l, te.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function dd(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), we(e.purge), e.purge = null);
}
function jb(e) {
  if (!e.plate || !e.plateSize || Ws()) return !1;
  const [t, n] = e.plateSize, i = eb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * ld(a / Ga, te.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Ga - Mb;
    if (r.opacity = c <= 0 ? Ka : Ka * (1 - Math.min(1, c / H.settle)), e.render(), c < H.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    dd(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Za(e, t, n) {
  !t || n.current || (n.current = jb(e));
}
function Wn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function zb(e) {
  if (Wn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || si(t.name) || t.name === "target"))
        for (const n of yb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Wt(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = Lr, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Lr, e.render();
    return;
  }
  const n = ad(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Sb[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new ee()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new ee()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Ht(e, t, n, i, r) {
  for (const a of e.marks.children) we(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = bb(a.face, a.severity, e.plane, xe);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = Qx, d.add(vb(a.face, e.plane, xe))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Tb(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      xe
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = wb(a.line, a.at, s, e.plane, xe);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = kb(r, s, e.plane, xe);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Ja(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function fd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) zs(n.name) && (n.visible = t);
}
function Gw(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: g } = e, [b, v] = I(!1), w = b || !!e.gridfinity, x = V(null), T = V(null), E = V(null), C = V(null), N = V(e);
  N.current = e;
  const P = V(!1), D = V([]), k = V(null), _ = e.anchors ?? [], Y = _.map((S) => `${S.key}@${S.point.join(",")}`).join("|");
  j(() => {
    T.current?.render();
  }, [Y]), j(() => {
    const S = x.current;
    if (!S) return;
    const O = new Yd();
    O.background = new Xs(Dr().stage);
    const F = new Xd(45, 1, 0.1, 1e4);
    F.up.set(0, 0, 1);
    const R = new Ft(), A = new Ft();
    R.add(A), O.add(R);
    for (const Z of Zx()) O.add(Z);
    const $ = xb();
    O.add($);
    const M = {
      renderer: null,
      scene: O,
      camera: F,
      controls: null,
      plane: new Qd(new ee(0, 0, -1), Lr),
      root: R,
      marks: A,
      cap: $,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: Ha,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new ee(), added: 0 },
      box: new en(),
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
    T.current = M, S.__nurbViewer = M;
    const ye = document.createElement("canvas");
    ye.addEventListener("webglcontextrestored", (Z) => {
      M.renderer?.getContext().isContextLost() ? Z.stopImmediatePropagation() : M.render();
    });
    try {
      M.renderer = new Zd({ canvas: ye, antialias: !0, stencil: !0 });
    } catch {
      S.setAttribute("data-nogl", "");
    }
    const Q = M.renderer?.domElement ?? null;
    M.renderer && Q && (M.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), M.renderer.localClippingEnabled = !0, Q.className = "block h-full w-full", S.appendChild(Q), M.controls = new nf(F, Q), M.controls.enableDamping = !0, M.controls.dampingFactor = 0.0533);
    const Ee = () => {
      if (M.raf = 0, !M.renderer || !M.controls) return;
      const Z = M.controls.update();
      Z || Fb(M), M.renderer.render(O, F), M.place(), Z && M.render();
    };
    M.place = () => {
      const Z = M.part?.children.find((De) => De.isMesh && !si(De.name));
      for (const [De, Ge] of (N.current.anchors ?? []).entries()) {
        const ve = D.current[De];
        if (!ve) continue;
        const Oe = Z ? Z.localToWorld(new ee(...Ge.point)).project(F) : null;
        if (!Oe || Oe.z > 1 || M.explode) {
          ve.style.visibility = "hidden";
          continue;
        }
        const Ks = (Oe.x + 1) / 2 * M.lastW, qs = Ks > M.lastW - Eb;
        ve.toggleAttribute("data-flip", qs), ve.style.visibility = "visible", ve.style.transform = `translate(${Ks}px, ${(1 - Oe.y) / 2 * M.lastH}px)${qs ? " translateX(-100%)" : ""}`;
      }
    }, M.render = () => {
      !M.renderer || M.raf || (M.raf = requestAnimationFrame(Ee));
    };
    const nt = (Z, De) => {
      const Ge = Math.floor(Z), ve = Math.floor(De);
      !Ge || !ve || Ge === M.lastW && ve === M.lastH || (M.lastW = Ge, M.lastH = ve, M.renderer?.setSize(Ge, ve, !1), F.aspect = Ge / ve, F.updateProjectionMatrix(), M.render());
    }, it = new ResizeObserver((Z) => {
      const De = Z[Z.length - 1].contentRect;
      nt(De.width, De.height);
    });
    it.observe(S), nt(S.clientWidth, S.clientHeight);
    const Ie = () => {
      M.render(), !M.quiet && (M.camTimer && clearTimeout(M.camTimer), M.camTimer = setTimeout(() => {
        const Z = N.current.onCamera;
        !Z || !M.controls || Z({
          position: M.camera.position.toArray(),
          target: M.controls.target.toArray()
        });
      }, 250));
    };
    M.controls?.addEventListener("change", Ie);
    const ne = new MutationObserver(() => {
      O.background = new Xs(Dr().stage), M.plateSize && kt(M, M.plateSize), M.render();
    });
    return ne.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      ne.disconnect(), it.disconnect(), M.raf && cancelAnimationFrame(M.raf), M.nudgeRaf && cancelAnimationFrame(M.nudgeRaf), M.camTimer && clearTimeout(M.camTimer), M.generation++, M.targetGeneration++, M.controls?.removeEventListener("change", Ie), M.controls?.dispose(), Wn(M), dd(M);
      for (const Z of A.children) we(Z);
      Qa(M), M.part && we(M.part), M.ghost && (M.ghost.geometry.dispose(), M.ghost.material.dispose()), M.plate && we(M.plate), we($), M.renderer?.setAnimationLoop(null), M.renderer?.forceContextLoss(), M.renderer?.dispose(), Q?.remove(), delete S.__nurbViewer, T.current = null;
    };
  }, []), j(() => {
    const S = T.current;
    if (!S || !S.controls) return;
    const O = ++S.generation;
    Qa(S);
    const F = () => {
      S.part && (S.root.remove(S.part), S.ghost && S.part.remove(S.ghost), we(S.part), S.part = null);
    };
    if (!t) {
      F(), W(S, null), S.pieces = 0, N.current.onPieces?.(0), kt(S, N.current.bed), Wn(S), Ht(S, [], null, null), Wt(S, N.current.section);
      return;
    }
    new Qs().loadAsync(t).then((R) => {
      if (O !== S.generation) {
        we(R.scene);
        return;
      }
      const A = ab(R.scene, S.plane, xe);
      if (S.loaded = O, !A.children.length) {
        F(), we(A), Wn(S), Ht(S, [], null, null), Wt(S, N.current.section);
        return;
      }
      const $ = S.part;
      $ && S.ghost && $.remove(S.ghost), S.ghost && A.add(S.ghost), Ja(A, N.current.scenery ?? !0), S.hardware = N.current.hardware ?? !0, S.root.add(A), S.part = A, W(S, null), S.pieces = lb(A), Xa(S, N.current.camera), Gi(S, N.current.explode ?? 0, N.current.up), N.current.onPieces?.(S.pieces), kt(S, N.current.bed), Za(S, N.current.purge, P), C.current = N.current.camera ?? null, zb(S), Wt(S, N.current.section), Ht(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure), $ && Ws() ? (S.root.remove($), we($)) : $ && (S.fading = {
        group: $,
        cancel: Db($, A, {
          seconds: H.settle,
          render: S.render,
          onDone: () => {
            S.fading = null, S.root.remove($), we($), S.render();
          }
        })
      }), S.render();
    }).catch((R) => {
      O === S.generation && console.warn(`ViewerIsland: could not load ${t}`, R);
    });
  }, [t]);
  const K = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const S = T.current;
    if (!S || !S.controls) return;
    const O = ++S.targetGeneration;
    if (S.ghost && (S.ghost.parent?.remove(S.ghost), S.ghost.geometry.dispose(), S.ghost.material.dispose(), S.ghost = null), !n) {
      S.render();
      return;
    }
    new Qs().loadAsync(n).then((F) => {
      if (O !== S.targetGeneration) {
        we(F.scene);
        return;
      }
      const R = Lb(F.scene);
      if (!R) return;
      R.attributes.normal || R.computeVertexNormals();
      const A = new We(
        R,
        new jr({
          color: xe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: zr,
          clippingPlanes: [S.plane]
        })
      );
      A.name = "target";
      const $ = K.split(",").map(Number);
      A.position.set($[0], $[1], $[2]), S.ghost = A, S.part?.add(A), S.render();
    }).catch(() => {
    });
  }, [n, K]), j(() => {
    const S = T.current;
    !S || S.loaded !== S.generation || Ht(S, r ?? [], o, s, a);
  }, [r, o, s, a]), j(() => {
    const S = T.current;
    S && (Ja(S.part, e.scenery ?? !0), S.render());
  }, [e.scenery]), j(() => {
    const S = T.current;
    S && (S.hardware = e.hardware ?? !0, fd(S), S.render());
  }, [e.hardware]), j(() => {
    const S = T.current;
    S && (kt(S, l), S.render());
  }, [l?.[0], l?.[1], !l]);
  const he = V(h);
  j(() => {
    const S = T.current, O = he.current;
    he.current = h, !(!S || h === void 0 || h === O) && $b(S);
  }, [h]), j(() => {
    const S = T.current;
    S && Za(S, p, P);
  }, [p, l?.[0], l?.[1]]), j(() => {
    let S = null;
    const O = () => {
      v(!0), S && clearTimeout(S), S = setTimeout(() => v(!1), Cb);
    };
    return window.addEventListener("nurb:gridfinity", O), () => {
      window.removeEventListener("nurb:gridfinity", O), S && clearTimeout(S);
    };
  }, []), j(() => {
    const S = T.current;
    S && (S.pitch = w ? Ab : Ha, kt(S, N.current.bed), S.render());
  }, [w]);
  const oe = (c ?? [0, 0, 1]).join(",");
  j(() => {
    const S = T.current;
    if (!S) return;
    const O = new ee(...oe.split(",").map(Number)).normalize();
    S.root.quaternion.setFromUnitVectors(O, new ee(0, 0, 1)), S.root.updateMatrixWorld(!0), S.part && (Xa(S, N.current.camera), Gi(S, S.explode, N.current.up), kt(S, N.current.bed), Wt(S, N.current.section), Ht(S, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges, N.current.measure)), S.render();
  }, [oe]), j(() => {
    const S = T.current;
    S && Wt(S, d);
  }, [d]), j(() => {
    const S = T.current;
    S && Gi(S, m ?? 0, N.current.up);
  }, [m]);
  const ge = !!e.onPick;
  j(() => {
    const S = T.current;
    S && ge && W(S, null);
  }, [ge]), j(() => {
    const S = T.current;
    if (!S || !S.part || !f || Rb(f, C.current)) return;
    C.current = f, S.quiet = !0;
    const O = cd(S, f, S.box);
    S.quiet = !1, O && S.render();
  }, [f]);
  const ie = (S, O) => {
    const F = x.current?.getBoundingClientRect();
    if (!F?.width || !F.height) return null;
    const R = new Jd();
    return R.setFromCamera(
      new ef((S.clientX - F.left) / F.width * 2 - 1, -((S.clientY - F.top) / F.height) * 2 + 1),
      O.camera
    ), R;
  }, W = (S, O, F) => {
    const R = k.current, A = x.current?.getBoundingClientRect();
    R && A && O && F ? (R.textContent = `Open ${je(O)}`, R.style.transform = `translate(${F.clientX - A.left + 14}px, ${F.clientY - A.top + 14}px)`, R.style.visibility = "visible") : R && (R.style.visibility = "hidden"), x.current && (x.current.style.cursor = O ? "pointer" : ""), !(O === S.lit || !S.part) && (S.lit = O, mb(S.part, O), S.render());
  };
  return /* @__PURE__ */ y(
    "div",
    {
      ref: x,
      className: L("relative block h-full w-full", e.onPick && "cursor-crosshair", g),
      onPointerDown: (S) => {
        E.current = [S.clientX, S.clientY];
      },
      onPointerMove: (S) => {
        const O = T.current, { onPiece: F, onPick: R } = N.current;
        if (!O?.part || !O.pieces || !F || R || S.buttons) return;
        const A = ie(S, O);
        W(O, A ? Ua(O.part, A, O.plane, O.cutting) : null, S);
      },
      onPointerLeave: () => {
        const S = T.current;
        S && W(S, null);
      },
      onPointerUp: (S) => {
        const O = E.current;
        E.current = null;
        const F = T.current, { onHighlight: R, onPick: A, onPiece: $ } = N.current;
        if (!O || !F || !R && !A && !$ || Math.hypot(S.clientX - O[0], S.clientY - O[1]) > 5) return;
        const M = ie(S, F);
        if (!M) return;
        if (A) {
          const Ee = (F.part?.children ?? []).filter((ne) => ne.isMesh), nt = (ne) => !F.cutting || F.plane.distanceToPoint(ne.point) >= 0, it = M.intersectObjects(Ee.filter((ne) => !si(ne.name)), !1).find(nt), Ie = it ?? M.intersectObjects(Ee.filter((ne) => ne.name === "context" && ne.visible), !1).find(nt);
          if (Ie?.face) {
            const ne = Ie.object.worldToLocal(Ie.point.clone()), Z = Ie.face.normal;
            A({ point: [ne.x, ne.y, ne.z], normal: [Z.x, Z.y, Z.z], on: it ? "part" : "object" });
          }
          return;
        }
        const ye = F.marks.visible ? M.intersectObjects(F.glows, !1).find((Ee) => !F.cutting || F.plane.distanceToPoint(Ee.point) >= 0) : void 0;
        if (ye) {
          R?.(ye.object.userData.finding);
          return;
        }
        const Q = $ && F.part ? Ua(F.part, M, F.plane, F.cutting) : null;
        if (Q && $) {
          W(F, null), $(Q);
          return;
        }
        R?.(null);
      },
      children: [
        _.map((S, O) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              D.current[O] = F;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (F) => F.stopPropagation(),
            onPointerUp: (F) => F.stopPropagation(),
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
const _b = te.out, Ub = { duration: H.settle, ease: _b }, Wb = { duration: 0 };
function Hb({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = J(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = J(() => {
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
function Gb({ still: e }) {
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
      transition: e ? void 0 : { duration: H.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function el({ d: e, extra: t }) {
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
function Kb({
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
  const c = se(), { status: d, run: f, pending: h } = Hb({ action: r, resetAfter: o }), p = c ? Wb : Ub, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Gb, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(el, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(el, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((b) => b.key === d) ?? m[0];
  return /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u(
      Ne,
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
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((b) => /* @__PURE__ */ y(
          U.span,
          {
            initial: !1,
            animate: b.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function Gt(e) {
  return Math.round(e * 1e6) / 1e6;
}
function qb({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = ae(() => o.map((b) => typeof b == "number" ? { value: b } : b), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = ae(() => a.findIndex((b) => Gt(b.value) === Gt(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), p = J(
    (b) => {
      let v = -1, w = l;
      for (let x = 0; x < a.length; x += 1) {
        const T = Math.abs(b - a[x].value);
        T <= w && (w = T, v = x);
      }
      return v >= 0 ? a[v].value : n + Math.round((b - n) / r) * r;
    },
    [l, a, n, r]
  ), m = J(
    (b) => {
      const v = Number(b.target.value);
      if (!Number.isFinite(v)) return;
      const w = h.current;
      h.current = !1;
      const x = Gt(Math.min(i, Math.max(n, w ? v : p(v)))), T = a.findIndex((E) => Gt(E.value) === x);
      T >= 0 && T !== f.current && ot("tick"), x !== Gt(e) && c.current(x);
    },
    [a, i, n, p, e]
  ), g = J((b) => {
    (b.key.startsWith("Arrow") || b.key === "PageUp" || b.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: g, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function Yb({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: L("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: L(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const Xb = 9, Ki = /* @__PURE__ */ new Set();
function Vr(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Qb(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      Ki.has(t.name) || (Ki.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Vr(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Ki.delete(t.name)));
}
function Zb({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = I(!1), [l, c] = I(null), d = V(null), f = V(null), h = ae(() => n.filter((x) => t.includes(x.name)), [n, t]), p = ae(() => [...new Set(h.map((x) => x.kind))], [h]), m = h.length >= Xb && p.length > 1, g = m && l ? h.filter((x) => x.kind === l) : h;
  j(() => Qb(h), [h]), j(() => {
    if (!s) return;
    d.current?.scrollIntoView?.({ block: "nearest" }), f.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const x = (T) => {
      d.current?.contains(T.target) || a(!1);
    };
    return document.addEventListener("pointerdown", x), () => document.removeEventListener("pointerdown", x);
  }, [s]);
  const b = (x) => r.trim() || x, v = (x) => {
    o(x), a(!1), d.current?.querySelector("button")?.focus();
  }, w = (x) => {
    const T = [...f.current?.querySelectorAll('[role="option"]') ?? []], E = T.indexOf(document.activeElement);
    if (x.key === "ArrowDown" || x.key === "ArrowUp") {
      x.preventDefault();
      const C = x.key === "ArrowDown" ? Math.min(E + 1, T.length - 1) : Math.max(E - 1, 0);
      T[C]?.focus();
    } else x.key === "Escape" && (x.preventDefault(), a(!1), d.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ y("div", { ref: d, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ y(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((x) => !x),
        className: L(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: { fontFamily: Vr(i) }, children: b(i) }),
          /* @__PURE__ */ u("span", { className: "shrink-0 text-xs text-muted", children: i }),
          /* @__PURE__ */ u(z, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: w, children: [
      m ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...p].map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === x,
          onClick: () => c(x),
          className: L(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === x ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: x ? x[0].toUpperCase() + x.slice(1) : "All"
        },
        x ?? "all"
      )) }) : null,
      /* @__PURE__ */ u("div", { ref: f, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: g.map((x) => {
        const T = x.name === i;
        return /* @__PURE__ */ y(
          "div",
          {
            role: "option",
            "aria-selected": T,
            tabIndex: -1,
            onClick: () => v(x.name),
            onKeyDown: (E) => {
              (E.key === "Enter" || E.key === " ") && (E.preventDefault(), v(x.name));
            },
            className: L(
              "flex cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              T ? "bg-raised" : "hover:bg-raised"
            ),
            children: [
              /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                /* @__PURE__ */ u("span", { className: "truncate text-xl leading-8 text-ink", style: { fontFamily: Vr(x.name) }, children: b(x.name) }),
                /* @__PURE__ */ u("span", { className: L("text-xs leading-4", T ? "font-medium text-ink-soft" : "text-muted"), children: x.name })
              ] }),
              /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: T ? /* @__PURE__ */ u(z, { name: "check" }) : null })
            ]
          },
          x.name
        );
      }) })
    ] }) : null
  ] });
}
const hd = te.out, pd = 2.5, Rn = 20, Jb = 10;
function ev({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [o, s] = I("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), p = V(e);
  p.current = e;
  const m = J((x) => {
    a.current = x, s(x);
  }, []), g = J(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), b = J(
    (x) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = x ?? null, l.current = !0, m("holding"), ot("press"), f.current)) return;
      d.current = performance.now();
      const T = (E) => {
        const C = Math.min(64, E - d.current);
        if (d.current = E, c.current += l.current ? C : -C * pd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Rn), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const N = Math.min(Rn, Math.floor(c.current / t * Rn));
        r((P) => P === N ? P : N), f.current = requestAnimationFrame(T);
      };
      f.current = requestAnimationFrame(T);
    },
    [n, t, m]
  ), v = J(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const x = () => v(), T = () => {
      document.hidden && v();
    };
    return window.addEventListener("blur", x), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", x), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [v]), { bind: {
    onPointerDown: (x) => {
      x.pointerType === "mouse" && x.button !== 0 || (x.currentTarget.setPointerCapture?.(x.pointerId), b({ x: x.clientX, y: x.clientY }));
    },
    onPointerMove: (x) => {
      const T = h.current;
      a.current !== "holding" || !T || Math.hypot(x.clientX - T.x, x.clientY - T.y) > Jb && v();
    },
    onPointerUp: v,
    onPointerCancel: v,
    onPointerLeave: v,
    onKeyDown: (x) => {
      if (x.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (x.preventDefault(), g());
        return;
      }
      x.repeat || (x.key === " " || x.key === "Enter") && (x.preventDefault(), b());
    },
    onKeyUp: (x) => {
      (x.key === " " || x.key === "Enter") && v();
    },
    onBlur: v,
    onClick: (x) => x.preventDefault(),
    onContextMenu: (x) => x.preventDefault()
  }, phase: o, progress: i / Rn, reset: g };
}
function tv({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = ev({ onConfirm: i, holdMs: n, disabled: o }), d = se(), f = Me(), h = l === "committed", p = Math.round(n / 100) / 10, m = wu(0), g = B0(m, (b) => `inset(0 ${(1 - b) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const b = setTimeout(c, 1600);
    return () => clearTimeout(b);
  }, [h, c]), j(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = zi(m, 1, { duration: H.tick, ease: "linear" });
      return () => w.stop();
    }
    const b = m.get();
    if (l === "holding") {
      const w = zi(m, 1, { duration: n * (1 - b) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const v = zi(m, 0, { duration: n * b / pd / 1e3, ease: hd });
    return () => v.stop();
  }, [l, n, d, m]), /* @__PURE__ */ y(
    Ne,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(tl, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          U.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(tl, { committed: h, label: e, confirmLabel: t })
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
function tl({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: H.settle, ease: hd };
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
const nv = te.out;
function iv({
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
  }, []), /* @__PURE__ */ y(
    U.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: H.settle, ease: nv },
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
          /* @__PURE__ */ u(Ne, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(tv, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Ne, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const rv = te.out;
function Hs({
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
  const [p, m] = I(!1), [g, b] = I(""), [v, w] = I(), x = V(null), T = V(null), E = V(null), C = Me(), N = V(f);
  N.current = f, j(() => {
    N.current?.(p), p || b("");
  }, [p]);
  const P = g.trim().toLowerCase(), D = P ? t.filter((k) => typeof k.label == "string" && k.label.toLowerCase().includes(P)) : t;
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
      const K = Y.target;
      !x.current?.contains(K) && !T.current?.contains(K) && m(!1);
    }, _ = (Y) => {
      Y.key === "Escape" && (m(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", k), document.addEventListener("keydown", _), () => {
      document.removeEventListener("pointerdown", k), document.removeEventListener("keydown", _);
    };
  }, [p]), /* @__PURE__ */ y("div", { ref: x, className: L("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": C,
        disabled: c,
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), m((_) => !_);
        },
        onKeyDown: (k) => k.stopPropagation(),
        className: L(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(z, { name: "dots" })
      }
    ),
    xd(
      l,
      /* @__PURE__ */ u(me, { children: p ? /* @__PURE__ */ y(
        yd,
        {
          id: C,
          ref: T,
          style: l ? v ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: L(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ y("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(z, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: sv,
                  value: g,
                  onChange: (k) => b(k.target.value),
                  onKeyDown: (k) => {
                    k.key === "Enter" && D[0] && (D[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && D.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              gd,
              {
                items: D,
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
function md() {
  const [e, t] = I(null), [n, i] = I(), r = V(null), o = Me();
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
  }, a = xd(
    !0,
    /* @__PURE__ */ u(me, { children: e ? /* @__PURE__ */ u(
      yd,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          gd,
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
function gd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(G, { children: e.map((i, r) => /* @__PURE__ */ y(Br, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ y(G, { children: [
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
        className: L(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(z, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(z, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function yd({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Cg();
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
      transition: { duration: H.tick, ease: rv },
      style: n,
      className: i,
      children: r
    }
  );
}
function sv(e) {
  e?.focus({ preventScroll: !0 });
}
function xd(e, t) {
  return e && typeof document < "u" ? Al(t, document.body) : t;
}
const nl = "chrome flex h-[30px] items-center rounded-[3px] border border-line transition-colors focus-visible:outline-2 focus-visible:outline-accent";
function ov({ variants: e, current: t, dirty: n, onPick: i, onSave: r, onDelete: o }) {
  const [s, a] = I(!1), [l, c] = I(""), [d, f] = I(!1), [h, p] = I(null), [m, g] = I(null), b = l.trim(), v = e.some((C) => C.name === b), w = () => {
    c(t?.name ?? ""), p(null), a(!0);
  }, x = async (C) => {
    if (C.preventDefault(), !(!b || d)) {
      f(!0), p(null);
      try {
        await r(b), a(!1);
      } catch (N) {
        p(N instanceof Error ? N.message : "That variant did not save.");
      } finally {
        f(!1);
      }
    }
  };
  if (s)
    return /* @__PURE__ */ y("form", { className: "flex flex-col gap-1.5 pb-3", onSubmit: (C) => {
      x(C);
    }, children: [
      /* @__PURE__ */ u(il, { htmlFor: "variant-name", children: "Save these values as" }),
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
              onChange: (C) => c(C.target.value),
              onKeyDown: (C) => {
                C.key === "Escape" && a(!1);
              },
              className: "h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-transparent px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
            }
          ),
          /* @__PURE__ */ u(
            "button",
            {
              type: "submit",
              disabled: !b || d,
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
        /* @__PURE__ */ u("p", { className: L("text-xs leading-4", h ? "text-fail" : "text-muted"), children: h ?? (v ? `${b} gets these values in place of the ones it has.` : "Pick it here later. The part's defaults stay as they are.") })
      ] })
    ] });
  const T = t?.name ?? (n ? "Not saved" : "Defaults"), E = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((C) => ({
      label: C.name,
      checked: t?.name === C.name,
      title: C.dropped.length ? `Saved with ${C.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(C)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => g(t.name) }] : []
  ];
  return /* @__PURE__ */ y("div", { className: "flex flex-col pb-3", children: [
    m ? /* @__PURE__ */ u(
      iv,
      {
        title: `Delete ${m}?`,
        onCancel: () => g(null),
        onConfirm: () => {
          o(m), g(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(il, { children: "Variant" }),
    /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5 px-4", children: [
      e.length > 0 ? /* @__PURE__ */ u(
        Hs,
        {
          label: "Pick a variant",
          items: E,
          align: "left",
          className: "min-w-0 flex-1",
          menuClassName: "min-w-[200px]",
          triggerClassName: L(nl, "w-full gap-2 px-2.5"),
          trigger: (C) => /* @__PURE__ */ y(G, { children: [
            /* @__PURE__ */ u("span", { className: L("min-w-0 flex-1 truncate text-left text-[13px] font-medium", t ? "text-ink" : "text-ink-soft"), children: T }),
            /* @__PURE__ */ u(z, { name: C ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
          ] })
        }
      ) : /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 text-xs leading-4 text-muted", children: "Save these values under a name to come back to them." }),
      /* @__PURE__ */ u("button", { type: "button", onClick: w, className: L(nl, "mono-label shrink-0 px-2.5 text-ink-soft hover:border-accent hover:text-ink"), children: "Save as new" })
    ] })
  ] });
}
function il({ children: e, htmlFor: t }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("label", { htmlFor: t, className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function av(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -vd(e));
  return { lo: Ot(Math.floor(n / r) * r, r), hi: Ot(Math.ceil(i / r) * r, r), step: r };
}
function bd(e, t) {
  const n = av(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function vd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Ot(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const lv = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork"]);
function oi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : lv.has(e.kind);
}
const qi = 200;
function cv(e, t) {
  const n = {};
  for (const i of e) {
    if (!oi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function uv(e, t, n, i) {
  const r = e.filter(oi), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const dv = /wall|thickness|lip|rim|shell/;
function fv(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = bd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (dv.test(e.name.toLowerCase()) && n > 0)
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
const rl = "More";
function hv(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(rl, [...t.get(rl) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const Fr = te.out, sl = "mm", ol = 4, pv = 60, al = 6;
function Tt(e, t, n) {
  return String(t ? Math.round(e) : Ot(e, n));
}
function mv(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function ke(e) {
  return e.replace(/_/g, " ");
}
function Ln({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function gv({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = se(), s = Me();
  return /* @__PURE__ */ y("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ y(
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
          /* @__PURE__ */ u("span", { className: L("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(z, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(me, { initial: !1, children: t ? /* @__PURE__ */ u(
      U.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : H.settle, ease: Fr },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function _t({ param: e, onReset: t }) {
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
function ll({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = bd(t, l), d = Math.min(c.lo, n), f = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -vd(n)), [p, m] = I(() => Tt(n, l, h)), g = V(!1);
  if (!g.current) {
    const R = Tt(n, l, h);
    R !== p && m(R);
  }
  const b = se(), v = ae(
    () => fv(t, r, o, s),
    [t, r, o, s]
  ), w = qb({
    value: n,
    onValueChange: a,
    min: d,
    max: f,
    step: h,
    detents: v,
    pull: (f - d) * 0.045
  }), [x, T] = I(null), [E, C] = I(0);
  j(() => {
    if (!x) return;
    C(x.end === "max" ? 3 : -3);
    const R = setTimeout(() => C(0), b ? 0 : H.tick * 1e3), A = setTimeout(() => T(null), 1200);
    return () => {
      clearTimeout(R), clearTimeout(A);
    };
  }, [x, b]);
  const N = (R) => T({ end: R }), P = (R) => {
    if (l) {
      a(Math.round(Number(R.target.value)));
      return;
    }
    w.onChange(R);
  }, D = V(!1), k = V(!1), _ = (R) => {
    R.button === 0 && (D.current = !0, k.current = !1);
  }, Y = (R) => {
    if (!D.current) return;
    const A = R.currentTarget.getBoundingClientRect(), $ = R.clientX > A.right + al ? "max" : R.clientX < A.left - al ? "min" : null;
    if (!$) {
      k.current = !1;
      return;
    }
    k.current || ($ === "max" && n >= f ? (k.current = !0, N("max")) : $ === "min" && n <= d && (k.current = !0, N("min")));
  }, K = () => {
    D.current = !1, k.current = !1;
  }, he = (R) => {
    const A = R.key === "ArrowRight" || R.key === "ArrowUp" || R.key === "PageUp", $ = R.key === "ArrowLeft" || R.key === "ArrowDown" || R.key === "PageDown";
    A && n >= f ? N("max") : $ && n <= d && N("min"), w.onKeyDown(R);
  }, oe = () => {
    g.current = !1;
    const R = Number(p), A = l ? Math.round(R) : R;
    if (p.trim() === "" || !Number.isFinite(R) || A === n) {
      m(Tt(n, l, h));
      return;
    }
    a(A);
  }, ge = (R, A, $) => {
    const M = l ? Math.round(R + A * $) : Ot(R + A * $, $);
    return M !== n && a(M), M;
  }, ie = V(null), W = V(0), S = (R) => {
    R.button === 0 && (ie.current = { x: R.clientX, from: n, step: h, scrubbing: !1 });
  }, O = (R) => {
    const A = ie.current;
    if (!A) return;
    const $ = R.clientX - A.x;
    if (!A.scrubbing) {
      if (Math.abs($) < ol) return;
      A.scrubbing = !0, R.currentTarget.setPointerCapture?.(R.pointerId);
    }
    const M = n;
    if (ge(A.from, Math.round($ / ol), A.step) === M) return;
    const Q = Date.now();
    Q - W.current >= pv && (W.current = Q, ot("tick"));
  }, F = (R) => {
    const A = ie.current;
    ie.current = null, A?.scrubbing && R.currentTarget.hasPointerCapture?.(R.pointerId) && R.currentTarget.releasePointerCapture(R.pointerId);
  };
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: L("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: ke(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(_t, { param: t, onReset: () => a(t.default) }) : null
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
            onBlur: oe,
            onPointerDown: S,
            onPointerMove: O,
            onPointerUp: F,
            onPointerCancel: F,
            onKeyDown: (R) => {
              if (R.key === "Enter" && oe(), R.key === "Escape") {
                const A = ie.current;
                ie.current = null, g.current = !1, A?.scrubbing ? a(A.from) : m(Tt(n, l, h));
              }
              (R.key === "ArrowUp" || R.key === "ArrowDown") && (R.preventDefault(), ge(n, (R.key === "ArrowUp" ? 1 : -1) * (R.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: L(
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
        transition: { duration: b ? 0 : H.tick, ease: Fr },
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
              onChange: P,
              onKeyDown: he,
              onPointerDown: _,
              onPointerMove: Y,
              onPointerUp: K,
              onPointerCancel: K,
              onLostPointerCapture: K,
              "aria-label": ke(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": f === d ? 0 : (n - d) / (f - d) }
            }
          ),
          /* @__PURE__ */ u(Yb, { detents: w.detents, min: d, max: f, activeDetent: w.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(me, { children: x ? /* @__PURE__ */ u(
      U.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: b ? 0 : H.settle, ease: Fr },
        className: "mono-caption text-accent-ink",
        children: x.end === "max" ? `${Tt(f, l, h)} ${sl} · widest this will go` : `${Tt(d, l, h)} ${sl} · thinnest this will go`
      }
    ) : null })
  ] });
}
function cl({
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
        className: L("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: ke(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(_t, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": ke(t.name),
        onClick: () => r(!n),
        className: L(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: L(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function ul({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = V(n);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: L("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: ke(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(_t, { param: t, onReset: () => r(t.default) }) : null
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
        className: L(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function dl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: L("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: ke(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(_t, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Zb, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: L(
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
const fl = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function hl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = fl.some((a) => a.hex === o);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: L("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: ke(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(_t, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: L("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      fl.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: L(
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
          className: L(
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
              "aria-label": `${ke(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function pl({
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
  j(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (g) => {
    const b = g.target.files?.[0];
    if (g.target.value = "", !(!b || !r)) {
      a(!0), c(null);
      try {
        const v = await r.onAdd(b);
        h.current && f.current(v);
      } catch (v) {
        h.current && c(`${b.name} was not added: ${v instanceof Error ? v.message : String(v)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: L("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: ke(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(_t, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: L("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: ke(n) })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((g) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": g.name === n,
          "aria-label": ke(g.name),
          title: ke(g.name),
          onClick: () => {
            c(null), o(g.name);
          },
          className: L(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            g.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: g.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        g.name
      )),
      r ? /* @__PURE__ */ y(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: L(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(z, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: s,
                onChange: (g) => {
                  p(g);
                },
                "aria-label": `${ke(t.name)}, add a logo or drawing`,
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
const yv = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function Kw({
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
  artwork: f,
  onSuggestColors: h,
  onChooseJoint: p,
  variants: m = [],
  onSaveVariant: g,
  onDeleteVariant: b,
  fonts: v
}) {
  const w = ae(() => e.filter(oi), [e]), x = ae(() => e.filter((A) => !oi(A)), [e]), { lead: T, folds: E } = ae(() => hv(w), [w]), C = T.filter((A) => A.kind === "bool"), N = T.filter((A) => A.kind === "int" || A.kind === "float"), P = [
    ...T.filter((A) => A.kind === "artwork"),
    ...T.filter((A) => A.kind === "str"),
    ...T.filter((A) => A.kind === "choice")
  ], D = T.filter((A) => A.kind === "color"), [k, _] = I({}), Y = (A) => k[A] ?? T.length === 0, K = w.find((A) => A.kind === "str" && A.name === "text") ?? w.find((A) => A.kind === "str"), he = K ? String(i[K.name] ?? K.default) : "", oe = ae(() => cv(e, i), [e, i]), ge = Object.keys(oe).length, [ie, W] = I(null), S = ae(() => uv(e, i, m, ie), [e, i, m, ie]), O = Me(), F = (A, $) => {
    r({ ...i, [A]: $ });
  }, R = (A) => {
    const $ = { id: `${O}${A.name}`, param: A, dirty: A.name in oe }, M = i[A.name] ?? A.default;
    if (A.kind === "bool") return /* @__PURE__ */ u(cl, { ...$, value: M, onValue: (Q) => F(A.name, Q) }, A.name);
    if (A.kind === "int" || A.kind === "float")
      return /* @__PURE__ */ u(
        ll,
        {
          ...$,
          value: M,
          measurements: t,
          nozzle: n,
          onValue: (Q) => F(A.name, Q)
        },
        A.name
      );
    if (A.kind === "choice")
      return /* @__PURE__ */ u(dl, { ...$, value: String(M), onValue: (Q) => F(A.name, Q), fonts: v, sample: he }, A.name);
    if (A.kind === "artwork")
      return /* @__PURE__ */ u(pl, { ...$, value: String(M), source: f, onValue: (Q) => F(A.name, Q) }, A.name);
    const ye = A.kind === "str" ? ul : hl;
    return /* @__PURE__ */ u(ye, { ...$, value: String(M), onValue: (Q) => F(A.name, Q) }, A.name);
  };
  return w.length === 0 && !h ? null : /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ y("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(z, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3", children: [
      g && w.length > 0 ? /* @__PURE__ */ u(
        ov,
        {
          variants: m,
          current: S,
          dirty: ge > 0,
          onPick: (A) => {
            W(A?.name ?? null), r(A ? { ...A.values } : {});
          },
          onSave: async (A) => {
            await g(A), W(A);
          },
          onDelete: (A) => b?.(A)
        }
      ) : null,
      x.length > 0 ? /* @__PURE__ */ y(G, { children: [
        /* @__PURE__ */ u(Ln, { children: "Set by the plan" }),
        /* @__PURE__ */ u("dl", { className: "flex flex-col", children: x.map((A) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: A.description, children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(z, { name: "lock" }) }),
          /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: ke(A.name) }),
          /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[A.name] ?? A.default) })
        ] }, A.name)) })
      ] }) : null,
      P.length > 0 ? /* @__PURE__ */ y(G, { children: [
        /* @__PURE__ */ u(Ln, { children: "Yours to set" }),
        /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: P.map((A) => {
          const $ = {
            id: `${O}${A.name}`,
            param: A,
            value: String(i[A.name] ?? A.default),
            dirty: A.name in oe,
            onValue: (M) => F(A.name, M)
          };
          return A.kind === "artwork" ? /* @__PURE__ */ u(pl, { ...$, source: f }, A.name) : A.kind === "str" ? /* @__PURE__ */ u(ul, { ...$ }, A.name) : /* @__PURE__ */ u(dl, { ...$, fonts: v, sample: he }, A.name);
        }) })
      ] }) : null,
      D.length > 0 || h ? /* @__PURE__ */ y(G, { children: [
        /* @__PURE__ */ u(Ln, { children: "Colors" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 pb-2", children: [
          D.map((A) => /* @__PURE__ */ u(
            hl,
            {
              id: `${O}${A.name}`,
              param: A,
              value: String(i[A.name] ?? A.default),
              dirty: A.name in oe,
              onValue: ($) => F(A.name, $)
            },
            A.name
          )),
          h ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              title: "Writes the request in the chat for you to send",
              onClick: () => h(D.length > 0),
              className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
              children: [
                /* @__PURE__ */ u(z, { name: "chat" }),
                D.length > 0 ? "Suggest other colors" : "Suggest colors"
              ]
            }
          ) }) : null
        ] })
      ] }) : null,
      C.length + N.length > 0 ? /* @__PURE__ */ u(Ln, { children: "Yours to drag" }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3", children: [
        C.map((A) => /* @__PURE__ */ u(
          cl,
          {
            id: `${O}${A.name}`,
            param: A,
            value: i[A.name] ?? A.default,
            dirty: A.name in oe,
            onValue: ($) => F(A.name, $)
          },
          A.name
        )),
        N.map((A) => /* @__PURE__ */ u(
          ll,
          {
            id: `${O}${A.name}`,
            param: A,
            value: i[A.name] ?? A.default,
            dirty: A.name in oe,
            measurements: t,
            nozzle: n,
            onValue: ($) => F(A.name, $)
          },
          A.name
        ))
      ] }),
      E.length > 0 ? /* @__PURE__ */ u("div", { className: L(T.length > 0 || x.length > 0 ? "mt-4" : "mt-1"), children: E.map((A) => /* @__PURE__ */ u(
        gv,
        {
          fold: A,
          open: Y(A.name),
          changed: A.params.some(($) => $.name in oe),
          onToggle: () => _(($) => ({ ...$, [A.name]: !Y(A.name) })),
          children: A.params.map(R)
        },
        A.name
      )) }) : null
    ] }),
    l?.size_mm ? /* @__PURE__ */ y("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((A) => Math.round(A * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        l.pieces && l.pieces > 1 && l.joint ? `, ${yv[l.joint]}` : null,
        s ? " · rebuilding" : null
      ] }),
      l.pieces && l.pieces > 1 && p && !e.some((A) => A.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: p,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(z, { name: "chat" }),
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
          mv(l.meshes)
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
    ge > 0 ? /* @__PURE__ */ y("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ y("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          ge,
          " ",
          ge === 1 ? "change" : "changes"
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
        Kb,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: a,
          onAction: () => o(oe)
        }
      ) })
    ] }) : null
  ] });
}
const wd = $r(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = I(null), f = J(() => {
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
  }), [f]), typeof document > "u" ? null : Al(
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
}), kd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function xv(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Td = "nurb.exportFormat";
function bv() {
  try {
    const e = localStorage.getItem(Td);
    if (kd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function qw({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = I(bv), [l, c] = I(!1), [d, f] = I(null), [h, p] = I(null), m = V(null), g = V(null), b = V(null), v = V(null), w = V(0), x = V({ partId: e, revision: i, runId: r });
  j(() => {
    const N = x.current;
    N.partId === e && Object.is(N.revision, i) && Object.is(N.runId, r) || (x.current = { partId: e, revision: i, runId: r }, w.current += 1, f(null), p(null));
  }, [e, i, r]), j(() => {
    if (!l) return;
    const N = (D) => {
      const k = D.target;
      m.current?.contains(k) || v.current?.contains(k) || c(!1);
    }, P = (D) => {
      if (D.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (D.key !== "ArrowDown" && D.key !== "ArrowUp") return;
      const k = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (k.length === 0) return;
      D.preventDefault();
      const _ = D.key === "ArrowDown" ? 1 : -1, Y = k.indexOf(document.activeElement), K = Y === -1 ? _ === 1 ? 0 : k.length - 1 : (Y + _ + k.length) % k.length;
      k[K].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", P), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", P);
    };
  }, [l]);
  const T = async (N, P) => {
    const D = ++w.current;
    f(N), p(null);
    try {
      await P(), D === w.current && c(!1);
    } catch (k) {
      if (D !== w.current) return;
      p(k instanceof Error ? k.message : "The export did not finish."), c(!0);
    } finally {
      D === w.current && f(null);
    }
  }, E = (N) => T(N, () => t(N)), C = (N) => {
    a(N);
    try {
      localStorage.setItem(Td, N);
    } catch {
    }
    E(N);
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
            /* @__PURE__ */ u(z, { name: "download" }),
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
          onClick: () => c((N) => !N),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(z, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ y(
      wd,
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
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: ln(i) }) : null
          ] }),
          h ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ y(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                kd.map((N) => {
                  const P = d === N.format, D = s === N.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": D || void 0,
                      onClick: () => C(N.format),
                      className: L(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        D && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: N.format }),
                          D ? /* @__PURE__ */ u(z, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          P ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : N.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: N.caption })
                      ]
                    },
                    N.format
                  );
                }),
                o ? /* @__PURE__ */ y(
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: xv(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function Yw({
  printers: e,
  current: t,
  defaultName: n,
  onPick: i,
  onAdd: r,
  onManage: o,
  triggerRef: s,
  onClose: a
}) {
  const l = V(null);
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
    wd,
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
              className: L(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u(z, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(z, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Gs({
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
const vv = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function Xw({
  catalogue: e,
  owned: t,
  busy: n,
  error: i,
  onAdd: r,
  onClose: o
}) {
  const [s, a] = I(""), [l, c] = I(null), d = ae(() => new Set(t), [t]);
  j(() => {
    const h = (p) => {
      p.key === "Escape" && o();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [o]);
  const f = ae(() => {
    const h = s.trim().toLowerCase(), p = h ? e.filter((b) => b.label.toLowerCase().includes(h)) : e, m = [], g = /* @__PURE__ */ new Map();
    for (const b of p)
      g.has(b.brand) || (g.set(b.brand, []), m.push(b.brand)), g.get(b.brand).push(b);
    return m.map((b) => ({ brand: b, rows: g.get(b) }));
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
              Gs,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(js, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ u("p", { className: "text-[13.5px] leading-[18px] text-ink-soft", children: "Pick the machine on your bench. Checks use its bed size; the slicer brings its own profile." }),
              /* @__PURE__ */ y("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(z, { name: "search" }) }),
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
                    className: L(
                      "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left transition-colors focus-visible:outline-none",
                      m ? "cursor-default text-faint" : g ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                    ),
                    children: [
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u(z, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: p.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: m ? "On your bench" : vv(p.bed) })
                    ]
                  },
                  p.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
              /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
              /* @__PURE__ */ u(Ne, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
              /* @__PURE__ */ u(
                Ne,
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
const wv = "" + new URL("nurb-lockup.svg", import.meta.url).href, kv = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Tv = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Nv = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Sv = "" + new URL("favicon.svg", import.meta.url).href, Av = "" + new URL("auth-plane.svg", import.meta.url).href, Cv = "" + new URL("ghost-bracket.svg", import.meta.url).href, Pv = "" + new URL("404-squiggle.svg", import.meta.url).href, Nd = { lockup: wv, mark: kv, markOutline: Tv, markSmall: Nv, favicon: Sv, authPlane: Av, ghostBracket: Cv, squiggle: Pv }, Sd = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Kt = 240, Vn = 148;
function rt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Ad({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((k) => k / o), c = [
    rt(0, 0, 0),
    rt(s, 0, 0),
    rt(s, a, 0),
    rt(0, a, 0),
    rt(0, 0, l),
    rt(s, 0, l),
    rt(s, a, l),
    rt(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), g = Math.max(...f), b = Math.min((Kt - 60) / (p - h), (Vn - 40) / (g - m)), v = Kt / 2 - (h + p) / 2 * b, w = Vn / 2 - (m + g) / 2 * b, x = (k) => `${(c[k][0] * b + v).toFixed(1)},${(c[k][1] * b + w).toFixed(1)}`, T = `${x(4)} ${x(5)} ${x(6)} ${x(7)}`, E = `${x(3)} ${x(2)} ${x(6)} ${x(7)}`, C = `${x(1)} ${x(2)} ${x(6)} ${x(5)}`, N = Kt / 2, P = Math.max(...c.map((k) => k[1])) * b + w + 6, D = (p - h) * b / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Kt} ${Vn}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: C })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${Kt} ${Vn}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: N, cy: P, rx: D, ry: D * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: C, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Mv = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Ev = Mv.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function Qw({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Ev }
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
const Dv = te.out, Rv = { duration: 0 }, Lv = typeof window > "u" ? j : $t;
function Vv({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = I({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, Lv(() => {
    const l = i.current, c = (m, g) => o((b) => b.status === m && b.instant === g ? b : { status: m, instant: g });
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
function Fv({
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
  const f = se() === !0, { ref: h, status: p, instant: m } = Vv({ src: e, onReady: l, onError: c }), g = p === "ready", b = f || m, v = b ? Rv : { duration: H.arrive, ease: Dv };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: L("relative w-full overflow-hidden rounded-[6px]", d),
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
              b ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: v
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(z, { name: "image" }) }) : null
      ]
    }
  );
}
const ml = 3e4;
function Iv(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + ml - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < ml : !1;
}
function Zw({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = e1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Au(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Iv(c, e.buildingSince), h = md(), p = Dl(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                Fv,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Ad, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Hs,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Ov, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(z, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(z, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : ln(e.revision)) })
        ] })
      ]
    }
  );
}
function Ov({ name: e, onDone: t }) {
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
function Jw({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = md(), r = Dl(), o = Au(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: L(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(z, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(Ad, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Hs,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(z, { name: "folder" }) }),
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
function e2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Sd(Nd.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Ne, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Ne, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null
  ] });
}
function t2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set."
}) {
  return /* @__PURE__ */ y("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Sd(Nd.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function n2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: L("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Bv({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: L("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function i2({ children: e, className: t }) {
  return /* @__PURE__ */ u(Bv, { className: L("items-center justify-center", t), children: e });
}
const gl = { insert: "#B5893B", screw: "#5A5E66", nut: "#5A5E66", magnet: "#5A5E66", weight: "#5A5E66", bumper: "#5A5E66", zip_tie: "#5A5E66", oring: "#5A5E66", board: "#78818D", wall_screw: "#5A5E66", strip: "#5A5E66", bearing: "#5A5E66", pin: "#5A5E66" }, $v = /* @__PURE__ */ new Set(["screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function jv(e, t) {
  return $v.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function r2({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !jv(i, t);
      return /* @__PURE__ */ y("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${gl.oring}` } : { backgroundColor: gl[i.kind] }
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
function s2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name);
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11 };
  return [...t.values()].sort((i, r) => n[i.kind] - n[r.kind] || i.name.localeCompare(r.name));
}
function o2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ y(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ y(G, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function a2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function zv({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: L("flex h-full items-center px-4", t), children: e });
}
function l2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(zv, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function c2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: L("flex h-full items-center gap-1 px-3", t), children: e });
}
function u2({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ y("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Gs,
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
function _v(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Yi({ value: e, unit: t }) {
  return /* @__PURE__ */ y("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Uv({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function d2({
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
    /* @__PURE__ */ u(Gs, { label: "Parameters", inset: 16, trailing: e }),
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      t && t.length > 0 ? /* @__PURE__ */ y(G, { children: [
        /* @__PURE__ */ u(Uv, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: t.map((c) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(z, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: je(c.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: c.value })
        ] }, c.name)) })
      ] }) : null,
      n
    ] }),
    /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      i ? /* @__PURE__ */ y("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(Yi, { value: i.grams == null ? "-" : String(Math.round(i.grams)), unit: "g" }),
        /* @__PURE__ */ u(Yi, { value: i.seconds == null ? "-" : _v(i.seconds), unit: "hr" }),
        /* @__PURE__ */ u(Yi, { value: i.heightMm == null ? "-" : String(Math.round(i.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      l > 0 && !s ? /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: o > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(z, { name: o > 0 ? "xmark" : "warning" }) }),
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
const Wv = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Hv = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function f2({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Wv[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: L("shrink-0", Hv[n]), children: /* @__PURE__ */ u(z, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: L("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(z, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const yl = te.out;
function Cd(e, t = 900) {
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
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
function h2({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Cd(e, i), l = se(), c = t ? t(e) : String(e), [d, f] = I(c);
  j(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : H.settle, ease: yl }, p = { duration: l ? 0 : H.tick * 2, ease: yl };
  return /* @__PURE__ */ y(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: L(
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
            className: L(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(me, { initial: !1, children: s && o ? /* @__PURE__ */ u(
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
const Gv = te.out;
function p2({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = se(), o = e.length, { direction: s, flashing: a } = Cd(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: L(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ y(G, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        U.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : H.settle, ease: Gv, delay: r ? 0 : p * 0.06 },
          children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              "aria-pressed": n === p,
              onMouseEnter: () => i?.(p),
              onClick: () => i?.(n === p ? null : p),
              className: L(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === p && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: L("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(z, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function m2({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: L(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: L("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(z, { name: "eye" }) }),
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
const Kv = te.out;
function g2({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = se();
  return /* @__PURE__ */ u(me, { children: e ? /* @__PURE__ */ y(
    U.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : H.settle, ease: Kv },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(z, { name: "warning" }) }),
        /* @__PURE__ */ y("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "mono-label text-fail", children: [
            ln(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            ln(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function y2({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const qv = te.out;
function x2({ open: e, expected: t }) {
  return /* @__PURE__ */ u(me, { children: e ? /* @__PURE__ */ u(Yv, { expected: t ?? null }, "building") : null });
}
function Yv({ expected: e }) {
  const t = se(), [n] = I(() => performance.now()), [i, r] = I(0), [o, s] = I(!1);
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
      transition: { duration: H.settle, ease: qv },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: vn(i) }),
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
const Xv = te.out;
function b2({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = se() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    U.div,
    {
      ...s,
      transition: { duration: o ? 0 : H.settle, ease: Xv },
      className: L("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(Ne, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Ne, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Qv = te.out, xl = [100, 93, 97, 88, 95, 91];
function Zv(e, t) {
  return t > 1 && e === t - 1 ? 62 : xl[(e * 7 + 3) % xl.length];
}
function Jv({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = I(!1), o = V(0);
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
function v2({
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
  const { showSkeleton: c } = Jv({ loading: e, delay: o, minVisible: s }), d = se(), f = V(null), h = V(null), [p, m] = I(!1), g = r ?? n * i, b = { duration: d ? 0 : H.settle, ease: Qv };
  return j(() => {
    const v = f.current;
    if (!v || typeof ResizeObserver > "u") return;
    const w = () => m(v.scrollHeight - v.clientHeight > 1);
    w();
    const x = new ResizeObserver(w);
    return x.observe(v), h.current && x.observe(h.current), () => x.disconnect();
  }, []), /* @__PURE__ */ y(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: g },
      className: L("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          U.div,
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
        /* @__PURE__ */ u(me, { initial: !1, children: c ? /* @__PURE__ */ u(
          U.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: b,
            children: Array.from({ length: n }, (v, w) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Zv(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const bl = te.out, vl = 0.35, ew = 2200;
function w2({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = se(), l = Me(), [c, d] = I(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const x = performance.now();
    let T = requestAnimationFrame(function E() {
      const C = vl * (1 - Math.exp(-(performance.now() - x) / ew));
      d((N) => Math.max(N, C)), vl - C > 2e-3 && (T = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(T);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), b = !f && m >= 1, v = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : H.settle, ease: bl };
  return /* @__PURE__ */ y("div", { className: L("w-full", s), children: [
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (x, T) => /* @__PURE__ */ u(
          U.span,
          {
            "data-lit": T < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : H.tick, ease: bl }
          },
          T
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
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: b ? o : f ? r : "" })
  ] });
}
const Xi = te.out, wl = { duration: 0 }, kl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function tw({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = I(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = J((m) => {
    o(m), a.current?.(m);
  }, []), d = J(() => c("folded"), [c]), f = J(() => c("open"), [c]), h = J(() => c(s === "open" ? "folded" : "open"), [c, s]), p = J(() => {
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
function k2({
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
  const h = se() === !0, p = Me(), m = `${p}-body`, g = `${p}-title`, { state: b, open: v, dismissed: w, toggle: x, fold: T, dismiss: E } = tw({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), C = !!(t || n || i), N = { duration: h ? 0 : H.settle, ease: Xi };
  return /* @__PURE__ */ y(G, { children: [
    /* @__PURE__ */ u(
      U.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: N,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: L("rounded-[12px] border", kl[r].surface, f),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: L("flex shrink-0", kl[r].mark), children: /* @__PURE__ */ u(z, { name: r === "neutral" ? "box" : "warning" }) }),
                C ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: x,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !v || (P.stopPropagation(), T());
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
                          transition: h ? wl : { duration: H.tick, ease: Xi },
                          children: /* @__PURE__ */ u(z, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(js, { icon: "xmark", label: d, onClick: E }) : null
              ] }),
              C ? /* @__PURE__ */ u(
                U.div,
                {
                  id: m,
                  inert: !v,
                  initial: !1,
                  animate: { height: v ? "auto" : 0, opacity: v ? 1 : 0 },
                  transition: h ? wl : { height: N, opacity: { duration: H.tick, ease: Xi, delay: v ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: b === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const nw = te.out, Ir = { duration: 0 }, iw = { duration: H.coast, ease: "linear", repeat: 1 / 0 };
function T2({ linger: e = 2e3 } = {}) {
  const [t, n] = I(null), i = V(0), r = V(null), o = J(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = J(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = J((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = J(() => {
    o(), n(null);
  }, [o]), c = J(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = J(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return j(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function N2({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = se() === !0, [o, s] = I(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: L("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(me, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ y(
      U.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: Ir } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? Ir : { duration: H.settle, ease: nw },
        style: { transformOrigin: "50% 0%" },
        className: L(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(rw, { tone: l, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: L(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(js, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function rw({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(z, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(z, { name: "warning" }) }) : /* @__PURE__ */ u(
    U.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Ir : iw,
      children: /* @__PURE__ */ u(z, { name: "loader" })
    }
  );
}
const sw = te.out, Tl = { duration: 0 }, ow = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function S2({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = ow,
  className: r
}) {
  const o = se() === !0, [s, a] = I(0);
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
      className: L(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(me, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          U.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Tl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Tl : { duration: H.settle, ease: sw },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: L("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(z, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Pd = te.out, At = { duration: 0 };
function aw({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function lw({ reduced: e }) {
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
      transition: { duration: e ? 0 : H.settle, ease: Pd }
    }
  ) });
}
function cw() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function uw({ reduced: e }) {
  return /* @__PURE__ */ y(
    U.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? At : { duration: H.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const dw = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function A2({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = aw({ steps: e, current: t, failed: n }), l = se() === !0, [c, d] = I("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : H.settle, ease: Pd };
  return /* @__PURE__ */ y("div", { className: L("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(me, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: At },
              transition: f,
              children: /* @__PURE__ */ u(lw, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: At },
              transition: f,
              children: /* @__PURE__ */ u(cw, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: At },
              transition: f,
              children: /* @__PURE__ */ u(uw, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            U.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: At },
              transition: At
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: L("mono-id min-w-0 flex-1 truncate transition-colors", dw[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: L(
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
const fw = te.out, Md = /-?\d*\.?\d+/g, hw = "12", pw = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function mw(e) {
  const t = e.match(Md);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function gw(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Md, hw);
    return { key: o, d: l, visible: !mw(l) };
  });
}
function C2({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = pw[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ae(() => gw(s, a), [s, a]), d = se() ? { duration: 0 } : { duration: H.settle, ease: fw };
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
const Ed = te.out;
function yw({ value: e }) {
  const t = se() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    U.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : H.tick, ease: Ed },
      children: e
    },
    e
  ) }) });
}
function P2({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), o = V(!1), s = e.length;
  j(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, ot("scan"));
  }, [s]);
  const a = Ls(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: L("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(yw, { value: d }),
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
    /* @__PURE__ */ u(U.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      U.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: H.settle, ease: Ed },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(Ne, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const xw = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function bw(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Nl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(xw);
  if (!n) return t;
  for (const i of bw(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function vw(e, t) {
  const n = Nl(e), i = Nl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function ww(e, t) {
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
function kw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Sl = 12;
function M2({ input: e, className: t }) {
  const [n, i] = I(null), [r, o] = I(!1), s = Ls(n !== null), a = kw(e), l = a?.before !== void 0 ? vw(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = ww(a.before ?? "", a.after), f = r ? d : d.slice(0, Sl);
  return /* @__PURE__ */ y("div", { className: L("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: L(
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
          className: L(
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
      !r && d.length > Sl ? /* @__PURE__ */ u(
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
const Dd = te.out;
function E2({ active: e, label: t = "Drop the photo here" }) {
  const n = se() === !0;
  return /* @__PURE__ */ u(me, { initial: !1, children: e ? /* @__PURE__ */ u(
    U.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : H.tick, ease: Dd },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function D2({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = I(0), s = se() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: L("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(me, { initial: !1, children: /* @__PURE__ */ u(
    U.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : H.settle, ease: Dd },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  $x as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  Xw as AddPrinterDialog,
  P2 as ApprovalCard,
  zw as AssistantMarkdown,
  Fv as BlurUpImage,
  jw as BuildCard,
  g2 as BuildFailedBanner,
  Ne as Button,
  u2 as ChatPanel,
  k2 as CollapsibleBanner,
  iv as ConfirmDialog,
  D2 as CyclingPlaceholder,
  Yb as DetentMarks,
  E2 as DropHint,
  M2 as EditChips,
  t2 as EmptyProject,
  e2 as EmptyShelf,
  qw as ExportMenu,
  p2 as FindingsList,
  wd as Floating,
  o2 as FloatingHeader,
  r2 as HardwareList,
  zv as HeaderCell,
  a2 as HeaderDivider,
  c2 as HeaderIcons,
  l2 as HeaderStack,
  tv as HoldToConfirm,
  z as Icon,
  js as IconButton,
  C2 as IconMorph,
  Ad as IsoBox,
  N2 as LiveActivity,
  Kb as LoadingButton,
  Qw as Lockup,
  Uw as MeasurementCard,
  Hs as Menu,
  S2 as NewItemsPill,
  Gs as PanelStrip,
  d2 as ParamRail,
  ll as ParamSlider,
  Kw as ParamsPanel,
  Zw as PartCard,
  Yw as PrinterMenu,
  w2 as ProgressBar,
  Jw as ProjectCard,
  f2 as RailDisclosure,
  $a as SegmentedControl,
  m2 as SharpEdges,
  Hw as SizeCard,
  v2 as SkeletonSwap,
  _w as SpecCard,
  n2 as Stage,
  x2 as StageBuilding,
  Bv as StageColumn,
  i2 as StageEmpty,
  y2 as StageNotice,
  A2 as TaskSteps,
  Mu as ToolStepCard,
  l1 as ToolStepGroup,
  b2 as UpdateCard,
  h2 as ValueFlash,
  Gw as ViewerIsland,
  oi as adjustable,
  Ww as askedSizes,
  vv as bedLine,
  Nd as brand,
  ww as changedLines,
  Wx as changedSize,
  Su as clock,
  ot as cue,
  uv as currentVariant,
  vd as decimals,
  vw as diffDefaults,
  cv as dirtyValues,
  H as duration,
  te as ease,
  vn as elapsedLabel,
  e1 as formatBbox,
  $w as initials,
  El as isDark,
  Nl as keywordDefaults,
  Dw as readSoundPrefs,
  bf as readThemeChoice,
  Au as relativeTime,
  ln as rev,
  Rw as setSoundEnabled,
  Lw as setSoundVolume,
  Vw as setThemeChoice,
  av as sliderRange,
  kw as sourceEdit,
  Bw as stackLabel,
  Fw as startTheme,
  Ot as tidy,
  s2 as totalHardware,
  Hb as useAsyncAction,
  Ls as useAutoHeight,
  Vv as useBlurUpImage,
  tw as useCollapsibleBanner,
  md as useContextMenu,
  Iw as useCopyToClipboard,
  ev as useHoldToConfirm,
  Dl as useIsDark,
  T2 as useLiveActivity,
  Jv as useSkeletonSwap,
  qb as useSliderDetents,
  aw as useTaskSteps,
  Cd as useValueFlash,
  je as words
};
