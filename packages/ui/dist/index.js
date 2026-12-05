import * as si from "react";
import { useSyncExternalStore as pd, useState as B, useRef as V, useEffect as $, useCallback as Q, createContext as Ft, useLayoutEffect as It, useId as Pe, useContext as ue, useInsertionEffect as Dr, useMemo as de, Children as md, isValidElement as gd, Fragment as Rr, createElement as yd, forwardRef as Lr, Component as xd } from "react";
import { jsx as u, jsxs as y, Fragment as q } from "react/jsx-runtime";
import F from "clsx";
import bd from "react-markdown";
import { DirectionalLight as vd, HemisphereLight as wd, Mesh as rt, PlaneGeometry as kd, MeshStandardMaterial as Vr, ReplaceStencilOp as xi, NotEqualStencilFunc as Td, DoubleSide as Fr, Group as Qt, LineSegments as Zt, EdgesGeometry as al, LineBasicMaterial as tt, BufferGeometry as oi, BufferAttribute as ai, MeshBasicMaterial as Rt, SphereGeometry as ll, Box3 as Jt, Vector3 as Z, Quaternion as $s, IncrementWrapStencilOp as bi, BackSide as Sd, AlwaysStencilFunc as Ad, DecrementWrapStencilOp as vi, FrontSide as Cd, Frustum as Nd, Matrix4 as Pd, BoxGeometry as Md, Scene as Ed, Color as js, PerspectiveCamera as Dd, Plane as Rd, WebGLRenderer as Ld, Raycaster as Vd, Vector2 as Fd, Sphere as Id } from "three";
import { OrbitControls as Od } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as zs } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as cl } from "react-dom";
const ul = {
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
function Bd(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(ul, e);
}
const Ir = 0.05, $d = 0.05, jd = 1e-3, zd = 4;
function _d(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ir);
}
function Ud(e, t, n, i) {
  const r = n.attack + n.decay + Ir, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let d = 0; d < o; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const f = e.createGain();
  f.gain.setValueAtTime(1e-4, i), f.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), f.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(f).connect(t), l.start(i), l.stop(i + r);
}
function Wd(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Hd(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ir));
}
function Gd(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(jd) / Math.log(e.feedback)));
}
let wi = null;
function qd(e) {
  if (wi)
    return wi;
  const t = e.createGain();
  t.gain.value = zd;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), wi = t, t;
}
function _s(e, t, n) {
  const i = e.currentTime, r = qd(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Wd(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? _d(e, o, l, c) : Ud(e, o, l, c);
  }
  const a = (Hd(t) + Gd(t.shimmer) + $d) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let wn = null, Yi = !0, Xi = 1;
function dl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Kd(e) {
  typeof e == "boolean" && (Yi = e);
}
function Yd(e) {
  Xi = dl(e, Xi);
}
function Xd() {
  if (wn)
    return wn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    wn = new e();
  } catch {
    return null;
  }
  return wn;
}
function Qd(e = "chime", t) {
  if (!Yi || !Bd(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Xi * dl(t?.volume, 1);
  if (n === 0)
    return;
  const i = Xd();
  if (!i)
    return;
  const r = ul[e];
  if (i.state === "running")
    _s(i, r, n);
  else
    try {
      i.resume().then(() => {
        Yi && i.state === "running" && _s(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Mt = "nurb-sound-enabled", Or = "nurb-sound-volume", Us = "nurb-completion-sound", Br = 0.6;
function ct(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Wn(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function $r(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Br;
}
function f2() {
  const e = ct(Us);
  e !== null && (e === "off" && ct(Mt) === null && Wn(Mt, "off"), Wn(Us, null));
  const t = ct(Mt) !== "off", n = ct(Or), i = n === null ? Br : $r(Number(n));
  return jr(t, i), { enabled: t, volume: i };
}
function h2(e) {
  Wn(Mt, e ? null : "off"), jr(e, Zd());
}
function p2(e) {
  const t = $r(e);
  Wn(Or, String(t)), jr(ct(Mt) !== "off", t);
}
function Zd() {
  const e = ct(Or);
  return e === null ? Br : $r(Number(e));
}
function jr(e, t) {
  try {
    Kd(e), Yd(t);
  } catch {
  }
}
function nt(e, t) {
  if (!(typeof window > "u") && ct(Mt) !== "off")
    try {
      Qd(e, t);
    } catch {
    }
}
const Qi = "nurb-theme", fl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Jd() {
  let e = null;
  try {
    e = localStorage.getItem(Qi);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Zi() {
  const e = Jd(), t = e === "dark" || e === "system" && !!fl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function m2(e) {
  try {
    e === "system" ? localStorage.removeItem(Qi) : localStorage.setItem(Qi, e);
  } catch {
  }
  Zi();
}
function g2() {
  Zi(), fl?.addEventListener("change", Zi);
}
const hl = () => document.documentElement.dataset.theme === "dark", ef = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, pl = () => pd(ef, hl, () => !1), H = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, J = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function y2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = B("idle"), o = V(null);
  $(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = Q(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Q(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!tf(l)) throw new Error("clipboard unavailable");
        nt("success"), t?.(l), s("copied");
      } catch (c) {
        nt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function tf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const nf = {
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
      children: nf[e]
    }
  );
}
const zr = Ft({});
function un(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const rf = typeof window < "u", en = rf ? It : $, dn = /* @__PURE__ */ Ft(null);
function _r(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function mt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Ve = (e, t, n) => n > t ? t : n < e ? e : n;
function Ji(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let yt = () => {
}, Ne = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (yt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Ji(t, n));
}, Ne = (e, t, n) => {
  if (!e)
    throw new Error(Ji(t, n));
});
const Ge = {}, Ur = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Wr = (e) => typeof e == "object" && e !== null, Hr = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function ml(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Le = /* @__NO_SIDE_EFFECTS__ */ (e) => e, fn = (...e) => e.reduce((t, n) => (i) => n(t(i))), Lt = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Hn {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return _r(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    mt(this.subscriptions, t);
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
const we = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ae = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, gl = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Ws = /* @__PURE__ */ new Set();
function li(e, t, n) {
  e || Ws.has(t) || (console.warn(Ji(t, n)), Ws.add(t));
}
const sf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, yl = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, of = 1e-7, af = 12;
function lf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = yl(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > of && ++a < af);
  return s;
}
// @__NO_SIDE_EFFECTS__
function hn(e, t, n, i) {
  if (e === t && n === i)
    return Le;
  const r = (o) => lf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : yl(r(o), t, i);
}
const xl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Gr = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), bl = /* @__PURE__ */ hn(0.33, 1.53, 0.69, 0.99), qr = /* @__PURE__ */ Gr(bl), vl = /* @__PURE__ */ xl(qr), wl = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * qr(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Kr = (e) => 1 - Math.sin(Math.acos(e)), kl = /* @__PURE__ */ Gr(Kr), Tl = /* @__PURE__ */ xl(Kr), cf = /* @__PURE__ */ hn(0.42, 0, 1, 1), uf = /* @__PURE__ */ hn(0, 0, 0.58, 1), Sl = /* @__PURE__ */ hn(0.42, 0, 0.58, 1), Al = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Cl(e, t) {
  return /* @__PURE__ */ Al(e) ? e[sf(0, e.length, t)] : e;
}
const Nl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Hs = {
  linear: Le,
  easeIn: cf,
  easeInOut: Sl,
  easeOut: uf,
  circIn: Kr,
  circInOut: Tl,
  circOut: kl,
  backIn: qr,
  backInOut: vl,
  backOut: bl,
  anticipate: wl
}, df = (e) => typeof e == "string", Gs = (e) => {
  if (/* @__PURE__ */ Nl(e)) {
    Ne(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ hn(t, n, i, r);
  } else if (df(e))
    return Ne(Hs[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Hs[e];
  return e;
}, kn = [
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
function ff(e) {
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
const hf = 40;
function Pl(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = kn.reduce((v, S) => (v[S] = ff(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: f, update: d, preRender: h, render: p, postRender: m } = s, g = () => {
    const v = Ge.useManualTiming, S = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, hf), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), f.process(r), d.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: kn.reduce((v, S) => {
    const N = s[S];
    return v[S] = (C, A = !1, P = !1) => (n || x(), N.schedule(C, A, P)), v;
  }, {}), cancel: (v) => {
    for (let S = 0; S < kn.length; S++)
      s[kn[S]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: K, cancel: qe, state: se, steps: ki } = /* @__PURE__ */ Pl(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Le, !0);
let Vn;
function pf() {
  Vn = void 0;
}
const fe = {
  now: () => (Vn === void 0 && fe.set(se.isProcessing || Ge.useManualTiming ? se.timestamp : performance.now()), Vn),
  set: (e) => {
    Vn = e, queueMicrotask(pf);
  }
}, Et = (e) => Math.round(e * 1e5) / 1e5, Ml = (e) => (t) => typeof t == "string" && t.startsWith(e), El = /* @__PURE__ */ Ml("--"), mf = /* @__PURE__ */ Ml("var(--"), Yr = (e) => mf(e) ? gf.test(e.split("/*")[0].trim()) : !1, gf = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function qs(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Ot = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, tn = {
  ...Ot,
  transform: (e) => Ve(0, 1, e)
}, Tn = {
  ...Ot,
  default: 1
}, Xr = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function yf(e) {
  return e == null;
}
const xf = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Qr = (e, t) => (n) => !!(typeof n == "string" && xf.test(n) && n.startsWith(e) || t && !yf(n) && Object.prototype.hasOwnProperty.call(n, t)), Dl = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Xr);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, bf = (e) => Ve(0, 255, e), Ti = {
  ...Ot,
  transform: (e) => Math.round(bf(e))
}, ut = {
  test: /* @__PURE__ */ Qr("rgb", "red"),
  parse: /* @__PURE__ */ Dl("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Ti.transform(e) + ", " + Ti.transform(t) + ", " + Ti.transform(n) + ", " + Et(tn.transform(i)) + ")"
};
function vf(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const er = {
  test: /* @__PURE__ */ Qr("#"),
  parse: vf,
  transform: ut.transform
}, pn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Ue = /* @__PURE__ */ pn("deg"), je = /* @__PURE__ */ pn("%"), O = /* @__PURE__ */ pn("px"), wf = /* @__PURE__ */ pn("vh"), kf = /* @__PURE__ */ pn("vw"), Ks = {
  ...je,
  parse: (e) => je.parse(e) / 100,
  transform: (e) => je.transform(e * 100)
}, St = {
  test: /* @__PURE__ */ Qr("hsl", "hue"),
  parse: /* @__PURE__ */ Dl("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + je.transform(Et(t)) + ", " + je.transform(Et(n)) + ", " + Et(tn.transform(i)) + ")"
}, oe = {
  test: (e) => ut.test(e) || er.test(e) || St.test(e),
  parse: (e) => ut.test(e) ? ut.parse(e) : St.test(e) ? St.parse(e) : er.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ut.transform(e) : St.transform(e),
  getAnimatableNone: (e) => {
    const t = oe.parse(e);
    return t.alpha = 0, oe.transform(t);
  }
}, Tf = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Rl = /* @__PURE__ */ new RegExp(Xr.source), Ll = /* @__PURE__ */ new RegExp(Tf.source, "i");
function Sf(e) {
  return isNaN(e) && typeof e == "string" && (Rl.test(e) || Ll.test(e));
}
const Vl = "number", Fl = "color", Af = "var", Cf = "var(", Ys = "${}", Nf = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Pf(e) {
  const t = e.toString();
  return Rl.test(t) || Ll.test(t);
}
function nn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Nf, (l) => (oe.test(l) ? (i.color.push(o), r.push(Fl), n.push(oe.parse(l))) : l.startsWith(Cf) ? (i.var.push(o), r.push(Af), n.push(l)) : (i.number.push(o), r.push(Vl), n.push(parseFloat(l))), ++o, Ys)).split(Ys);
  return { values: n, split: a, indexes: i, types: r };
}
function Mf(e) {
  return nn(e).values;
}
function Il({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Vl ? r += Et(i[o]) : s === Fl ? r += oe.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Ef(e) {
  return Il(nn(e));
}
const Df = (e) => typeof e == "number" ? 0 : oe.test(e) ? oe.getAnimatableNone(e) : e, Rf = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Df(e);
function Lf(e) {
  const t = nn(e);
  return Il(t)(t.values.map((i, r) => Rf(i, t.split[r])));
}
const Ce = {
  test: Sf,
  parse: Mf,
  createTransformer: Ef,
  getAnimatableNone: Lf
};
function Si(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Vf({ hue: e, saturation: t, lightness: n, alpha: i }) {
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
function Gn(e, t) {
  return (n) => n > 0 ? t : e;
}
const Y = (e, t, n) => e + (t - e) * n, Ai = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Ff = [er, ut, St], If = (e) => Ff.find((t) => t.test(e));
function Xs(e) {
  const t = If(e);
  if (!t)
    return yt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === St && (n = Vf(n)), n;
}
const Qs = (e, t) => {
  const n = Xs(e), i = Xs(t);
  if (!n || !i)
    return Gn(e, t);
  const r = { ...n };
  return (o) => (r.red = Ai(n.red, i.red, o), r.green = Ai(n.green, i.green, o), r.blue = Ai(n.blue, i.blue, o), r.alpha = Y(n.alpha, i.alpha, o), ut.transform(r));
}, tr = /* @__PURE__ */ new Set(["none", "hidden"]);
function Of(e, t) {
  return tr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Bf(e, t) {
  return (n) => Y(e, t, n);
}
function Zr(e) {
  return typeof e == "number" ? Bf : typeof e == "string" ? Yr(e) ? Gn : oe.test(e) ? Qs : zf : Array.isArray(e) ? Ol : typeof e == "object" ? oe.test(e) ? Qs : $f : Gn;
}
function Ol(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Zr(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function $f(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Zr(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function jf(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const zf = (e, t) => {
  const n = Ce.createTransformer(t), i = nn(e), r = nn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? tr.has(e) && !r.values.length || tr.has(t) && !i.values.length ? Of(e, t) : fn(Ol(jf(i, r), r.values), n) : (yt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Gn(e, t));
}, Zs = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function _f(e, t) {
  const n = Zs.exec(e);
  if (!n)
    return;
  const i = Zs.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Et(Y(o, s, a)) + r;
}
function Jr(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return Y(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = _f(e, t);
    if (r)
      return r;
  }
  return Zr(e)(e, t);
}
const Uf = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => K.update(t, n),
    stop: () => qe(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => se.isProcessing ? se.timestamp : fe.now()
  };
}, Bl = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, es = 2e4;
function ts(e, t = 50, n = es, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function $l(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ts(i), es);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ae(r)
  };
}
const ee = {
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
function nr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Wf = 12;
function Hf(e, t, n) {
  let i = n;
  for (let r = 1; r < Wf; r++)
    i = i - e(i) / t(i);
  return i;
}
const Ci = 1e-3;
function Gf({ duration: e = ee.duration, bounce: t = ee.bounce, velocity: n = ee.velocity, mass: i = ee.mass }) {
  let r, o;
  yt(e <= /* @__PURE__ */ we(ee.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Ve(ee.minDamping, ee.maxDamping, s), e = Ve(ee.minDuration, ee.maxDuration, /* @__PURE__ */ Ae(e)), s < 1 ? (r = (c) => {
    const f = c * s, d = f * e, h = f - n, p = nr(c, s), m = Math.exp(-d);
    return Ci - h / p * m;
  }, o = (c) => {
    const d = c * s * e, h = d * n + n, p = s * s * c * c * e, m = Math.exp(-d), g = nr(c * c, s);
    return (-r(c) + Ci > 0 ? -1 : 1) * ((h - p) * m) / g;
  }) : (r = (c) => {
    const f = Math.exp(-c * e), d = (c - n) * e + 1;
    return -Ci + f * d;
  }, o = (c) => {
    const f = Math.exp(-c * e), d = (n - c) * (e * e);
    return f * d;
  });
  const a = 5 / e, l = Hf(r, o, a);
  if (e = /* @__PURE__ */ we(e), isNaN(l))
    return {
      stiffness: ee.stiffness,
      damping: ee.damping,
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
const jl = ["duration", "bounce"], zl = ["stiffness", "damping", "mass"];
function qn(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function qf(e) {
  let t = {
    velocity: ee.velocity,
    stiffness: ee.stiffness,
    damping: ee.damping,
    mass: ee.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!qn(e, zl) && qn(e, jl))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Ve(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ee.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Gf({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ee.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function rn(e = ee.visualDuration, t = ee.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: f, isResolvedFromDuration: d } = qf({
    ...n,
    velocity: -/* @__PURE__ */ Ae(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Ae(Math.sqrt(s / l)), m = h * p, g = {
    target: r,
    delta: r - i,
    velocity: f || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const A = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (A ? ee.restSpeed.granular : ee.restSpeed.default), g.restDelta = n.restDelta || (A ? ee.restDelta.granular : ee.restDelta.default);
  };
  x();
  let b, w, v;
  if (h < 1) {
    const A = nr(p, h), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      P.A = (g.velocity + m * g.delta) / A, P.sinC = m * P.A + g.delta * A, P.cosC = m * g.delta - P.A * A;
    };
    const E = (k) => {
      k !== P.t && (P.t = k, P.env = Math.exp(-m * k), P.sin = Math.sin(A * k), P.cos = Math.cos(A * k));
    };
    b = (k) => (E(k), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), w = (k) => (E(k), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (h === 1) {
    b = (P) => g.target - Math.exp(-p * P) * (g.delta + (g.velocity + p * g.delta) * P);
    const A = { C: 0 };
    v = () => {
      A.C = g.velocity + p * g.delta;
    }, w = (P) => Math.exp(-p * P) * (p * A.C * P - g.velocity);
  } else {
    const A = p * Math.sqrt(h * h - 1);
    b = (E) => {
      const k = Math.exp(-m * E), j = Math.min(A * E, 300);
      return g.target - k * ((g.velocity + m * g.delta) * Math.sinh(j) + A * g.delta * Math.cosh(j)) / A;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      P.P = (g.velocity + m * g.delta) / A, P.sinh = m * P.P - g.delta * A, P.cosh = m * g.delta - P.P * A;
    }, w = (E) => {
      const k = Math.exp(-m * E), j = Math.min(A * E, 300);
      return k * (P.sinh * Math.sinh(j) + P.cosh * Math.cosh(j));
    };
  }
  v();
  const S = !qn(n, zl) && qn(n, jl), N = d && c || null, C = {
    calculatedDuration: N,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (A, P) => {
      g.target = A[A.length - 1], g.delta = g.target - A[0], g.velocity = S ? 0 : -/* @__PURE__ */ Ae(P), n.restSpeed && n.restDelta || x(), C.calculatedDuration = N, o.done = !1, v();
    },
    velocity: (A) => /* @__PURE__ */ we(w(A)),
    next: (A) => {
      const P = b(A);
      if (d)
        o.done = A >= c;
      else {
        const E = /* @__PURE__ */ we(w(A));
        o.done = Math.abs(E) <= g.restSpeed && Math.abs(g.target - P) <= g.restDelta;
      }
      return o.value = o.done ? g.target : P, o;
    },
    toString: () => {
      const A = Math.min(ts(C), es), P = Bl((E) => C.next(A * E).value, A, 30);
      return A + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return C;
}
rn.applyToOptions = (e) => {
  const t = $l(e, 100, rn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ we(t.duration), e.type = "keyframes", e;
};
function ir({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: f }) {
  const d = e[0], h = {
    done: !1,
    value: d
  }, p = (A) => A < a || A > l, m = (A) => a === void 0 ? l : l === void 0 || Math.abs(a - A) < Math.abs(l - A) ? a : l;
  let g = n * t;
  const x = d + g, b = s === void 0 ? x : s(x);
  b !== x && (g = b - d);
  const w = (A) => -g * Math.exp(-A / i), v = (A) => {
    const P = w(A);
    h.done = Math.abs(P) <= c, h.value = h.done ? b : b + P;
  };
  let S, N;
  const C = (A) => {
    p(h.value) && (S = A, N = rn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -w(A) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: f
    }));
  };
  return C(0), {
    calculatedDuration: null,
    next: (A) => {
      let P = !1;
      return !N && S === void 0 && (P = !0, v(A), C(A)), S !== void 0 && A >= S ? N.next(A - S) : (!P && v(A), h);
    }
  };
}
function Kf(e, t, n) {
  const i = [], r = n || Ge.mix || Jr, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Le : t;
      a = fn(l, a);
    }
    i.push(a);
  }
  return i;
}
function _l(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Ne(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Kf(t, i, r), l = a.length, c = (f) => {
    if (s && f < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(f < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ Lt(e[d], e[d + 1], f);
    return a[d](h);
  };
  return n ? (f) => c(Ve(e[0], e[o - 1], f)) : c;
}
function Ul(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Lt(0, t, i);
    e.push(Y(n, 1, r));
  }
}
function Wl(e) {
  const t = [0];
  return Ul(t, e.length - 1), t;
}
function Yf(e, t) {
  return e.map((n) => n * t);
}
function Xf(e, t) {
  return e.map(() => t || Sl).splice(0, e.length - 1);
}
function At({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Al(i) ? i.map(Gs) : Gs(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, f = l === c ? void 0 : (Ge.mix || Jr)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (o.value = f ? f(r(e > 0 ? Ve(0, 1, d / e) : 1)) : c, o.done = d >= e, o)
    };
  }
  const s = Yf(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Wl(t),
    e
  ), a = _l(s, t, {
    ease: Array.isArray(r) ? r : Xf(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Qf = 5;
function Zf(e, t, n) {
  const i = Math.max(t - Qf, 0);
  return /* @__PURE__ */ gl(n - e(i), t - i);
}
function Jf(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Zf((i) => e.next(i).value, t, e.next(t).value);
}
const eh = (e) => e !== null;
function ci(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(eh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const th = {
  decay: ir,
  inertia: ir,
  tween: At,
  keyframes: At,
  spring: rn
};
function Hl(e) {
  typeof e.type == "string" && (e.type = th[e.type]);
}
function Gl(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: fe.now(),
    frameTimestamp: se.timestamp,
    frameIsProcessing: se.isProcessing
  };
}
function ql(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Gl("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function nh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Gl("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ns {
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
const ih = (e) => e / 100;
class Kn extends ns {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== fe.now() && this.tick(fe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), ql(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Hl(t);
    const { type: n = At, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || At;
    process.env.NODE_ENV !== "production" && l !== At && Ne(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== At && typeof a[0] != "number" && (this.mixKeyframes = fn(ih, Jr(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = ts(c));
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
    const { delay: c = 0, keyframes: f, repeat: d, repeatType: h, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, S = i;
    if (d) {
      const P = Math.min(this.currentTime, r) / a;
      let E = Math.floor(P), k = P % 1;
      !k && P >= 1 && (k = 1), k === 1 && E--, E = Math.min(E, d + 1), E % 2 && (h === "reverse" ? (k = 1 - k, p && (k -= p / a)) : h === "mirror" && (S = s)), v = Ve(0, 1, k) * a;
    }
    let N;
    w ? (this.delayState.value = f[0], N = this.delayState) : N = S.next(v), o && !w && (N.value = o(N.value));
    let { done: C } = N;
    !w && l !== null && (C = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && C);
    return A && m !== ir && (N.value = ci(f, this.options, x, this.speed)), g && g(N.value), A && this.finish(), N;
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
    t = /* @__PURE__ */ we(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Jf(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(fe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ae(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Uf, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(fe.now()), this.holdTime = this.currentTime;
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
const rh = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function sh(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Xr) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = rh.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const oh = /\b([a-z-]*)\(.*?\)/gu, rr = {
  ...Ce,
  getAnimatableNone: (e) => {
    const t = e.match(oh);
    return t ? t.map(sh).join(" ") : e;
  }
}, sr = {
  ...Ce,
  getAnimatableNone: (e) => {
    const t = Ce.parse(e);
    return Ce.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Js = {
  ...Ot,
  transform: Math.round
}, or = {
  rotate: Ue,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Ue,
  rotateX: Ue,
  rotateY: Ue,
  rotateZ: Ue,
  scale: Tn,
  scaleX: Tn,
  scaleY: Tn,
  scaleZ: Tn,
  skew: Ue,
  skewX: Ue,
  skewY: Ue,
  distance: O,
  translateX: O,
  translateY: O,
  translateZ: O,
  x: O,
  y: O,
  z: O,
  perspective: O,
  transformPerspective: O,
  opacity: tn,
  originX: Ks,
  originY: Ks,
  originZ: O
}, ze = {
  // Border props
  borderWidth: O,
  borderTopWidth: O,
  borderRightWidth: O,
  borderBottomWidth: O,
  borderLeftWidth: O,
  borderRadius: O,
  borderTopLeftRadius: O,
  borderTopRightRadius: O,
  borderBottomRightRadius: O,
  borderBottomLeftRadius: O,
  // Positioning props
  width: O,
  maxWidth: O,
  height: O,
  maxHeight: O,
  top: O,
  right: O,
  bottom: O,
  left: O,
  inset: O,
  insetBlock: O,
  insetBlockStart: O,
  insetBlockEnd: O,
  insetInline: O,
  insetInlineStart: O,
  insetInlineEnd: O,
  // Spacing props
  padding: O,
  paddingTop: O,
  paddingRight: O,
  paddingBottom: O,
  paddingLeft: O,
  paddingBlock: O,
  paddingBlockStart: O,
  paddingBlockEnd: O,
  paddingInline: O,
  paddingInlineStart: O,
  paddingInlineEnd: O,
  margin: O,
  marginTop: O,
  marginRight: O,
  marginBottom: O,
  marginLeft: O,
  marginBlock: O,
  marginBlockStart: O,
  marginBlockEnd: O,
  marginInline: O,
  marginInlineStart: O,
  marginInlineEnd: O,
  // Typography
  fontSize: O,
  // Misc
  backgroundPositionX: O,
  backgroundPositionY: O,
  ...or,
  zIndex: Js,
  // SVG
  fillOpacity: tn,
  strokeOpacity: tn,
  numOctaves: Js
}, ah = {
  ...ze,
  // Color props
  color: oe,
  backgroundColor: oe,
  outlineColor: oe,
  fill: oe,
  stroke: oe,
  // Border props
  borderColor: oe,
  borderTopColor: oe,
  borderRightColor: oe,
  borderBottomColor: oe,
  borderLeftColor: oe,
  filter: rr,
  WebkitFilter: rr,
  mask: sr,
  WebkitMask: sr
}, Kl = (e) => ah[e], lh = /* @__PURE__ */ new Set([rr, sr]);
function is(e, t) {
  let n = Kl(e);
  return lh.has(n) || (n = Ce), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function ch(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const dt = (e) => e * 180 / Math.PI, ar = (e) => {
  const t = dt(Math.atan2(e[1], e[0]));
  return lr(t);
}, uh = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ar,
  rotateZ: ar,
  skewX: (e) => dt(Math.atan(e[1])),
  skewY: (e) => dt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, lr = (e) => (e = e % 360, e < 0 && (e += 360), e), eo = ar, to = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), no = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), dh = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: to,
  scaleY: no,
  scale: (e) => (to(e) + no(e)) / 2,
  rotateX: (e) => lr(dt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => lr(dt(Math.atan2(-e[2], e[0]))),
  rotateZ: eo,
  rotate: eo,
  skewX: (e) => dt(Math.atan(e[4])),
  skewY: (e) => dt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function cr(e) {
  return e.includes("scale") ? 1 : 0;
}
function ur(e, t) {
  if (!e || e === "none")
    return cr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = dh, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = uh, r = a;
  }
  if (!r)
    return cr(t);
  const o = i[t], s = r[1].split(",").map(fh);
  return typeof o == "function" ? o(s) : s[o];
}
const Yl = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ur(n, t);
};
function fh(e) {
  return parseFloat(e.trim());
}
const it = [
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
], Qe = /* @__PURE__ */ new Set([...it, "pathRotation"]), io = (e) => e === Ot || e === O, hh = /* @__PURE__ */ new Set(["x", "y", "z"]), ph = it.filter((e) => !hh.has(e));
function mh(e) {
  const t = [];
  return ph.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const gh = /* @__PURE__ */ new Set(["bottom", "right"]);
function ro(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const ft = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => ro(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => ro(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ur(e, "x"),
  y: ({ transform: e }) => ur(e, "y")
};
ft.translateX = ft.x;
ft.translateY = ft.y;
const ht = /* @__PURE__ */ new Set();
let dr = !1, fr = !1, hr = !1;
function Xl() {
  if (fr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    ht.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), gh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = mh(r);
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
  fr = !1, dr = !1, ht.forEach((e) => e.complete(hr)), ht.clear();
}
function Ql() {
  ht.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (fr = !0);
  });
}
function yh() {
  hr = !0, Ql(), Xl(), hr = !1;
}
function xh(e, t, n) {
  if (typeof e == "string") {
    if (Ur(e) || Hr(e))
      return parseFloat(e);
    if (!Ce.test(e) && Ce.test(n))
      return is(t, n);
  }
  return e ?? void 0;
}
class rs {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (ht.add(this), dr || (dr = !0, K.read(Ql), K.resolveKeyframes(Xl))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = xh(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    ch(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), ht.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (ht.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ss = (e) => e.startsWith("--");
function Zl(e, t, n) {
  ss(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const bh = {};
function Jl(e, t) {
  const n = /* @__PURE__ */ ml(e);
  return () => bh[t] ?? n();
}
const vh = /* @__PURE__ */ Jl(() => window.ScrollTimeline !== void 0, "scrollTimeline"), ec = /* @__PURE__ */ Jl(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Ht = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, so = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Ht([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Ht([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Ht([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Ht([0.33, 1.53, 0.69, 0.99])
};
function tc(e, t) {
  if (e)
    return typeof e == "function" ? ec() ? Bl(e, t) : "ease-out" : /* @__PURE__ */ Nl(e) ? Ht(e) : Array.isArray(e) ? e.map((n) => tc(n, t) || so.easeOut) : so[e];
}
function wh(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const f = {
    [t]: n
  };
  l && (f.offset = l);
  const d = tc(a, r);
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
function os(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function kh({ type: e, ...t }) {
  return os(e) && ec() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class nc extends ns {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Ne(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = kh(t);
    this.animation = wh(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const f = ci(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(f), Zl(n, i, f), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, ql(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ we(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && vh() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Le) : r(this);
  }
}
const ic = {
  anticipate: wl,
  backInOut: vl,
  circInOut: Tl
};
function Th(e) {
  return e in ic;
}
function Sh(e) {
  typeof e.ease == "string" && Th(e.ease) && (e.ease = ic[e.ease]);
}
const Ni = 10;
class Ah extends nc {
  constructor(t) {
    Sh(t), Hl(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Kn({
      ...s,
      autoplay: !1
    }), l = Math.max(Ni, fe.now() - this.startTime), c = Ve(0, Ni, l - Ni), f = a.sample(l).value, { name: d } = this.options;
    o && d && Zl(o, d, f), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, f, c), a.stop();
  }
}
const oo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ce.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Ch(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Nh(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = oo(r, t), a = oo(o, t);
  return !s || !a ? (s !== a && yt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Ch(e) || (n === "spring" || os(n)) && i;
}
function pr(e) {
  e.duration = 0, e.type = "keyframes";
}
const mr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Ph = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Mh(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Ph.test(e[t]))
      return !0;
  return !1;
}
const ao = /* @__PURE__ */ new Set([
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
]), Eh = /* @__PURE__ */ ml(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Dh(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(mr.has(n) || ao.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: f } = t.owner.getProps();
  return Eh() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (mr.has(n) || ao.has(n) && Mh(a)) && (n !== "transform" || !f) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Rh = 40;
class Lh extends ns {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = fe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || rs;
    this.keyframeResolver = new a(n, (l, c, f) => this.onKeyframesResolved(l, c, s, !f), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: f } = i;
    this.resolvedAt = fe.now();
    let d = !0;
    Nh(t, o, s, a) || (d = !1, (Ge.instantAnimations || !l) && f?.(ci(t, i, n)), t[0] = t[t.length - 1], pr(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Rh ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && Dh(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Ah(i);
      } catch {
        g = new Kn(i);
      }
    } else
      g = new Kn(i);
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
    return this._animation || (this.keyframeResolver?.resume(), yh()), this._animation;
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
class Vh {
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
    return lo(this.animations, "duration");
  }
  get iterationDuration() {
    return lo(this.animations, "iterationDuration");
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
function lo(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Fh extends Vh {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function rc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, f) => c.sortNodePosition(f)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const co = 30, Ih = (e) => !isNaN(parseFloat(e)), Gt = {
  current: void 0
};
class qt {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = fe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = fe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Ih(this.current));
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
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Hn())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Hn(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return Gt.current && Gt.current.push(this), this.current;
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
    const t = fe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > co)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, co);
    return /* @__PURE__ */ gl(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Ke(e, t) {
  return new qt(e, t);
}
function sc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function as(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? sc(n, e) : n;
}
const Oh = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Bh = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), $h = {
  type: "keyframes",
  duration: 0.8
}, jh = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, zh = (e, { keyframes: t }) => t.length > 2 ? $h : Qe.has(e) ? e.startsWith("scale") ? Bh(t[1]) : Oh : jh, _h = /* @__PURE__ */ new Set([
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
function Uh(e) {
  for (const t in e)
    if (!_h.has(t))
      return !0;
  return !1;
}
const ui = (e, t, n, i = {}, r, o) => (s) => {
  const a = as(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ we(l);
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
  Uh(a) || Object.assign(f, zh(e, f)), f.duration && (f.duration = /* @__PURE__ */ we(f.duration)), f.repeatDelay && (f.repeatDelay = /* @__PURE__ */ we(f.repeatDelay)), f.from !== void 0 && (f.keyframes[0] = f.from);
  let d = !1;
  if ((f.type === !1 || f.duration === 0 && !f.repeatDelay) && (pr(f), f.delay === 0 && (d = !0)), (Ge.instantAnimations || Ge.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, pr(f), f.delay = 0), f.allowFlatten = !a.type && !a.ease, d && !o && t.get() !== void 0) {
    const h = ci(f.keyframes, a);
    if (h !== void 0) {
      K.update(() => {
        f.onUpdate(h), f.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Kn(f) : new Lh(f);
}, Wh = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Hh(e) {
  const t = Wh.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Gh = 4;
function oc(e, t, n = 1) {
  Ne(n <= Gh, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Hh(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Ur(s) ? parseFloat(s) : s;
  }
  return Yr(r) ? oc(r, t, n + 1) : r;
}
function uo(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ls(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = uo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = uo(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function pt(e, t, n) {
  const i = e.getProps();
  return ls(i, t, n !== void 0 ? n : i.custom, e);
}
const cs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...it
]), gr = (e) => Array.isArray(e);
function qh(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Ke(n));
}
function Kh(e) {
  return gr(e) ? e[e.length - 1] || 0 : e;
}
function Yh(e, t) {
  const n = pt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Kh(o[s]);
    qh(e, s, a);
  }
}
const ae = (e) => !!(e && e.getVelocity);
function Xh(e) {
  return !!(ae(e) && e.add);
}
function yr(e, t) {
  const n = e.getValue("willChange");
  if (Xh(n))
    return n.add(t);
  if (!n && Ge.WillChange) {
    const i = new Ge.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function mn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Qh = "framerAppearId", ac = "data-" + mn(Qh);
function lc(e) {
  return e.props[ac];
}
const Zh = typeof window < "u";
function Jh({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function cc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? sc(o, l) : l;
  const c = o?.reduceMotion, f = o?.skipAnimations;
  i && (o = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), x = a[m];
    if (x === void 0 || h && Jh(h, m))
      continue;
    const b = {
      delay: n,
      ...as(o || {}, m)
    };
    f && (b.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === w && !b.velocity) {
      K.update(() => g.set(x));
      continue;
    }
    let v = !1;
    if (Zh && window.MotionHandoffAnimation) {
      const C = lc(e);
      if (C) {
        const A = window.MotionHandoffAnimation(C, m, K);
        A !== null && (b.startTime = A, v = !0);
      }
    }
    yr(e, m);
    const S = c ?? e.shouldReduceMotion;
    g.start(ui(m, g, x, S && cs.has(m) ? { type: !1 } : b, e, v));
    const N = g.animation;
    N && d.push(N);
  }
  if (s) {
    const m = () => K.update(() => {
      s && Yh(e, s);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function xr(e, t, n = {}) {
  const i = pt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(cc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: f, staggerDirection: d } = r;
    return ep(e, t, l, c, f, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function ep(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(xr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + rc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function tp(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => xr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = xr(e, t, n);
  else {
    const r = typeof t == "function" ? pt(e, t, n.custom) : t;
    i = Promise.all(cc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const np = {
  test: (e) => e === "auto",
  parse: (e) => e
}, ip = (e) => (t) => t.test(e), rp = [Ot, O, je, Ue, kf, wf, np], fo = (e) => rp.find(ip(e));
function sp(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Hr(e) : !0;
}
const op = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function ap(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !op.has(o) && Pf(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = is(n, r));
}
class uc extends rs {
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
      if (typeof d == "string" && (d = d.trim(), Yr(d))) {
        const h = oc(d, n.current);
        h !== void 0 && (t[f] = h), f === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !cs.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = fo(r), a = fo(o), l = qs(r), c = qs(o);
    if (l !== c && ft[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (io(s) && io(a))
        for (let f = 0; f < t.length; f++) {
          const d = t[f];
          typeof d == "string" && (t[f] = parseFloat(d));
        }
      else ft[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || sp(t[r])) && i.push(r);
    i.length && ap(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return ft[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const us = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], ds = [];
function lp(e) {
  Ne(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), dc(e), ds.unshift(e);
}
function dc(e) {
  mt(ds, e);
}
function cp(e) {
  return ds.find((t) => t.test(e));
}
function fc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const f = e(l), d = f.get();
    if (d !== void 0 && !f.isAnimating() && !Array.isArray(c) && c === d && !o) {
      K.update(() => f.set(c));
      continue;
    }
    f.start(ui(l, f, c, s && cs.has(l) ? { type: !1 } : n, i)), f.animation && r.push(f.animation);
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
function hc(e, t, n, i, r) {
  return fc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = up(l) ?? e.read(t, o, l), Ne(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Ke(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function up(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Dt(e) {
  return Wr(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Bt(e) {
  return Wr(e) && "ownerSVGElement" in e;
}
const Ye = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function fs(e, t, n) {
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
class dp {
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
function hs(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new dp(t);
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
const fp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ho = {};
function hp(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (ho[s] || (ho[s] = (fp[s] || s) + "(")) + Ye(a, or[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Ye(r, or.pathRotation) + ")"), t || "none";
}
const pp = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Pi = (e, t) => Ye(e.get(t)?.get(), ze[t]), ps = (e, t, n, i) => {
  let r, o;
  if (Qe.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => it.indexOf(a) - it.indexOf(l)));
    }
    t.get("transform") || (!Dt(e) && !t.get("transformBox") && ps(e, t, "transformBox", new qt("fill-box")), t.set("transform", new qt("none"), () => {
      e.style.transform = hp(t);
    })), o = t.get("transform");
  } else pp.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new qt(""), () => {
    const s = Pi(t, "originX") ?? "50%", a = Pi(t, "originY") ?? "50%", l = Pi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : ss(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Ye(i.get(), ze[n]);
  };
  return t.set(n, i, r, o);
}, mp = (e) => Dt(e) || Bt(e), pc = (e, t) => {
  if (Qe.has(t))
    return Yl(e, t);
  const n = getComputedStyle(e), i = ss(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, gp = /* @__PURE__ */ hs(ps, {
  test: mp,
  read: pc
}), yp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, xp = it.length;
function bp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < xp; s++) {
    const a = it[s], l = e[a];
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
      const f = Ye(l, ze[a]);
      if (!c) {
        r = !1;
        const d = yp[a] || a;
        i += `${d}(${f}) `;
      }
      n && (t[a] = f);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Ye(o, ze.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function ms(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Qe.has(l)) {
      s = !0;
      continue;
    } else if (El(l)) {
      r[l] = c;
      continue;
    } else {
      const f = Ye(c, ze[l]);
      l.startsWith("origin") ? (a = !0, o[l] = f) : i[l] = f;
    }
  }
  if (t.transform || (s || n ? i.transform = bp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: f = 0 } = o;
    i.transformOrigin = `${l} ${c} ${f}`;
  }
}
const vp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, wp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function kp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? vp : wp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const gs = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function mc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, f) {
  if (ms(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: h } = e;
  for (const p of gs)
    d[p] !== void 0 && (h[p] = d[p], delete d[p]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = f?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && kp(d, r, o, s, !1);
}
function Tp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const po = (e, t, n, i, r = n) => {
  const o = Tp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = mn(r));
  const s = ze[n] || ze[r], a = o ? () => {
    e[r] = Ye(i.get(), ze[n]);
  } : () => {
    const l = Ye(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Sp(e, t, n, i) {
  return K.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new qt("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Ap = (e, t, n, i) => n.startsWith("path") ? Sp(e, t, n, i) : n.startsWith("attr") ? po(e, t, n, i, gc(n)) : (n in e.style ? ps : po)(e, t, n, i), Cp = (e, t) => Qe.has(t) ? ze[t]?.default || 0 : gs.includes(t) ? pc(e, t) : (t = gc(t), e.getAttribute(mn(t)) ?? e.getAttribute(t) ?? void 0), Np = /* @__PURE__ */ hs(Ap, {
  test: Bt,
  read: Cp
});
function gc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function yc({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Pp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Mp(e, t) {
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
function Mi(e) {
  return e === void 0 || e === 1;
}
function br({ scale: e, scaleX: t, scaleY: n }) {
  return !Mi(e) || !Mi(t) || !Mi(n);
}
function lt(e) {
  return br(e) || xc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function xc(e) {
  return mo(e.x) || mo(e.y);
}
function mo(e) {
  return e && e !== "0%";
}
function Yn(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function go(e, t, n, i, r) {
  return r !== void 0 && (e = Yn(e, r, i)), Yn(e, n, i) + t;
}
function vr(e, t = 0, n = 1, i, r) {
  e.min = go(e.min, t, n, i, r), e.max = go(e.max, t, n, i, r);
}
function bc(e, { x: t, y: n }) {
  vr(e.x, t.translate, t.scale, t.originPoint), vr(e.y, n.translate, n.scale, n.originPoint);
}
const yo = 0.999999999999, xo = 1.0000000000001;
function Ep(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (Be(e.x, -o.scroll.offset.x), Be(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, bc(e, s)), i && lt(o.latestValues) && Fn(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < xo && t.x > yo && (t.x = 1), t.y < xo && t.y > yo && (t.y = 1);
}
function Be(e, t) {
  e.min += t, e.max += t;
}
function bo(e, t, n, i, r = 0.5) {
  const o = Y(e.min, e.max, r);
  vr(e, t, n, o, i);
}
function vo(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Fn(e, t, n) {
  const i = n ?? e;
  bo(e.x, vo(t.x, i.x), t.scaleX, t.scale, t.originX), bo(e.y, vo(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function ys(e, t) {
  return yc(Mp(e.getBoundingClientRect(), t));
}
function Dp(e, t, n) {
  const i = ys(e, n), { scroll: r } = t;
  return r && (Be(i.x, r.offset.x), Be(i.y, r.offset.y)), i;
}
const Rp = {}, Lp = (e) => Bt(e) ? Np : gp;
class Vp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = uc;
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
    return ys(this.current);
  }
  getProps() {
    return Rp;
  }
}
function Fp(e, t, n, i) {
  if (i)
    return fc((o) => i.getValue(o, null), t, n, i);
  const r = Lp(e);
  return hc(r, e, t, n, new Vp(r, e));
}
const Ip = /* @__PURE__ */ hs((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Wr(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: xs } = /* @__PURE__ */ Pl(queueMicrotask, !1), Re = {
  x: !1,
  y: !1
};
function vc() {
  return Re.x || Re.y;
}
function Op(e) {
  return e === "x" || e === "y" ? Re[e] ? null : (Re[e] = !0, () => {
    Re[e] = !1;
  }) : Re.x || Re.y ? null : (Re.x = Re.y = !0, () => {
    Re.x = Re.y = !1;
  });
}
function wc(e, t) {
  const n = fs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Bp(e) {
  return !(e.pointerType === "touch" || vc());
}
function $p(e, t, n = {}) {
  const [i, r, o] = wc(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const f = () => {
      s.removeEventListener("pointerleave", m);
    }, d = (x) => {
      c && (c(x), c = void 0), f();
    }, h = (x) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(x));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(x);
      }
    }, g = (x) => {
      if (!Bp(x))
        return;
      l = !1;
      const b = t(s, x);
      typeof b == "function" && (c = b, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const kc = (e, t) => t ? e === t ? !0 : kc(e, t.parentElement) : !1, bs = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, jp = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function zp(e) {
  return jp.has(e.tagName) || e.isContentEditable === !0;
}
const _p = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Up(e) {
  return _p.has(e.tagName) || e.isContentEditable === !0;
}
const In = /* @__PURE__ */ new WeakSet();
function wo(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Ei(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Wp = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = wo(() => {
    if (In.has(n))
      return;
    Ei(n, "down");
    const r = wo(() => {
      Ei(n, "up");
    }), o = () => Ei(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ko(e) {
  return bs(e) && !vc();
}
const To = /* @__PURE__ */ new WeakSet();
function Hp(e, t, n = {}) {
  const [i, r, o] = wc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!ko(a) || To.has(a))
      return;
    In.add(l), n.stopPropagation && To.add(a);
    const c = t(l, a), f = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", h, f), window.removeEventListener("pointercancel", p, f), In.has(l) && In.delete(l), ko(m) && typeof c == "function" && c(m, { success: g });
    }, h = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || kc(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", h, f), window.addEventListener("pointercancel", p, f);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Dt(a) && (a.addEventListener("focus", (c) => Wp(c, r)), !zp(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const On = /* @__PURE__ */ new WeakMap();
let Bn;
const Tc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Bt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Gp = /* @__PURE__ */ Tc("inline", "width", "offsetWidth"), qp = /* @__PURE__ */ Tc("block", "height", "offsetHeight");
function Kp({ target: e, borderBoxSize: t }) {
  On.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Gp(e, t);
      },
      get height() {
        return qp(e, t);
      }
    });
  });
}
function Yp(e) {
  e.forEach(Kp);
}
function Xp() {
  typeof ResizeObserver > "u" || (Bn = new ResizeObserver(Yp));
}
function Qp(e, t) {
  Bn || Xp();
  const n = fs(e);
  return n.forEach((i) => {
    let r = On.get(i);
    r || (r = /* @__PURE__ */ new Set(), On.set(i, r)), r.add(t), Bn?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = On.get(i);
      r?.delete(t), r?.size || Bn?.unobserve(i);
    });
  };
}
const $n = /* @__PURE__ */ new Set();
let Ct;
function Zp() {
  Ct = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    $n.forEach((t) => t(e));
  }, window.addEventListener("resize", Ct);
}
function Jp(e) {
  return $n.add(e), Ct || Zp(), () => {
    $n.delete(e), !$n.size && typeof Ct == "function" && (window.removeEventListener("resize", Ct), Ct = void 0);
  };
}
function So(e, t) {
  return typeof e == "function" ? Jp(e) : Qp(e, t);
}
function em(e) {
  return Bt(e) && e.tagName === "svg";
}
function tm(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = _l(r, o, s);
  return t ? a(i) : a;
}
const Ao = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Nt = () => ({
  x: Ao(),
  y: Ao()
}), Co = () => ({ min: 0, max: 0 }), re = () => ({
  x: Co(),
  y: Co()
}), Sc = /* @__PURE__ */ new WeakMap();
function di(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function sn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const vs = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Xn = ["initial", ...vs];
function fi(e) {
  if (di(e.animate))
    return !0;
  for (let t = 0; t < Xn.length; t++)
    if (sn(e[Xn[t]]))
      return !0;
  return !1;
}
function Ac(e) {
  return !!(fi(e) || e.variants);
}
function nm(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ae(r))
      e.addValue(i, r);
    else if (ae(o))
      e.addValue(i, Ke(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Ke(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Qn = { current: null }, ws = { current: !1 }, im = typeof window < "u";
function Cc() {
  if (ws.current = !0, !!im)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Qn.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Qn.current = !1;
}
const No = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Zn = {};
function Nc(e) {
  Zn = e;
}
function rm() {
  return Zn;
}
class sm {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = rs, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = fe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, K.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: f } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = f, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = fi(n), this.isVariantNode = Ac(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && ae(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Sc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (ws.current || Cc(), this.shouldReduceMotion = Qn.current), process.env.NODE_ENV !== "production" && li(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), qe(this.notifyUpdate), qe(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && mr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: f } = n.accelerate, d = new nc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ we(f)
      }), h = s(d);
      this.valueSubscriptions.set(t, () => {
        h(), d.cancel();
      });
      return;
    }
    const i = Qe.has(t);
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
    for (t in Zn) {
      const n = Zn[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : re();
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
    for (let i = 0; i < No.length; i++) {
      const r = No[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = nm(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Ke(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Ur(i) || Hr(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ce.test(i) && Ce.test(n) && (i = is(t, n))
    ), this.setBaseTarget(t, ae(i) ? i.get() : i)), ae(i) ? i.get() : i;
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
      const o = ls(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ae(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Hn()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    xs.render(this.render);
  }
}
class Pc extends sm {
  constructor() {
    super(...arguments), this.KeyframeResolver = uc;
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
    ae(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class st {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Mc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Po(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const jt = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (O.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Po(e, t.target.x), i = Po(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, om = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ce.parse(e);
    if (r.length > 5)
      return i;
    const o = Ce.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = Y(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, wr = {
  borderRadius: {
    ...jt,
    applyTo: [...us]
  },
  borderTopLeftRadius: jt,
  borderTopRightRadius: jt,
  borderBottomLeftRadius: jt,
  borderBottomRightRadius: jt,
  boxShadow: om
};
function Ec(e, { layout: t, layoutId: n }) {
  return Qe.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!wr[e] || e === "opacity");
}
function ks(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ae(i[s]) || r && ae(r[s]) || Ec(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function am(e) {
  return window.getComputedStyle(e);
}
class lm extends Pc {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Mc;
  }
  mount(t) {
    Ne(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Qe.has(n))
      return this.projection?.isProjecting ? cr(n) : Yl(t, n);
    {
      const i = am(t), r = (El(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return ys(t, n);
  }
  build(t, n, i) {
    ms(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ks(t, n, i);
  }
}
const Dc = /* @__PURE__ */ new Set([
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
]), Rc = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function cm(e, t, n, i) {
  Mc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Dc.has(r) ? r : mn(r), t.attrs[r]);
}
function Lc(e, t, n) {
  const i = ks(e, t, n);
  for (const r in e)
    if (ae(e[r]) || ae(t[r])) {
      const o = it.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class um extends Pc {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = re;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Qe.has(n)) {
      const i = Kl(n);
      return i && i.default || 0;
    }
    if (gs.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Dc.has(n) ? n : mn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Lc(t, n, i);
  }
  build(t, n, i) {
    mc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    cm(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Rc(t.tagName), super.mount(t);
  }
}
const dm = Xn.length;
function Vc(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Vc(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < dm; n++) {
    const i = Xn[n], r = e.props[i];
    (sn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Fc(e, t) {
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
const fm = [...vs].reverse(), hm = vs.length;
function pm(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => tp(e, n, i)));
}
function mm(e) {
  let t = pm(e), n = Mo(), i = !0, r = !1;
  const o = (c) => (f, d) => {
    const h = pt(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...g } = h;
      f = { ...f, ...g, ...m };
    }
    return f;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: f } = e, d = Vc(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let b = 0; b < hm; b++) {
      const w = fm[b], v = n[w], S = f[w] !== void 0 ? f[w] : d[w], N = sn(S), C = w === c ? v.isActive : null;
      C === !1 && (g = b);
      let A = S === d[w] && S !== f[w] && N;
      if (A && (i || r) && e.manuallyAnimateOnMount && (A = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && C === null || // If we didn't and don't have any defined prop for this animation type
      !S && !v.prevProp || // Or if the prop doesn't define an animation
      di(S) || typeof S == "boolean")
        continue;
      if (w === "exit" && v.isActive && C !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const P = gm(v.prevProp, S);
      let E = P || // If we're making this variant active, we want to always make it active
      w === c && v.isActive && !A && N || // If we removed a higher-priority variant (i is in reverse order)
      b > g && N, k = !1;
      const j = Array.isArray(S) ? S : [S];
      let D = j.reduce(o(w), {});
      C === !1 && (D = {});
      const { prevResolvedValues: G = {} } = v, he = {
        ...G,
        ...D
      }, Me = (L) => {
        E = !0, p.has(L) && (k = !0, p.delete(L)), v.needsAnimating[L] = !0;
        const I = e.getValue(L);
        I && (I.liveStyle = !1);
      };
      for (const L in he) {
        const I = D[L], U = G[L];
        if (m.hasOwnProperty(L))
          continue;
        let W = !1;
        gr(I) && gr(U) ? W = !Fc(I, U) || P : W = I !== U, W ? I != null ? Me(L) : p.add(L) : I !== void 0 && p.has(L) ? Me(L) : v.protectedKeys[L] = !0;
      }
      v.prevProp = S, v.prevResolvedValues = D, v.isActive && (m = { ...m, ...D }), (i || r) && e.blockInitialAnimation && (E = !1);
      const ge = A && P;
      E && (!ge || k) && h.push(...j.map((L) => {
        const I = { type: w };
        if (typeof L == "string" && (i || r) && !ge && e.manuallyAnimateOnMount && e.parent) {
          const { parent: U } = e, W = pt(U, L);
          if (U.enteringChildren && W) {
            const { delayChildren: R } = W.transition || {};
            I.delay = rc(U.enteringChildren, e, R);
          }
        }
        return {
          animation: L,
          options: I
        };
      }));
    }
    if (p.size) {
      const b = {};
      if (typeof f.initial != "boolean") {
        const w = pt(e, Array.isArray(f.initial) ? f.initial[0] : f.initial);
        w && w.transition && (b.transition = w.transition);
      }
      p.forEach((w) => {
        const v = e.getBaseTarget(w), S = e.getValue(w);
        S && (S.liveStyle = !0), b[w] = v ?? null;
      }), h.push({ animation: b });
    }
    let x = !!h.length;
    return i && (f.initial === !1 || f.initial === f.animate) && !e.manuallyAnimateOnMount && (x = !1), i = !1, r = !1, x ? t(h) : Promise.resolve();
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
      n = Mo(), r = !0;
    }
  };
}
function gm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Fc(t, e) : !1;
}
function ot(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Mo() {
  return {
    animate: ot(!0),
    whileInView: ot(),
    whileHover: ot(),
    whileTap: ot(),
    whileDrag: ot(),
    whileFocus: ot(),
    exit: ot()
  };
}
function kr(e, t) {
  e.min = t.min, e.max = t.max;
}
function De(e, t) {
  kr(e.x, t.x), kr(e.y, t.y);
}
function Eo(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Ic = 1e-4, ym = 1 - Ic, xm = 1 + Ic, Oc = 0.01, bm = 0 - Oc, vm = 0 + Oc;
function pe(e) {
  return e.max - e.min;
}
function wm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Do(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = Y(t.min, t.max, e.origin), e.scale = pe(n) / pe(t), e.translate = Y(n.min, n.max, e.origin) - e.originPoint, (e.scale >= ym && e.scale <= xm || isNaN(e.scale)) && (e.scale = 1), (e.translate >= bm && e.translate <= vm || isNaN(e.translate)) && (e.translate = 0);
}
function Kt(e, t, n, i) {
  Do(e.x, t.x, n.x, i ? i.originX : void 0), Do(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Ro(e, t, n, i = 0) {
  const r = i ? Y(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + pe(t);
}
function km(e, t, n, i) {
  Ro(e.x, t.x, n.x, i?.x), Ro(e.y, t.y, n.y, i?.y);
}
function Lo(e, t, n, i = 0) {
  const r = i ? Y(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + pe(t);
}
function Jn(e, t, n, i) {
  Lo(e.x, t.x, n.x, i?.x), Lo(e.y, t.y, n.y, i?.y);
}
function Vo(e, t, n, i, r) {
  return e -= t, e = Yn(e, 1 / n, i), r !== void 0 && (e = Yn(e, 1 / r, i)), e;
}
function Tm(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (je.test(t) && (t = parseFloat(t), t = Y(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = Y(o.min, o.max, i);
  e === o && (a -= t), e.min = Vo(e.min, t, n, a, r), e.max = Vo(e.max, t, n, a, r);
}
function Fo(e, t, [n, i, r], o, s) {
  Tm(e, t[n], t[i], t[r], t.scale, o, s);
}
const Sm = ["x", "scaleX", "originX"], Am = ["y", "scaleY", "originY"];
function Io(e, t, n, i) {
  Fo(e.x, t, Sm, n ? n.x : void 0, i ? i.x : void 0), Fo(e.y, t, Am, n ? n.y : void 0, i ? i.y : void 0);
}
function Oo(e) {
  return e.translate === 0 && e.scale === 1;
}
function Bc(e) {
  return Oo(e.x) && Oo(e.y);
}
function Bo(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Cm(e, t) {
  return Bo(e.x, t.x) && Bo(e.y, t.y);
}
function $o(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function $c(e, t) {
  return $o(e.x, t.x) && $o(e.y, t.y);
}
function jo(e) {
  return pe(e.x) / pe(e.y);
}
function zo(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Oe(e) {
  return [e("x"), e("y")];
}
function Nm(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: f, pathRotation: d, rotateX: h, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), f && (i += `rotate(${f}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Pm = us.length, _o = (e) => typeof e == "string" ? parseFloat(e) : e, Uo = (e) => typeof e == "number" || O.test(e);
function Mm(e, t, n, i, r, o) {
  r ? (e.opacity = Y(0, n.opacity ?? 1, Em(i)), e.opacityExit = Y(t.opacity ?? 1, 0, Dm(i))) : o && (e.opacity = Y(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Pm; s++) {
    const a = us[s];
    let l = Wo(t, a), c = Wo(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Uo(l) === Uo(c) ? (e[a] = Math.max(Y(_o(l), _o(c), i), 0), (je.test(c) || je.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = Y(t.rotate || 0, n.rotate || 0, i));
}
function Wo(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Em = /* @__PURE__ */ jc(0, 0.5, kl), Dm = /* @__PURE__ */ jc(0.5, 0.95, Le);
function jc(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Lt(e, t, i));
}
function zc(e, t, n) {
  const i = ae(e) ? e : Ke(e);
  return i.start(ui("", i, t, n)), i.animation;
}
function on(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Rm = (e, t) => e.depth - t.depth;
class Lm {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    _r(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    mt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Rm), this.isDirty = !1, this.children.forEach(t);
  }
}
function Vm(e, t) {
  const n = fe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (qe(i), e(o - t));
  };
  return K.setup(i, !0), () => qe(i);
}
function jn(e) {
  return ae(e) ? e.get() : e;
}
class Fm {
  constructor() {
    this.members = [];
  }
  add(t) {
    _r(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (mt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (mt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const zn = {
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
}, Di = ["", "X", "Y", "Z"], Im = 1e3;
let Om = 0;
function Ri(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function _c(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = lc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", K, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && _c(i);
}
function Uc({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Om++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(jm), this.nodes.forEach(Gm), this.nodes.forEach(qm), this.nodes.forEach(zm);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Lm());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Hn()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = Bt(s) && !em(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let f, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        K.read(() => {
          d = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, f && f(), f = Vm(h, 250), zn.hasAnimatedSinceResize && (zn.hasAnimatedSinceResize = !1, this.nodes.forEach(qo)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: f, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Zm, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !$c(this.targetLayout, p), w = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || w || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...as(m, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(f, w, v.path);
        } else
          d || qo(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), qe(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Km), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && _c(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Um), this.nodes.forEach(Ho);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Go);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Wm), this.nodes.forEach(Hm), this.nodes.forEach(Bm), this.nodes.forEach($m)) : this.nodes.forEach(Go), this.clearAllSnapshots();
      const a = fe.now();
      se.delta = Ve(0, 1e3 / 60, a - se.timestamp), se.timestamp = a, se.isProcessing = !0, ki.update.process(se), ki.preRender.process(se), ki.render.process(se), se.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, xs.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(_m), this.sharedNodes.forEach(Ym);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !pe(this.snapshot.measuredBox.x) && !pe(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = re()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Bc(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, f = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || lt(this.latestValues) || f) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Jm(l), {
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
        return re();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(eg))) {
        const { scroll: c } = this.root;
        c && (Be(a.x, c.offset.x), Be(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = re();
      if (De(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: f, options: d } = c;
        c !== this.root && f && d.layoutScroll && (f.wasRoot && De(a, s), Be(a.x, f.offset.x), Be(a.y, f.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || re();
      De(c, s);
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (Be(c.x, -d.scroll.offset.x), Be(c.y, -d.scroll.offset.y)), lt(d.latestValues) && Fn(c, d.latestValues, d.layout?.layoutBox);
      }
      return lt(this.latestValues) && Fn(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = re();
      De(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!lt(c.latestValues))
          continue;
        let f;
        c.instance && (br(c.latestValues) && c.updateSnapshot(), f = re(), De(f, c.measurePageBox())), Io(a, c.latestValues, c.snapshot?.layoutBox, f);
      }
      return lt(this.latestValues) && Io(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== se.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = se.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = re(), this.targetWithTransforms = re()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), km(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : De(this.target, this.layout.layoutBox), bc(this.target, this.targetDelta)) : De(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || br(this.parent.latestValues) || xc(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = re(), this.relativeTargetOrigin = re(), Jn(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), De(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === se.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: f } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || f))
        return;
      De(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      Ep(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = re());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Eo(this.prevProjectionDelta.x, this.projectionDelta.x), Eo(this.prevProjectionDelta.y, this.projectionDelta.y)), Kt(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !zo(this.projectionDelta.x, this.prevProjectionDelta.x) || !zo(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Nt(), this.projectionDelta = Nt(), this.projectionDeltaWithTransform = Nt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, f = c ? c.latestValues : {}, d = { ...this.latestValues }, h = Nt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = re(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = m !== g, b = this.getStack(), w = !b || b.members.length <= 1, v = !!(x && !w && this.options.crossfade === !0 && !this.path.some(Qm));
      this.animationProgress = 0;
      let S;
      const N = l?.interpolateProjection(s);
      this.mixTargetDelta = (C) => {
        const A = C / 1e3, P = N?.(A);
        P ? (h.x.translate = P.x, h.x.scale = Y(s.x.scale, 1, A), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = P.y, h.y.scale = Y(s.y.scale, 1, A), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Ko(h.x, s.x, A), Ko(h.y, s.y, A)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Jn(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Xm(this.relativeTarget, this.relativeTargetOrigin, p, A), S && Cm(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = re()), De(S, this.relativeTarget)), x && (this.animationValues = d, Mm(d, f, this.latestValues, A, v, w)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = A;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (qe(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = K.update(() => {
        zn.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Ke(0)), this.motionValue.jump(0, !1), this.currentAnimation = zc(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), nh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Im), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: f } = s;
      if (!(!a || !f || !l)) {
        if (this !== s && this.layout && l && Wc(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          f = this.target || re();
          const d = pe(this.layout.layoutBox.x);
          f.x.min = s.target.x.min, f.x.max = f.x.min + d;
          const h = pe(this.layout.layoutBox.y);
          f.y.min = s.target.y.min, f.y.max = f.y.min + h;
        }
        De(a, f), Fn(a, c), Kt(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Fm()), this.sharedNodes.get(s).add(a);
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
      l.z && Ri("z", s, c, this.animationValues);
      for (let f = 0; f < Di.length; f++)
        Ri(`rotate${Di[f]}`, s, c, this.animationValues), Ri(`skew${Di[f]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = jn(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = jn(a?.pointerEvents) || ""), this.hasProjected && !lt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const f = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Nm(this.projectionDeltaWithTransform, this.treeScale, f);
      l && (d = l(f, d)), s.transform = d;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? f.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : f.opacityExit : s.opacity = c === this ? f.opacity !== void 0 ? f.opacity : "" : f.opacityExit !== void 0 ? f.opacityExit : 0;
      for (const m in wr) {
        if (f[m] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: b } = wr[m], w = d === "none" ? f[m] : g(f[m], c);
        if (x) {
          const v = x.length;
          for (let S = 0; S < v; S++)
            s[x[S]] = w;
        } else
          b ? this.options.visualElement.renderState.vars[m] = w : s[m] = w;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? jn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Ho), this.root.sharedNodes.clear();
    }
  };
}
function Bm(e) {
  e.updateLayout();
}
function $m(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Oe((f) => {
        const d = o ? t.measuredBox[f] : t.layoutBox[f], h = pe(d);
        d.min = n[f].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const f = r === "x" ? "y" : "x";
      kr(o ? t.measuredBox[f] : t.layoutBox[f], n[f]);
    } else Wc(r, t.layoutBox, n) && Oe((f) => {
      const d = o ? t.measuredBox[f] : t.layoutBox[f], h = pe(n[f]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[f].max = e.relativeTarget[f].min + h);
    });
    const s = Nt();
    Kt(s, n, t.layoutBox);
    const a = Nt();
    o ? Kt(a, e.applyTransform(i, !0), t.measuredBox) : Kt(a, n, t.layoutBox);
    const l = !Bc(s);
    let c = !1;
    if (!e.resumeFrom) {
      const f = e.getClosestProjectingParent();
      if (f && !f.resumeFrom) {
        const { snapshot: d, layout: h } = f;
        if (d && h) {
          const p = e.options.layoutAnchor || void 0, m = re();
          Jn(m, t.layoutBox, d.layoutBox, p);
          const g = re();
          Jn(g, n, h.layoutBox, p), $c(m, g) || (c = !0), f.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = f);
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
function jm(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function zm(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function _m(e) {
  e.clearSnapshot();
}
function Ho(e) {
  e.clearMeasurements();
}
function Um(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Go(e) {
  e.isLayoutDirty = !1;
}
function Wm(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Hm(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function qo(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Gm(e) {
  e.resolveTargetDelta();
}
function qm(e) {
  e.calcProjection();
}
function Km(e) {
  e.resetSkewAndRotation();
}
function Ym(e) {
  e.removeLeadSnapshot();
}
function Ko(e, t, n) {
  e.translate = Y(t.translate, 0, n), e.scale = Y(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Yo(e, t, n, i) {
  e.min = Y(t.min, n.min, i), e.max = Y(t.max, n.max, i);
}
function Xm(e, t, n, i) {
  Yo(e.x, t.x, n.x, i), Yo(e.y, t.y, n.y, i);
}
function Qm(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Zm = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Xo = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Qo = Xo("applewebkit/") && !Xo("chrome/") ? Math.round : Le;
function Zo(e) {
  e.min = Qo(e.min), e.max = Qo(e.max);
}
function Jm(e) {
  Zo(e.x), Zo(e.y);
}
function Wc(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !wm(jo(t), jo(n), 0.2);
}
function eg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const tg = Uc({
  attachResizeListener: (e, t) => on(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Li = {
  current: void 0
}, Hc = Uc({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Li.current) {
      const e = new tg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Li.current = e;
    }
    return Li.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), hi = Ft({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Jo(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function ng(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Jo(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Jo(e[r], null);
        }
      };
  };
}
function ig(...e) {
  return si.useCallback(ng(...e), e);
}
class rg extends si.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Dt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Dt(i) && i.offsetWidth || 0, o = Dt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function sg({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Pe(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ue(hi), f = o !== !1 ? e.props?.ref ?? e?.ref : void 0, d = ig(a, f);
  return Dr(() => {
    const { width: h, height: p, top: m, left: g, right: x, bottom: b, direction: w } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const v = w === "rtl", S = n === "left" ? v ? `right: ${x}` : `left: ${g}` : v ? `left: ${g}` : `right: ${x}`, N = i === "bottom" ? `bottom: ${b}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const C = document.createElement("style");
    c && (C.nonce = c);
    const A = r ?? document.head;
    return A.appendChild(C), C.sheet && C.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${N}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), A.contains(C) && A.removeChild(C);
    };
  }, [t]), u(rg, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : si.cloneElement(e, { ref: d }) });
}
const og = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const f = un(ag), d = Pe(), h = V(n), p = V(i);
  en(() => {
    h.current = n, p.current = i;
  });
  let m = !0, g = de(() => (m = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (x) => {
      f.set(x, !0);
      for (const b of f.values())
        if (!b)
          return;
      i && i();
    },
    register: (x) => (f.set(x, !1), () => {
      f.delete(x), !h.current && !f.size && p.current?.();
    })
  }), [n, f, i]);
  return o && m && (g = { ...g }), de(() => {
    f.forEach((x, b) => f.set(b, !1));
  }, [n]), si.useEffect(() => {
    !n && !f.size && i && i();
  }, [n]), e = u(sg, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(dn.Provider, { value: g, children: e });
};
function ag() {
  return /* @__PURE__ */ new Map();
}
function Gc(e = !0) {
  const t = ue(dn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Pe();
  $(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = Q(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function lg() {
  return cg(ue(dn));
}
function cg(e) {
  return e === null ? !0 : e.isPresent;
}
const Sn = (e) => e.key || "";
function ea(e) {
  const t = [];
  return md.forEach(e, (n) => {
    gd(n) && t.push(n);
  }), t;
}
const me = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [f, d] = Gc(s), h = de(() => ea(e), [e]), p = s && !f ? [] : h.map(Sn), m = V(!0), g = V(h), x = un(() => /* @__PURE__ */ new Map()), b = V(/* @__PURE__ */ new Set()), [w, v] = B(h), [S, N] = B(h);
  en(() => {
    s && !f && !S.length && d?.();
  }, [f, s, S.length, d]), en(() => {
    m.current = !1, g.current = h;
    for (let P = 0; P < S.length; P++) {
      const E = Sn(S[P]);
      p.includes(E) ? (x.delete(E), b.current.delete(E)) : x.get(E) !== !0 && x.set(E, !1);
    }
  }, [S, p.length, p.join("-")]);
  const C = [];
  if (h !== w) {
    let P = [...h], E = 0;
    for (const k of S) {
      const j = p.indexOf(Sn(k));
      j === -1 ? (P.splice(E++, 0, k), C.push(k)) : E = j + C.length + 1;
    }
    return o === "wait" && C.length && (P = C), N(ea(P)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: A } = ue(zr);
  return u(q, { children: S.map((P) => {
    const E = Sn(P), k = s && !f ? !1 : h === S || p.includes(E), j = () => {
      if (b.current.has(E))
        return;
      if (x.has(E))
        b.current.add(E), x.set(E, !0);
      else
        return;
      let D = !0;
      x.forEach((G) => {
        G || (D = !1);
      }), D && (A?.(), N(g.current), s && d?.(), i && i());
    };
    return u(og, { isPresent: k, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: k ? void 0 : j, anchorX: a, anchorY: l, children: P }, E);
  }) });
}, qc = Ft({ strict: !1 }), ta = {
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
let na = !1;
function ug() {
  if (na)
    return;
  const e = {};
  for (const t in ta)
    e[t] = {
      isEnabled: (n) => ta[t].some((i) => !!n[i])
    };
  Nc(e), na = !0;
}
function Kc() {
  return ug(), rm();
}
function dg(e) {
  const t = Kc();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Nc(t);
}
const pi = /* @__PURE__ */ Ft({});
function fg(e, t) {
  if (fi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || sn(n) ? n : void 0,
      animate: sn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function hg(e) {
  const { initial: t, animate: n } = fg(e, ue(pi));
  return de(() => ({ initial: t, animate: n }), [ia(t), ia(n)]);
}
function ia(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ts = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Yc(e, t, n) {
  for (const i in t)
    !ae(t[i]) && !Ec(i, n) && (e[i] = t[i]);
}
function pg({ transformTemplate: e }, t) {
  return de(() => {
    const n = Ts();
    return ms(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function mg(e, t) {
  const n = e.style || {}, i = {};
  return Yc(i, n, e), Object.assign(i, pg(e, t)), i;
}
function gg(e, t) {
  const n = {}, i = mg(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Xc = () => ({
  ...Ts(),
  attrs: {}
});
function yg(e, t, n, i) {
  const r = de(() => {
    const o = Xc();
    return mc(o, t, Rc(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Yc(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const xg = /* @__PURE__ */ new Set([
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
function ei(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || xg.has(e);
}
function bg(e, t) {
  return e.startsWith("on") ? !ei(e) : t?.(e) ?? !ei(e);
}
function vg(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ae(e[o]) || (bg(o, i) || n === !0 && ei(o) || !t && !ei(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const wg = [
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
function Ss(e) {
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
      !!(wg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function kg(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Ss(e) ? yg : gg)(t, i, r, e), f = vg(t, typeof e == "string", o, a), d = e !== Rr ? { ...f, ...c, ref: n } : {}, { children: h } = t, p = de(() => ae(h) ? h.get() : h, [h]);
  return yd(e, {
    ...d,
    children: p
  });
}
function Tg({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Sg(n, i, r, e),
    renderState: t()
  };
}
function Sg(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = jn(o[h]);
  let { initial: s, animate: a } = e;
  const l = fi(e), c = Ac(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let f = n ? n.initial === !1 : !1;
  f = f || s === !1;
  const d = f ? a : s;
  if (d && typeof d != "boolean" && !di(d)) {
    const h = Array.isArray(d) ? d : [d];
    for (let p = 0; p < h.length; p++) {
      const m = ls(e, h[p]);
      if (m) {
        const { transitionEnd: g, transition: x, ...b } = m;
        for (const w in b) {
          let v = b[w];
          if (Array.isArray(v)) {
            const S = f ? v.length - 1 : 0;
            v = v[S];
          }
          v !== null && (r[w] = v);
        }
        for (const w in g)
          r[w] = g[w];
      }
    }
  }
  return r;
}
const Qc = (e) => (t, n) => {
  const i = ue(pi), r = ue(dn), o = () => Tg(e, t, i, r);
  return n ? o() : un(o);
}, Ag = /* @__PURE__ */ Qc({
  scrapeMotionValuesFromProps: ks,
  createRenderState: Ts
}), Cg = /* @__PURE__ */ Qc({
  scrapeMotionValuesFromProps: Lc,
  createRenderState: Xc
}), Ng = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Pg(e, t, n) {
  const i = V(n);
  Dr(() => {
    i.current = n;
  });
  const r = V(null);
  return Q((o) => {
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
const Zc = Ft({});
function wt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Mg(e, t, n, i, r, o) {
  const { visualElement: s } = ue(pi), a = ue(qc), l = ue(dn), c = ue(hi), f = c.reducedMotion, d = c.skipAnimations, h = V(null), p = V(!1);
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
  const m = h.current, g = ue(Zc);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Eg(h.current, n, r, g);
  const x = V(!1);
  Dr(() => {
    m && x.current && m.update(n, l);
  });
  const b = n[ac], w = V(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return en(() => {
    p.current = !0, m && (x.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), w.current && m.animationState && m.animationState.animateChanges());
  }), $(() => {
    m && (!w.current && m.animationState && m.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), w.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Eg(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: f, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Jc(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && wt(a),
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
function Jc(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Jc(e.parent);
}
function Vi(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && dg(i);
  const o = n ? n === "svg" : Ss(e), s = o ? Cg : Ag;
  function a(c, f) {
    let d;
    const h = {
      ...ue(hi),
      ...c,
      layoutId: Dg(c)
    }, { isStatic: p, isValidProp: m } = h, g = hg(c), x = s(c, p);
    if (!p && typeof window < "u") {
      Rg(h, i);
      const b = Lg(h);
      d = b.MeasureLayout, g.visualElement = Mg(e, x, h, r, b.ProjectionNode, o);
    }
    return y(pi.Provider, { value: g, children: [d && g.visualElement ? u(d, { visualElement: g.visualElement, ...h }) : null, kg(e, c, Pg(x, g.visualElement, f), x, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Lr(a);
  return l[Ng] = e, l;
}
function Dg({ layoutId: e }) {
  const t = ue(zr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Rg(e, t) {
  const n = ue(qc).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? yt(!1, i, "lazy-strict-mode") : Ne(!1, i, "lazy-strict-mode");
  }
}
function Lg(e) {
  const t = Kc(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Vg(e, t) {
  if (typeof Proxy > "u")
    return Vi;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Vi(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && li(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Vi(s, void 0, e, t)), n.get(s))
  });
}
const Fg = (e, t) => t.isSVG ?? Ss(e) ? new um(t) : new lm(t, {
  allowProjection: e !== Rr
});
class Ig extends st {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = mm(t));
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
let Og = 0;
class Bg extends st {
  constructor() {
    super(...arguments), this.id = Og++, this.isExitComplete = !1;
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
          const a = pt(this.node, o, s);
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
const $g = {
  animation: {
    Feature: Ig
  },
  exit: {
    Feature: Bg
  }
};
function gn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const jg = (e) => (t) => bs(t) && e(t, gn(t));
function Yt(e, t, n, i) {
  return on(e, t, jg(n), i);
}
const eu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, ra = (e, t) => Math.abs(e - t);
function zg(e, t) {
  const n = ra(e.x, t.x), i = ra(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const sa = /* @__PURE__ */ new Set(["auto", "scroll"]);
class tu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = An(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Fi(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = zg(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = m, { timestamp: w } = se;
      this.history.push({ ...b, timestamp: w });
      const { onStart: v, onMove: S } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = An(g, this.transformPagePoint), K.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = Fi(m.type === "pointercancel" ? this.lastMoveEventInfo : An(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(m, v), b && b(m, v);
    }, !bs(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = gn(t), c = An(l, this.transformPagePoint), { point: f } = c, { timestamp: d } = se;
    this.history = [{ ...f, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, Fi(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = fn(Yt(this.contextWindow, "pointermove", this.handlePointerMove, p), Yt(this.contextWindow, "pointerup", this.handlePointerUp, p), Yt(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (sa.has(i.overflowX) || sa.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), qe(this.updatePoint);
  }
}
function An(e, t) {
  return t ? { point: t(e.point) } : e;
}
function oa(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Fi({ point: e }, t) {
  return {
    point: e,
    delta: oa(e, nu(t)),
    offset: oa(e, _g(t)),
    velocity: Ug(t, 0.1)
  };
}
function _g(e) {
  return e[0];
}
function nu(e) {
  return e[e.length - 1];
}
function Ug(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = nu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ we(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ we(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ae(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function Wg(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? Y(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? Y(n, e, i.max) : Math.min(e, n)), e;
}
function aa(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Hg(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: aa(e.x, n, r),
    y: aa(e.y, t, i)
  };
}
function la(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Gg(e, t) {
  return {
    x: la(e.x, t.x),
    y: la(e.y, t.y)
  };
}
function qg(e, t) {
  let n = 0.5;
  const i = pe(e), r = pe(t);
  return r > i ? n = /* @__PURE__ */ Lt(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Lt(e.min, e.max - r, t.min)), Ve(0, 1, n);
}
function Kg(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Tr = 0.35;
function Yg(e = Tr) {
  return e === !1 ? e = 0 : e === !0 && (e = Tr), {
    x: ca(e, "left", "right"),
    y: ca(e, "top", "bottom")
  };
}
function ca(e, t, n) {
  return {
    min: ua(e, t),
    max: ua(e, n)
  };
}
function ua(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Xg = /* @__PURE__ */ new WeakMap();
class Qg {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = re(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (d) => {
      n && this.snapToCursor(gn(d).point), this.stopAnimation();
    }, s = (d, h) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Op(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Oe((b) => {
        let w = this.getAxisMotionValue(b).get() || 0;
        if (je.test(w)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const S = v.layout.layoutBox[b];
            S && (w = pe(S) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[b] = w;
      }), g && K.update(() => g(d, h), !1, !0), yr(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Jg(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), x && K.update(() => x(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: f } = this.getProps();
    this.panSession = new tu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: f,
      distanceThreshold: i,
      contextWindow: eu(this.visualElement),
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
    this.constraints && this.constraints[t] && (s = Wg(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && wt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Hg(i.layoutBox, t) : this.constraints = !1, this.elastic = Yg(n), r !== this.constraints && !wt(t) && i && this.constraints && !this.hasMutatedConstraints && Oe((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Kg(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !wt(t))
      return !1;
    const i = t.current;
    Ne(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Dp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = Gg(r.layout.layoutBox, o);
    if (n) {
      const a = n(Pp(s));
      this.hasMutatedConstraints = !!a, a && (s = yc(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Oe((f) => {
      if (!Cn(f, n, this.currentDirection))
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
    return yr(this.visualElement, t), i.start(ui(t, i, 0, n, this.visualElement, !1));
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
        o.set(t[n] - Y(s, a, 0.5) + l);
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
    if (!wt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Oe((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = qg({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Oe((s) => {
      if (!Cn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(Y(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Xg.set(this.visualElement, this);
    const t = this.visualElement.current, n = Yt(t, "pointerdown", (c) => {
      const { drag: f, dragListener: d = !0 } = this.getProps(), h = c.target, p = h !== t && Up(h);
      f && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      wt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Zg(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), K.read(r);
    const a = on(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: f }) => {
      this.isDragging && f && (Oe((d) => {
        const h = this.getAxisMotionValue(d);
        h && (this.originPoint[d] += c[d].translate, h.set(h.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Tr, dragMomentum: a = !0 } = t;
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
function da(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Zg(e, t, n) {
  const i = So(e, da(n)), r = So(t, da(n));
  return () => {
    i(), r();
  };
}
function Cn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Jg(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class e0 extends st {
  constructor(t) {
    super(t), this.removeGroupControls = Le, this.removeListeners = Le, this.controls = new Qg(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Le;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Ii = (e) => (t, n) => {
  e && K.update(() => e(t, n), !1, !0);
};
class t0 extends st {
  constructor() {
    super(...arguments), this.removePointerDownListener = Le;
  }
  onPointerDown(t) {
    this.session = new tu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: eu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Ii(t),
      onStart: Ii(n),
      onMove: Ii(i),
      onEnd: (o, s) => {
        delete this.session, r && K.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Yt(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Oi = !1;
class n0 extends xd {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Oi && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), zn.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Oi = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || K.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), xs.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Oi = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function iu(e) {
  const [t, n] = Gc(), i = ue(zr);
  return u(n0, { ...e, layoutGroup: i, switchLayoutGroup: ue(Zc), isPresent: t, safeToRemove: n });
}
const i0 = {
  pan: {
    Feature: t0
  },
  drag: {
    Feature: e0,
    ProjectionNode: Hc,
    MeasureLayout: iu
  }
};
function fa(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && K.postRender(() => o(t, gn(t)));
}
class r0 extends st {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = $p(t, (n, i) => (fa(this.node, i, "Start"), (r) => fa(this.node, r, "End"))));
  }
  unmount() {
  }
}
class s0 extends st {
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
    this.unmount = fn(on(this.node.current, "focus", () => this.onFocus()), on(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function ha(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && K.postRender(() => o(t, gn(t)));
}
class o0 extends st {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Hp(t, (r, o) => (ha(this.node, o, "Start"), (s, { success: a }) => ha(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Sr = /* @__PURE__ */ new WeakMap(), Bi = /* @__PURE__ */ new WeakMap(), a0 = (e) => {
  const t = Sr.get(e.target);
  t && t(e);
}, l0 = (e) => {
  e.forEach(a0);
};
function c0({ root: e, ...t }) {
  const n = e || document;
  Bi.has(n) || Bi.set(n, {});
  const i = Bi.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(l0, { root: e, ...t })), i[r];
}
function u0(e, t, n) {
  const i = c0(t);
  return Sr.set(e, n), i.observe(e), () => {
    Sr.delete(e), i.unobserve(e);
  };
}
const d0 = {
  some: 0,
  all: 1
};
class f0 extends st {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : d0[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: f, onViewportLeave: d } = this.node.getProps(), h = c ? f : d;
      h && h(l);
    };
    this.stopObserver = u0(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(h0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function h0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const p0 = {
  inView: {
    Feature: f0
  },
  tap: {
    Feature: o0
  },
  focus: {
    Feature: s0
  },
  hover: {
    Feature: r0
  }
}, m0 = {
  layout: {
    ProjectionNode: Hc,
    MeasureLayout: iu
  }
}, g0 = {
  ...$g,
  ...p0,
  ...i0,
  ...m0
}, y0 = /* @__PURE__ */ Vg(g0, Fg);
function ru(e) {
  const t = un(() => Ke(e)), { isStatic: n } = ue(hi);
  if (n) {
    const [, i] = B(e);
    $(() => t.on("change", i), []);
  }
  return t;
}
function su(e, t) {
  const n = ru(t()), i = () => n.set(t());
  return i(), en(() => {
    const r = () => K.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), qe(i);
    };
  }), n;
}
function x0(e) {
  Gt.current = [], e();
  const t = su(Gt.current, e);
  return Gt.current = void 0, t;
}
function b0(e, t, n, i) {
  if (typeof e == "function")
    return x0(e);
  const o = typeof t == "function" ? t : tm(t, n, i), s = Array.isArray(e) ? pa(e, o) : pa([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function pa(e, t) {
  const n = un(() => []);
  return su(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function te() {
  !ws.current && Cc();
  const [e] = B(Qn.current);
  return process.env.NODE_ENV !== "production" && li(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function As(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function ou(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && As(t) ? fs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function v0(e, t, n) {
  return e * (t + 1) + n * t;
}
function ma(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function w0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (mt(e, r), i--);
  }
}
function k0(e, t, n, i, r, o) {
  w0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: Y(r, o, i[s]),
      easing: /* @__PURE__ */ Cl(n, s)
    });
}
function T0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function S0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const A0 = "easeInOut", $i = 20;
function C0(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let f = 0, d = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, ma(d, m.at, f, c));
      continue;
    }
    let [g, x, b = {}] = m;
    b.at !== void 0 && (d = ma(d, b.at, f, c));
    let w = 0;
    const v = (S, N, C, A = 0, P = 0) => {
      const E = N0(S), { delay: k = 0, times: j = Wl(E), type: D = t.type || "keyframes", repeat: G, repeatType: he, repeatDelay: Me = 0, ...ge } = N;
      let { ease: T = t.ease || "easeOut", duration: L } = N;
      const I = typeof k == "function" ? k(A, P) : k, U = E.length, W = os(D) ? D : r?.[D || "keyframes"];
      if (U <= 2 && W) {
        let ie = 100;
        if (U === 2 && E0(E)) {
          const Ee = E[1] - E[0];
          ie = Math.abs(Ee);
        }
        const ye = {
          ...t,
          ...ge
        };
        L !== void 0 && (ye.duration = /* @__PURE__ */ we(L));
        const Se = $l(ye, ie, W);
        T = Se.ease, L = Se.duration;
      }
      L ?? (L = o);
      const R = d + I;
      j.length === 1 && j[0] === 0 && (j[1] = 1);
      const M = j.length - E.length;
      if (M > 0 && Ul(j, M), E.length === 1 && E.unshift(null), G && yt(G < $i, `Sequence segments can't repeat ${G} times — ignoring repeat option. Use a value below ${$i} or apply repeat at the sequence level instead.`), G && G < $i) {
        const ie = L > 0 ? Me / L : 0;
        L = v0(L, G, Me);
        const ye = [...E], Se = [...j];
        T = Array.isArray(T) ? [...T] : [T];
        const Ee = [...T], Fe = he === "reverse" || he === "mirror";
        let le = ye, X = Ee;
        Fe && (le = [...ye].reverse(), he === "reverse" && (X = [...Ee].reverse().map((ce) => typeof ce == "function" ? /* @__PURE__ */ Gr(ce) : ce)));
        for (let ce = 0; ce < G; ce++) {
          const Ie = Fe && ce % 2 === 0, xe = Ie ? le : ye, xt = Ie ? X : Ee, $t = (ce + 1) * (1 + ie);
          ie > 0 && (E.push(E[E.length - 1]), j.push($t), T.push("linear")), E.push(...xe);
          for (let Je = 0; Je < xe.length; Je++)
            j.push(Se[Je] + $t), T.push(Je === 0 ? "linear" : /* @__PURE__ */ Cl(xt, Je - 1));
        }
        T0(j, G, ie);
      }
      const ne = R + L;
      k0(C, E, T, j, R, ne), w = Math.max(I + L, w), h = Math.max(ne, h);
    };
    if (ae(g)) {
      const S = ga(g, a);
      v(x, b, ya("default", S));
    } else {
      const S = ou(g, x, i, l), N = S.length;
      for (let C = 0; C < N; C++) {
        x = x, b = b;
        const A = S[C], P = ga(A, a);
        for (const E in x)
          v(x[E], P0(b, E), ya(E, P), C, N);
      }
    }
    f = d, d += w;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const x = p[g];
      x.sort(S0);
      const b = [], w = [], v = [];
      for (let A = 0; A < x.length; A++) {
        const { at: P, value: E, easing: k } = x[A];
        b.push(E), w.push(/* @__PURE__ */ Lt(0, h, P)), v.push(k || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), b.unshift(b[0]), v.unshift(A0)), w[w.length - 1] !== 1 && (w.push(1), b.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[g] = b;
      const { type: N, ...C } = t;
      S.transition[g] = {
        ...C,
        duration: h,
        ease: v,
        times: w,
        ...n
      };
    }
  }), s;
}
function ga(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function ya(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function N0(e) {
  return Array.isArray(e) ? e : [e];
}
function P0(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const M0 = (e) => typeof e == "number", E0 = (e) => e.every(M0);
function D0(e, t) {
  return ae(e) || typeof e == "number" || typeof e == "string" && !As(t);
}
function au(e, t, n, i) {
  const r = [];
  if (D0(e, t))
    r.push(zc(e, As(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = ou(e, t, i), s = o.length;
    Ne(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Fp(l, t, c, Sc.get(l))) : r.push(...hc(cp(l) ?? Ip, l, t, c));
    }
  }
  return r;
}
function R0(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Ke(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return C0(r, t, n, { spring: rn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...au(l, s, a));
  }), i;
}
function L0(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function V0(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const f = {};
    if (n !== void 0 && (f.reduceMotion = n), i !== void 0 && (f.skipAnimations = i), L0(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = R0(o, { ...f, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = au(o, s, { ...f, ...p }, t);
    }
    const d = new Fh(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      mt(t.animations, d);
    })), d;
  }
  return r;
}
const ji = Object.assign(V0(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: lp,
  removeEffect: dc
}), _ = y0;
function an(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function b2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function lu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function yn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : lu(t);
}
function cu(e, t = Date.now()) {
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
function F0(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function v2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function $e(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const I0 = typeof window > "u" ? $ : It, O0 = J.out;
function Cs(e) {
  const t = V(null), [n, i] = B(0), [r, o] = B(!1), [s, a] = B(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), I0(() => {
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
  const c = te();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : H.settle, ease: O0 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const B0 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ti(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function $0({ startedAt: e, className: t }) {
  const [n, i] = B(() => Date.now());
  $(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: yn(r) });
}
function uu({ open: e }) {
  const t = te() === !0;
  return /* @__PURE__ */ u(
    _.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : H.tick, ease: J.out },
      children: /* @__PURE__ */ u(z, { name: "chevron-down" })
    }
  );
}
function du({ open: e, id: t, className: n, children: i }) {
  const r = Cs(e);
  return /* @__PURE__ */ u(_.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function j0(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ti(e, Date.now()))} seconds`;
  const n = ti(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function fu({ step: e, defaultOpen: t }) {
  const [n, i] = B(t ?? e.status === "failed");
  $(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Pe(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: c ? () => i((f) => !f) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: F(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(z, { name: B0[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u($0, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: yn(ti(e, Date.now())) }),
          c ? /* @__PURE__ */ u(uu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: j0(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(du, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function z0(e) {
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
function _0({ steps: e, defaultCollapsed: t }) {
  const [n, i] = B(!t), r = Pe();
  $(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ti(a, Date.now()), 0);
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
            yn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(uu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(du, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(fu, { step: s }, s.id)) })
  ] });
}
function U0({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: z0(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(_0, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(fu, { step: n.step }, n.step.id)
  ) });
}
function W0({ findings: e, passed: t }) {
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
      /* @__PURE__ */ u("span", { className: F("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(z, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function H0({ startedAt: e }) {
  const [t, n] = B(() => Date.now());
  return $(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(q, { children: yn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function w2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? an(e.revision) : null,
    n ? /* @__PURE__ */ u(H0, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? lu(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ u(U0, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(W0, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function xa(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const ln = mi(/[A-Za-z]/), Ns = mi(/[\dA-Za-z]/);
function G0(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Pt(e) {
  return e !== null && e < -2;
}
function Te(e) {
  return e !== null && (e < 0 || e === 32);
}
function We(e) {
  return e === -2 || e === -1 || e === 32;
}
const xn = mi(new RegExp("\\p{P}|\\p{S}", "u")), gt = mi(/\s/);
function mi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function q0(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const gi = (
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
      return Q0;
    if (typeof e == "function")
      return yi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? K0(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Y0(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return X0(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function K0(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = gi(e[n]);
  return yi(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function Y0(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return yi(n);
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
function X0(e) {
  return yi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function yi(e) {
  return t;
  function t(n, i, r) {
    return !!(Z0(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Q0() {
  return !0;
}
function Z0(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const hu = [], J0 = !0, Xt = !1, Ar = "skip";
function pu(e, t, n, i) {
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
  const c = gi(o), f = r ? 1 : -1;
  d(e, void 0, [])();
  function d(h, p, m) {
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
      const b = !o || c(h, p, m[m.length - 1] || void 0);
      let w = hu;
      if (a && b && (w = ba(a(h, m, p)), w[0] === Xt))
        return w;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && w[0] !== Ar) {
          let S = (r ? -1 : v.children.length) + f;
          const N = [...m, v];
          for (; S > -1 && S < v.children.length; ) {
            const C = v.children[S], A = d(C, S, N)();
            if (A[0] === Xt)
              return A;
            S = typeof A[1] == "number" ? A[1] : S + f;
          }
        }
      }
      if (l && b) {
        const v = ba(l(h, m, p));
        if (v[0] === Ar)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Xt || typeof v[1] == "number")
          return v;
      }
      return w;
    }
  }
}
function ba(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [J0, e] : e == null ? hu : [e];
}
function e1(e, t, n) {
  const r = gi((n || {}).ignore || []), o = t1(t);
  let s = -1;
  for (; ++s < o.length; )
    pu(e, a);
  function a(c, f, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, f, d);
    if (r(c, d, f[f.length - 1])) return Ar;
  }
  function l(c, f, d) {
    const h = f[f.length - 1], p = o[s][0], m = o[s][1];
    let g = 0, x = !1, b = [];
    p.lastIndex = 0;
    let w = p.exec(c.value);
    for (; w; ) {
      const S = w.index, N = {
        index: w.index,
        input: w.input,
        stack: [...f, c]
      };
      let C = m(...w, N);
      if (typeof C == "string" && (C = C.length > 0 ? { type: "text", value: C } : void 0), C === !1)
        p.lastIndex = S + 1;
      else {
        if (g !== S && v({ type: "text", value: c.value.slice(g, S) }), Array.isArray(C))
          for (const A of C) v(A);
        else C && v(C);
        g = S + w[0].length, x = !0;
      }
      if (!p.global)
        break;
      w = p.exec(c.value);
    }
    return x ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), h.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function v(S) {
      const N = b[b.length - 1];
      N && N.type === "text" && S.type === "text" ? N.value += S.value : b.push(S);
    }
  }
}
function t1(e) {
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
    t.push([n1(r[0]), i1(r[1])]);
  }
  return t;
}
function n1(e) {
  return typeof e == "string" ? new RegExp(q0(e), "g") : e;
}
function i1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const zi = "phrasing", _i = ["autolink", "link", "image", "label"];
function r1() {
  return {
    transforms: [d1],
    enter: {
      literalAutolink: o1,
      literalAutolinkEmail: Ui,
      literalAutolinkHttp: Ui,
      literalAutolinkWww: Ui
    },
    exit: {
      literalAutolink: u1,
      literalAutolinkEmail: c1,
      literalAutolinkHttp: a1,
      literalAutolinkWww: l1
    }
  };
}
function s1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: zi,
        notInConstruct: _i
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: zi,
        notInConstruct: _i
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: zi,
        notInConstruct: _i
      }
    ]
  };
}
function o1(e) {
  this.enter(
    { type: "link", title: null, url: "", children: [], position: void 0 },
    e
  );
}
function Ui(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function a1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function l1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function c1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function u1(e) {
  this.exit(e);
}
function d1(e) {
  e1(
    e,
    [
      [
        new RegExp("(?<![\\da-z])(https?:\\/\\/|www(?=\\.))([\\w-]*\\.[\\w\\-.]*)([^\\t\\n\\r ]*)", "gi"),
        f1
      ],
      [
        new RegExp("(?<![\\w+\\-.@])xmpp:([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)(\\/(?:[\\w\\-/]|\\.(?=[\\dA-Za-z]))*)?", "g"),
        m1
      ],
      [new RegExp("(?<![\\w+\\-.@])mailto:([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)", "g"), p1],
      [
        new RegExp("(?<![\\w+\\-.]|(?:^|[^\\d@A-Za-z])(?:mailto|xmpp):)([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)", "g"),
        h1
      ]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function f1(e, t, n, i, r) {
  if (!x1(r))
    return !1;
  let o = "";
  if (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), xn(n.charCodeAt(0)) || !g1(n))
    return !1;
  const s = y1(n + i), a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0], position: void 0 }],
    position: void 0
  };
  return s[1] ? [a, { type: "text", value: s[1], position: void 0 }] : a;
}
function h1(e, t, n) {
  return /[\d\-_]$/.test(n) ? !1 : {
    type: "link",
    title: null,
    url: "mailto:" + t + "@" + n,
    children: [{ type: "text", value: t + "@" + n, position: void 0 }],
    position: void 0
  };
}
function p1(e, t, n) {
  if (/[\d\-_]$/.test(n))
    return !1;
  const i = "mailto:" + t + "@" + n;
  return {
    type: "link",
    title: null,
    url: i,
    children: [{ type: "text", value: i, position: void 0 }],
    position: void 0
  };
}
function m1(e, t, n, i, r) {
  if (/[\d\-_]$/.test(n) || i && (!/[A-Za-z]$/.test(i) || r.input.charAt(r.index + e.length) === "@"))
    return !1;
  const o = "xmpp:" + t + "@" + n + (i || "");
  return {
    type: "link",
    title: null,
    url: o,
    children: [{ type: "text", value: o, position: void 0 }],
    position: void 0
  };
}
function g1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[\dA-Za-z]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[\dA-Za-z]/.test(t[t.length - 2])));
}
function y1(e) {
  let t = e.length;
  for (; t > 0; ) {
    const s = e.charCodeAt(t - 1);
    if (s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 62 || s === 63 || s === 93 || s === 125)
      t--;
    else
      break;
  }
  if (t === e.length)
    return [e, void 0];
  let n = e.slice(t);
  e = e.slice(0, t);
  let i = n.indexOf(")");
  const r = xa(e, "(");
  let o = xa(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function x1(e) {
  const t = e.input.charCodeAt(e.index - 1);
  return e.index === 0 || gt(t) || xn(t);
}
function bn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
mu.peek = N1;
function b1() {
  this.buffer();
}
function v1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function w1() {
  this.buffer();
}
function k1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function T1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = bn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function S1(e) {
  this.exit(e);
}
function A1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = bn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function C1(e) {
  this.exit(e);
}
function N1() {
  return "[";
}
function mu(e, t, n, i) {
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
      gfmFootnoteCallString: b1,
      gfmFootnoteCall: v1,
      gfmFootnoteDefinitionLabelString: w1,
      gfmFootnoteDefinition: k1
    },
    exit: {
      gfmFootnoteCallString: T1,
      gfmFootnoteCall: S1,
      gfmFootnoteDefinitionLabelString: A1,
      gfmFootnoteDefinition: C1
    }
  };
}
function M1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: mu },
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
        t ? gu : E1
      )
    )), c(), l;
  }
}
function E1(e, t, n) {
  return t === 0 ? e : gu(e, t, n);
}
function gu(e, t, n) {
  return (n ? "" : "    ") + e;
}
const D1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ps.attention = I1;
Ps.peek = O1;
function R1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: V1 },
    exit: { strikethrough: F1 }
  };
}
function L1() {
  return {
    handlers: { delete: Ps },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: D1
      }
    ]
  };
}
function V1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function F1(e) {
  this.exit(e);
}
function Ps(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function I1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function O1() {
  return "~";
}
function B1(e) {
  return e.length;
}
function $1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || B1, o = [], s = [], a = [], l = [];
  let c = 0, f = -1;
  for (; ++f < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[f].length > c && (c = e[f].length); ++b < e[f].length; ) {
      const w = j1(e[f][b]);
      if (n.alignDelimiters !== !1) {
        const v = r(w);
        x[b] = v, (l[b] === void 0 || v > l[b]) && (l[b] = v);
      }
      g.push(w);
    }
    s[f] = g, a[f] = x;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      o[d] = va(i[d]);
  else {
    const g = va(i);
    for (; ++d < c; )
      o[d] = g;
  }
  d = -1;
  const h = [], p = [];
  for (; ++d < c; ) {
    const g = o[d];
    let x = "", b = "";
    g === 99 ? (x = ":", b = ":") : g === 108 ? x = ":" : g === 114 && (b = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - x.length - b.length
    );
    const v = x + "-".repeat(w) + b;
    n.alignDelimiters !== !1 && (w = x.length + w + b.length, w > l[d] && (l[d] = w), p[d] = w), h[d] = v;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), f = -1;
  const m = [];
  for (; ++f < s.length; ) {
    const g = s[f], x = a[f], b = n.fillRows === !1 ? Math.max(1, s[f === 1 ? 0 : f].length) : c;
    d = -1;
    const w = [];
    for (; ++d < b; ) {
      const v = g[d] || "";
      let S = "", N = "";
      if (n.alignDelimiters !== !1) {
        const C = l[d] - (x[d] || 0), A = o[d];
        if (A === 114)
          S = " ".repeat(C);
        else if (A === 99) {
          const P = C / 2;
          C % 2 ? (S = " ".repeat(P + 0.5), N = " ".repeat(P - 0.5)) : (S = " ".repeat(P), N = S);
        } else
          N = " ".repeat(C);
      }
      n.delimiterStart !== !1 && !d && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || d) && w.push(" "), n.alignDelimiters !== !1 && w.push(S), w.push(v), n.alignDelimiters !== !1 && w.push(N), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || d !== b - 1) && w.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return m.join(`
`);
}
function j1(e) {
  return e == null ? "" : String(e);
}
function va(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function z1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    _1
  );
  return r(), s;
}
function _1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function U1(e, t) {
  return wa(e, t.inConstruct, !0) && !wa(e, t.notInConstruct, !1);
}
function wa(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ka(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && U1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function W1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function H1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function G1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function q1(e, t, n, i) {
  const r = G1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (H1(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(o, K1);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(W1(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function K1(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ms(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Y1(e, t, n, i) {
  const r = Ms(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function X1(e) {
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
function ni(e) {
  if (e === null || Te(e) || gt(e))
    return 1;
  if (xn(e))
    return 2;
}
function ii(e, t, n) {
  const i = ni(e), r = ni(t);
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
yu.peek = Q1;
function yu(e, t, n, i) {
  const r = X1(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = ii(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = cn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = ii(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + cn(d));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + p;
}
function Q1(e, t, n) {
  return n.options.emphasis || "*";
}
function xu(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), pu(e, o, a, r);
  function a(l, c) {
    const f = c[c.length - 1], d = f ? f.children.indexOf(l) : void 0;
    return s(l, d, f);
  }
}
const Z1 = {};
function Es(e, t) {
  const n = Z1, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return bu(e, i, r);
}
function bu(e, t, n) {
  if (J1(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Ta(e.children, t, n);
  }
  return Array.isArray(e) ? Ta(e, t, n) : "";
}
function Ta(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = bu(e[r], t, n);
  return i.join("");
}
function J1(e) {
  return !!(e && typeof e == "object");
}
function ey(e, t) {
  let n = !1;
  return xu(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Xt;
  }), !!((!e.depth || e.depth < 3) && Es(e) && (t.options.setext || n));
}
function ty(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (ey(e, n)) {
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
  return /^[\t ]/.test(c) && (c = cn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
vu.peek = ny;
function vu(e) {
  return e.value || "";
}
function ny() {
  return "<";
}
wu.peek = iy;
function wu(e, t, n, i) {
  const r = Ms(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function iy() {
  return "!";
}
ku.peek = ry;
function ku(e, t, n, i) {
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
function ry() {
  return "!";
}
Tu.peek = sy;
function Tu(e, t, n) {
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
function sy() {
  return "`";
}
function Su(e, t) {
  const n = Es(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Au.peek = oy;
function Au(e, t, n, i) {
  const r = Ms(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Su(e, n)) {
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
function oy(e, t, n) {
  return Su(e, n) ? "<" : "[";
}
Cu.peek = ay;
function Cu(e, t, n, i) {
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
function ay() {
  return "[";
}
function Ds(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function ly(e) {
  const t = Ds(e), n = e.options.bulletOther;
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
function cy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Nu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function uy(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? cy(n) : Ds(n);
  const a = e.ordered ? s === "." ? ")" : "." : ly(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const f = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      f && (!f.children || !f.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Nu(n) === s && f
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
function dy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function fy(e, t, n, i) {
  const r = dy(n);
  let o = n.bulletCurrent || Ds(n);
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
function hy(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const py = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  gi([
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
function my(e, t, n, i) {
  return (e.children.some(function(s) {
    return py(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function gy(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Pu.peek = yy;
function Pu(e, t, n, i) {
  const r = gy(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = ii(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = cn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = ii(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + cn(d));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + p;
}
function yy(e, t, n) {
  return n.options.strong || "*";
}
function xy(e, t, n, i) {
  return n.safe(e.value, i);
}
function by(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function vy(e, t, n) {
  const i = (Nu(n) + (n.options.ruleSpaces ? " " : "")).repeat(by(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Cr = {
  blockquote: z1,
  break: ka,
  code: q1,
  definition: Y1,
  emphasis: yu,
  hardBreak: ka,
  heading: ty,
  html: vu,
  image: wu,
  imageReference: ku,
  inlineCode: Tu,
  link: Au,
  linkReference: Cu,
  list: uy,
  listItem: fy,
  paragraph: hy,
  root: my,
  strong: Pu,
  text: xy,
  thematicBreak: vy
};
function wy() {
  return {
    enter: {
      table: ky,
      tableData: Sa,
      tableHeader: Sa,
      tableRow: Sy
    },
    exit: {
      codeText: Ay,
      table: Ty,
      tableData: Wi,
      tableHeader: Wi,
      tableRow: Wi
    }
  };
}
function ky(e) {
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
function Wi(e) {
  this.exit(e);
}
function Sa(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Ay(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Cy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Cy(e, t) {
  return t === "|" ? t : e;
}
function Ny(e) {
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
  function s(p, m, g, x) {
    const b = f(p, g, x), w = b[0];
    if (w) {
      let v = p.align ? p.align.length : 0, S = -1;
      if (!v)
        for (; ++S < b.length; )
          b[S].length > v && (v = b[S].length);
      for (; w.length < v; ) w.push("");
    }
    return c(b, p.align);
  }
  function a(p, m, g, x) {
    const b = d(p, g, x), w = c([b]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(p, m, g, x) {
    const b = g.enter("tableCell"), w = g.enter("phrasing"), v = g.containerPhrasing(p, {
      ...x,
      before: o,
      after: o
    });
    return w(), b(), v;
  }
  function c(p, m) {
    return $1(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function f(p, m, g) {
    const { children: x } = p;
    let b = -1;
    const w = [], v = m.enter("table");
    for (; ++b < x.length; )
      w[b] = d(x[b], m, g);
    return v(), w;
  }
  function d(p, m, g) {
    const { children: x } = p;
    let b = -1;
    const w = [], v = m.enter("tableRow");
    for (; ++b < x.length; )
      w[b] = l(x[b], p, m, g);
    return v(), w;
  }
  function h(p, m, g) {
    const x = Cr.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return x;
    const b = [];
    let w = 0, v = x.indexOf("|");
    for (; v !== -1; ) {
      let S = v;
      for (; S > w && x.charCodeAt(S - 1) === 92; )
        S--;
      b.push(x.slice(w, v)), (v - S) % 2 === 0 && b.push("\\"), w = v, v = x.indexOf("|", v + 1);
    }
    return b.push(x.slice(w)), b.join("");
  }
}
function Py(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && My(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function My(e, t) {
  let n = !1;
  return xu(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Xt;
  }), !!((!e.depth || e.depth < 3) && Es(e) && (t.options.setext || n));
}
function Ey() {
  return {
    exit: {
      taskListCheckValueChecked: Aa,
      taskListCheckValueUnchecked: Aa,
      paragraph: Ry
    }
  };
}
function Dy() {
  return {
    handlers: { paragraph: Ly },
    join: [Vy]
  };
}
function Aa(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ry(e) {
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
function Ly(e, t, n, i) {
  if (!t || t.type !== "listItem" || Mu(t) !== e)
    return Cr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Cr.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Vy(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Mu(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Mu(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Fy() {
  return [
    r1(),
    P1(),
    R1(),
    wy(),
    Ey()
  ];
}
function Iy(e) {
  return {
    extensions: [
      s1(),
      M1(e),
      L1(),
      Ny(e),
      Dy()
    ]
  };
}
function _n(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Ca = {}.hasOwnProperty;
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
    const r = (Ca.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Ca.call(r, s) || (r[s] = []);
        const a = o[s];
        $y(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function $y(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  _n(e, 0, 0, i);
}
const jy = {
  tokenize: Gy,
  partial: !0
}, Eu = {
  tokenize: qy,
  partial: !0
}, Du = {
  tokenize: Ky,
  partial: !0
}, Ru = {
  tokenize: Yy,
  partial: !0
}, zy = {
  tokenize: Xy,
  partial: !0
}, Lu = {
  name: "wwwAutolink",
  tokenize: Wy,
  previous: Fu
}, Vu = {
  name: "protocolAutolink",
  tokenize: Hy,
  previous: Iu
}, Ze = {
  name: "emailAutolink",
  tokenize: Uy,
  previous: Ou
}, _e = {};
function _y() {
  return {
    text: _e
  };
}
let at = 48;
for (; at < 123; )
  _e[at] = Ze, at++, at === 58 ? at = 65 : at === 91 && (at = 97);
_e[43] = Ze;
_e[45] = Ze;
_e[46] = Ze;
_e[95] = Ze;
_e[72] = [Ze, Vu];
_e[104] = [Ze, Vu];
_e[87] = [Ze, Lu];
_e[119] = [Ze, Lu];
function Uy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(d) {
    return !Nr(d) || !Ou.call(i, i.previous) || Rs(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Nr(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(zy, f, c)(d) : d === 45 || d === 95 || Ns(d) ? (o = !0, e.consume(d), l) : f(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function f(d) {
    return o && r && ln(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Wy(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Fu.call(i, i.previous) || Rs(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(jy, e.attempt(Eu, e.attempt(Du, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Hy(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(d) {
    return (d === 72 || d === 104) && Iu.call(i, i.previous) && !Rs(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (ln(d) && r.length < 5)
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
    return d === null || G0(d) || Te(d) || gt(d) || xn(d) ? n(d) : e.attempt(Eu, e.attempt(Du, f), n)(d);
  }
  function f(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function Gy(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function qy(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(Ru, l, a)(c) : c === null || Te(c) || gt(c) || c !== 45 && xn(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Ky(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Ru, t, o)(s) : s === null || Te(s) || gt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Yy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Te(a) || gt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Te(a) || gt(a) ? t(a) : i(a);
  }
  function o(a) {
    return ln(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : ln(a) ? (e.consume(a), s) : n(a);
  }
}
function Xy(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Ns(o) ? n(o) : t(o);
  }
}
function Fu(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Te(e);
}
function Iu(e) {
  return !ln(e);
}
function Ou(e) {
  return !(e === 47 || Nr(e));
}
function Nr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ns(e);
}
function Rs(e) {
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
function Qy(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function He(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return We(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return We(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Zy = {
  partial: !0,
  tokenize: Jy
};
function Jy(e, t, n) {
  return i;
  function i(o) {
    return We(o) ? He(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Pt(o) ? t(o) : n(o);
  }
}
const ex = {
  tokenize: lx,
  partial: !0
};
function tx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: sx,
        continuation: {
          tokenize: ox
        },
        exit: ax
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: rx
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: nx,
        resolveTo: ix
      }
    }
  };
}
function nx(e, t, n) {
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
    const c = bn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function ix(e, t) {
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
function rx(e, t, n) {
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
      d === null || d === 91 || Te(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(bn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Te(d) || (s = !0), o++, e.consume(d), d === 92 ? f : c;
  }
  function f(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, c) : c(d);
  }
}
function sx(e, t, n) {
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
      m === null || m === 91 || Te(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = bn(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Te(m) || (a = !0), s++, e.consume(m), m === 92 ? d : f;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, f) : f(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), He(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function ox(e, t, n) {
  return e.check(Zy, t, e.attempt(ex, t, n));
}
function ax(e) {
  e.exit("gfmFootnoteDefinition");
}
function lx(e, t, n) {
  const i = this;
  return He(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function cx(e) {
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
            p && _n(h, h.length, 0, Qy(p, s.slice(c + 1, l), a)), _n(h, h.length, 0, [["exit", d, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", f, a]]), _n(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = ni(c);
      if (m === 126)
        return d > 1 ? l(m) : (s.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const x = s.exit("strikethroughSequenceTemporary"), b = ni(m);
      return x._open = !b || b === 2 && !!g, x._close = !g || g === 2 && !!b, a(m);
    }
  }
}
class ux {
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
    dx(this, t, n, i);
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
function dx(e, t, n, i) {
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
function fx(e, t) {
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
function hx() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: px,
        resolveAll: mx
      }
    }
  };
}
function px(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(k) {
    let j = i.events.length - 1;
    for (; j > -1; ) {
      const {
        type: he
      } = i.events[j][1];
      if (he === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      he === "linePrefix")
        j--;
      else
        break;
    }
    const D = j > -1 ? i.events[j][1].type : null, G = D === "tableHead" || D === "tableRow" ? C : l;
    return G === C && i.parser.lazy[i.now().line] ? n(k) : G(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (s = !0, o += 1), f(k);
  }
  function f(k) {
    return k === null ? n(k) : Pt(k) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), p) : n(k) : We(k) ? He(e, f, "whitespace")(k) : (o += 1, s && (s = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), s = !0, f) : (e.enter("data"), d(k)));
  }
  function d(k) {
    return k === null || k === 124 || Te(k) ? (e.exit("data"), f(k)) : (e.consume(k), k === 92 ? h : d);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), d) : d(k);
  }
  function p(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), s = !1, We(k) ? He(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : m(k));
  }
  function m(k) {
    return k === 45 || k === 58 ? x(k) : k === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), g) : N(k);
  }
  function g(k) {
    return We(k) ? He(e, x, "whitespace")(k) : x(k);
  }
  function x(k) {
    return k === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), b) : k === 45 ? (o += 1, b(k)) : k === null || Pt(k) ? S(k) : N(k);
  }
  function b(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), w(k)) : N(k);
  }
  function w(k) {
    return k === 45 ? (e.consume(k), w) : k === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(k));
  }
  function v(k) {
    return We(k) ? He(e, S, "whitespace")(k) : S(k);
  }
  function S(k) {
    return k === 124 ? m(k) : k === null || Pt(k) ? !s || r !== o ? N(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : N(k);
  }
  function N(k) {
    return n(k);
  }
  function C(k) {
    return e.enter("tableRow"), A(k);
  }
  function A(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), A) : k === null || Pt(k) ? (e.exit("tableRow"), t(k)) : We(k) ? He(e, A, "whitespace")(k) : (e.enter("data"), P(k));
  }
  function P(k) {
    return k === null || k === 124 || Te(k) ? (e.exit("data"), A(k)) : (e.consume(k), k === 92 ? E : P);
  }
  function E(k) {
    return k === 92 || k === 124 ? (e.consume(k), P) : P(k);
  }
}
function mx(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, f, d;
  const h = new ux();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Na(h, t, l, c, f), f = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, f = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", f, t]])), r = m.type === "tableDelimiterRow" ? 2 : f ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], d = Nn(h, t, o, r, void 0, d), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], d = Nn(h, t, o, r, void 0, d)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], d = Nn(h, t, o, r, n, d)) : s[1] !== 0 && (d = Nn(h, t, s, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Na(h, t, l, c, f), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = fx(t.events, n));
  }
  return e;
}
function Nn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, kt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = kt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = kt(t.events, n[2]), f = kt(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, f)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(m, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, kt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Na(e, t, n, i, r) {
  const o = [], s = kt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function kt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const gx = {
  name: "tasklistCheck",
  tokenize: xx
};
function yx() {
  return {
    text: {
      91: gx
    }
  };
}
function xx(e, t, n) {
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
    return Te(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Pt(l) ? t(l) : We(l) ? e.check({
      tokenize: bx
    }, t, n)(l) : n(l);
  }
}
function bx(e, t, n) {
  return He(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function vx(e) {
  return Oy([
    _y(),
    tx(),
    cx(e),
    hx(),
    yx()
  ]);
}
const wx = {};
function kx(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || wx, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(vx(n)), o.push(Fy()), s.push(Iy(n));
}
const Tx = ["img"], Sx = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: F("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Ax = [kx];
function k2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: F(t && "md-streaming"), children: /* @__PURE__ */ u(
    bd,
    {
      skipHtml: !0,
      remarkPlugins: Ax,
      disallowedElements: Tx,
      components: Sx,
      children: e
    }
  ) });
}
const Cx = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Nx(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Pa({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function T2({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(z, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = Nx(t);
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
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: Cx[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Pa, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Pa, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: $e(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Px(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function S2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((f) => t.includes(f)) : s, l = Px(e), c = e.provisional && n;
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
const Mx = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Ex = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ke = Lr(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: F(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Mx[t],
        Ex[n],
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
function Ls({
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
      className: F(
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
const Dx = J.out;
function Ma({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Pe(), s = te(), a = V([]), [l, c] = B(null), f = e.findIndex((g) => g.value === n), d = f < 0 && n ? 0 : f, h = l ?? Math.max(d, 0), p = (g) => {
    const x = (g + e.length) % e.length;
    a.current[x]?.focus();
  }, m = (g) => {
    g !== n && (nt("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: F(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, x) => /* @__PURE__ */ y(
        "button",
        {
          ref: (b) => {
            a.current[x] = b;
          },
          type: "button",
          role: "radio",
          "aria-checked": x === d,
          tabIndex: x === h ? 0 : -1,
          onFocus: () => c(x),
          onClick: () => m(g.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") p(x + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") p(x - 1);
            else if (b.key === "Home") p(0);
            else if (b.key === "End") p(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") m(g.value);
            else return;
            b.preventDefault();
          },
          className: F(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            x === d ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            x === d ? /* @__PURE__ */ u(
              _.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : H.settle, ease: Dx },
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
const Rx = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Lx = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function A2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function C2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = B(""), [s, a] = B(null), [l, c] = B(""), [f, d] = B(null), [h, p] = B(null), m = e.filter((C) => C.state !== "open"), g = e.find((C) => C.state === "open"), [x, b] = B(g?.id);
  if (g && x !== g.id && (b(g.id), o(""), d(null)), !g) return null;
  const w = s ?? g.unit, v = h === g.id || !!i, S = async (C) => {
    if (!(!t || v)) {
      p(g.id), d(null);
      try {
        await t(g, C);
      } catch (A) {
        d(A instanceof Error ? A.message : String(A));
      } finally {
        p(null);
      }
    }
  }, N = (C) => {
    C.preventDefault(), r.trim() && S({ size: r.trim(), unit: w, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${$e(g.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((C) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: $e(C.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        C.value_mm,
        " mm"
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: N, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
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
              disabled: v,
              onClick: () => {
                S({ skip: !0 });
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
                  "aria-invalid": f ? !0 : void 0,
                  "aria-describedby": f ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: w === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (C) => {
                    o(C.target.value), d(null);
                  },
                  className: F(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    f ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ma, { label: "Unit", options: Rx, value: w, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            f ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: f }) : null
          ] }),
          /* @__PURE__ */ u(Ma, { label: "Measured with", options: Lx, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ke, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(ke, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ke, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const ve = {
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
  sharp: 5088255
}, Pr = () => hl() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: ve.stage, gridMinor: ve.gridMinor, gridMajor: ve.gridMajor, gridBorder: ve.gridBorder }, Vx = { fail: 0.4, warn: 0.38 }, Fx = 0.62, Ix = 25, Bu = (e, t) => e === "fail" ? t.fail : t.warn;
function Ox() {
  const e = new vd(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new wd(16777215, ve.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Pn = (e, t) => {
  const n = new oi();
  return n.setAttribute("position", new ai(new Float32Array(e), 3)), new Zt(n, t);
};
function Bx([e, t], n = 10) {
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
  ], d = Pr(), h = new Qt();
  return h.add(
    Pn(a, new tt({ color: d.gridMinor })),
    Pn(l, new tt({ color: d.gridMajor })),
    Pn(f, new tt({ color: d.gridBorder })),
    Pn(c, new tt({ color: ve.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Mn = 1.2;
function $x(e) {
  const t = new rt(
    new Md(1, Mn, Mn),
    new Rt({ color: ve.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Mn * 2, Mn / 2), t;
}
const $u = (e) => {
  const t = e.getSize(new Z());
  return Math.max(t.x, t.y, t.z) || 10;
};
function jx(e, t, n) {
  const i = n.getCenter(new Z()), r = $u(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function ju(e, t, n) {
  const i = $u(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function zu(e, t) {
  return e.updateMatrixWorld(), new Nd().setFromProjectionMatrix(
    new Pd().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const zx = /^color-([0-9a-f]{6})-/, _x = /^piece-\d+-1$/;
function Ux(e) {
  const t = zx.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Wx = 0.4, Hx = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function Gx(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Qt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Vr({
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
    const l = new rt(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, f, d] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, d !== void 0 && (l.userData.piece = { part: f, index: Number(d) }), l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = Ux(l.name);
      l.name === "text" && a.color.setHex(n.text), _x.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(Wx);
      const p = new Zt(
        new al(s, Ix),
        new tt({
          color: h !== null ? Hx(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Uu,
          clippingPlanes: [t]
        })
      );
      l.add(p);
    }
    r.add(l);
  }
  return r;
}
const Vs = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function qx(e) {
  return new Set(Vs(e).map((t) => t.userData.piece.index)).size;
}
const Kx = 0.06, Yx = 0.25, En = 1e-3;
function Xx(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new Z();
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
const Qx = (e, t) => e.lo[0] < t.hi[0] - En && t.lo[0] < e.hi[0] - En && e.lo[1] < t.hi[1] - En && t.lo[1] < e.hi[1] - En, Ea = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function _u(e, t, n = [0, 0, 1]) {
  const i = Vs(e), r = new Z(...n).normalize(), o = new Z().crossVectors(r, Math.abs(r.z) < 0.9 ? new Z(0, 0, 1) : new Z(1, 0, 0)).normalize(), s = [o, new Z().crossVectors(r, o), r], a = Xx(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), f = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), d = Kx * Math.hypot(f[0] - c[0], f[1] - c[1], f[2] - c[2]), h = [...a].sort(
    ([g, x], [b, w]) => x.lo[2] - w.lo[2] || Ea(w) - Ea(x) || g - b
  ), p = /* @__PURE__ */ new Map();
  for (const [g, x] of h) {
    let b = 0;
    for (const [w, v] of p) {
      const S = a.get(w);
      Qx(x, S) && (b = Math.max(b, S.hi[2] + v + d - x.lo[2]));
    }
    p.set(g, b);
  }
  const m = [(c[0] + f[0]) / 2, (c[1] + f[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), w = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - m[v]) * Yx);
    g.position.copy(s[0]).multiplyScalar(w[0]).addScaledVector(s[1], w[1]).addScaledVector(r, p.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Da(e, t, n, i) {
  return t.intersectObjects(Fs(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Zx = 5592405, Uu = 0.35, Jx = 1;
function eb(e, t) {
  for (const n of Vs(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Zx : 0);
    for (const r of n.children) r.material.opacity = i ? Jx : Uu;
  }
}
const Fs = (e) => e.children.filter((t) => t.isMesh && t.name !== "context" && t.name !== "target");
function tb(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new Jt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new Jt();
  for (const s of Fs(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new Z()), r = new Z(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new $s()) : new $s();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function Wu(e) {
  const t = new Jt();
  for (const n of Fs(e)) t.expandByObject(n);
  return t;
}
const Ra = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Ad
};
function nb(e, t) {
  const n = new Rt({
    ...Ra,
    clippingPlanes: [t],
    side: Sd,
    stencilFail: bi,
    stencilZFail: bi,
    stencilZPass: bi
  }), i = new Rt({
    ...Ra,
    clippingPlanes: [t],
    side: Cd,
    stencilFail: vi,
    stencilZFail: vi,
    stencilZPass: vi
  });
  return [n, i].map((r) => {
    const o = new rt(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function ib() {
  const e = new rt(
    new kd(1, 1),
    new Vr({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: ve.cap,
      metalness: 0,
      roughness: 0.85,
      side: Fr,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Td,
      stencilFail: xi,
      stencilZFail: xi,
      stencilZPass: xi
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function rb(e, t, n, i) {
  const r = new oi();
  r.setAttribute("position", new ai(new Float32Array(e), 3));
  const o = new Rt({
    color: Bu(t, i),
    transparent: !0,
    opacity: Vx[t],
    side: Fr,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new rt(r, o);
}
function sb(e, t, n) {
  const i = new oi();
  i.setAttribute("position", new ai(new Float32Array(e), 3));
  const r = new Zt(
    new al(i, 1),
    new tt({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function ob(e, t, n, i, r) {
  const o = [];
  for (let d = 0; d + 5 < e.length; d += 3) o.push(...e.slice(d, d + 6));
  const s = new oi();
  s.setAttribute("position", new ai(new Float32Array(o), 3));
  const a = new Qt(), l = new Zt(s, new tt({ color: r.sharp, clippingPlanes: [i] })), c = new Zt(
    s,
    new tt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const f = new rt(new ll(1, 12, 8), new Rt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return f.position.set(t[0], t[1], t[2]), f.scale.setScalar(n * 0.8), f.renderOrder = 999, a.add(l, c, f), a;
}
function ab(e, t, n, i) {
  const r = new Rt({ color: Bu(t, i), depthTest: !1, depthWrite: !1 }), o = new rt(new ll(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const lb = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function be(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), lb(n.material));
  });
}
const Mr = 1e6, cb = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, La = 10, ub = 42, db = 4e3, fb = Math.PI / 12, Va = 1.8, hb = 2, Fa = 0.9, pb = 320, Is = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Hu(e, t) {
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
const Ia = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Oa = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function mb(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? Ia(t) : [], a = e ? Ia(e) : [];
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
    d = !1, Oa(s), n.onDone();
  };
  return f = r(h), () => {
    d && (d = !1, f && o(f), Oa(s));
  };
}
const gb = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), yb = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Gu(e, t, n) {
  if (!e.controls) return !1;
  const i = new Z().fromArray(t.position), r = new Z().fromArray(t.target);
  if (!ju(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new Z()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), zu(e.camera, n);
}
function xb(e, t) {
  return !e.controls || !ju(e.camera.position, e.controls.target, t) ? !1 : zu(e.camera, t);
}
function bb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function bt(e, t) {
  e.plate && (e.scene.remove(e.plate), be(e.plate), e.plate = null);
  const n = t ?? vb(e);
  e.plateSize = n, n && (e.plate = Bx(n, e.pitch), e.scene.add(e.plate));
}
function vb(e) {
  if (!e.part) return null;
  const t = new Jt().setFromObject(e.part).getSize(new Z()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Hi(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && _u(e.part, e.explode, n), e.marks.visible = e.explode === 0, kb(e);
}
const wb = 1.1;
function qu(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new Z(), added: 0 };
}
function kb(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, qu(e), e.explode) {
    const t = Wu(e.part), n = t.getCenter(new Z()).sub(e.box.getCenter(new Z())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Id()).radius / Math.sin(r) * wb, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Ba(e, t) {
  if (!e.part) return;
  qu(e), e.explode && _u(e.part, 0), e.box = tb(e.part), e.size = e.box.getSize(new Z()).length(), e.quiet = !0, !(e.framed ? xb(e, e.box) : t && Gu(e, t, e.box)) && e.controls && jx(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function $a(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), be(t.group));
}
function Tb(e) {
  const t = e.controls;
  if (!t || Is()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = H.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, fb * Hu(l, J.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ku(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), be(e.purge), e.purge = null);
}
function Sb(e) {
  if (!e.plate || !e.plateSize || Is()) return !1;
  const [t, n] = e.plateSize, i = $x(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Hu(a / Va, J.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Va - hb;
    if (r.opacity = c <= 0 ? Fa : Fa * (1 - Math.min(1, c / H.settle)), e.render(), c < H.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    Ku(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function ja(e, t, n) {
  !t || n.current || (n.current = Sb(e));
}
function Un(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Ab(e) {
  if (Un(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || t.name === "context" || t.name === "target"))
        for (const n of nb(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function zt(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const f of e.writers) f.visible = !1;
    e.plane.constant = Mr, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Mr, e.render();
    return;
  }
  const n = Wu(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = cb[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const f of e.writers) f.visible = !0;
  const c = n.getSize(new Z()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new Z()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function _t(e, t, n, i) {
  for (const s of e.marks.children) be(s);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, o = Math.max(0.6, e.size / 90);
  t.forEach((s, a) => {
    if (s.face && s.face.length) {
      const c = rb(s.face, s.severity, e.plane, ve);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Fx, c.add(sb(s.face, e.plane, ve))), e.marks.add(c), e.glows.push(c);
    }
    if (!s.where) return;
    const l = ab(
      [s.where[0] + r.x, s.where[1] + r.y, s.where[2] + r.z],
      s.severity,
      o,
      ve
    );
    e.marks.add(l);
  });
  for (const s of i ?? []) {
    const a = ob(s.line, s.at, o, e.plane, ve);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function za(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function N2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, bed: a, up: l, section: c, camera: f, settleKey: d, purge: h, explode: p, className: m } = e, [g, x] = B(!1), b = V(null), w = V(null), v = V(null), S = V(null), N = V(e);
  N.current = e;
  const C = V(!1), A = V([]), P = V(null), E = e.anchors ?? [], k = E.map((T) => `${T.key}@${T.point.join(",")}`).join("|");
  $(() => {
    w.current?.render();
  }, [k]), $(() => {
    const T = b.current;
    if (!T) return;
    const L = new Ed();
    L.background = new js(Pr().stage);
    const I = new Dd(45, 1, 0.1, 1e4);
    I.up.set(0, 0, 1);
    const U = new Qt(), W = new Qt();
    U.add(W), L.add(U);
    for (const X of Ox()) L.add(X);
    const R = ib();
    L.add(R);
    const M = {
      renderer: null,
      scene: L,
      camera: I,
      controls: null,
      plane: new Rd(new Z(0, 0, -1), Mr),
      root: U,
      marks: W,
      cap: R,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: La,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      lit: null,
      pieces: 0,
      eased: { shift: new Z(), added: 0 },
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
    w.current = M, T.__nurbViewer = M;
    const ne = document.createElement("canvas");
    ne.addEventListener("webglcontextrestored", (X) => {
      M.renderer?.getContext().isContextLost() ? X.stopImmediatePropagation() : M.render();
    });
    try {
      M.renderer = new Ld({ canvas: ne, antialias: !0, stencil: !0 });
    } catch {
      T.setAttribute("data-nogl", "");
    }
    const ie = M.renderer?.domElement ?? null;
    M.renderer && ie && (M.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), M.renderer.localClippingEnabled = !0, ie.className = "block h-full w-full", T.appendChild(ie), M.controls = new Od(I, ie), M.controls.enableDamping = !0, M.controls.dampingFactor = 0.0533);
    const ye = () => {
      if (M.raf = 0, !M.renderer || !M.controls) return;
      const X = M.controls.update();
      X || bb(M), M.renderer.render(L, I), M.place(), X && M.render();
    };
    M.place = () => {
      const X = M.part?.children.find((ce) => ce.isMesh && ce.name !== "context");
      for (const [ce, Ie] of (N.current.anchors ?? []).entries()) {
        const xe = A.current[ce];
        if (!xe) continue;
        const xt = X ? X.localToWorld(new Z(...Ie.point)).project(I) : null;
        if (!xt || xt.z > 1 || M.explode) {
          xe.style.visibility = "hidden";
          continue;
        }
        const $t = (xt.x + 1) / 2 * M.lastW, Je = $t > M.lastW - pb;
        xe.toggleAttribute("data-flip", Je), xe.style.visibility = "visible", xe.style.transform = `translate(${$t}px, ${(1 - xt.y) / 2 * M.lastH}px)${Je ? " translateX(-100%)" : ""}`;
      }
    }, M.render = () => {
      !M.renderer || M.raf || (M.raf = requestAnimationFrame(ye));
    };
    const Se = (X, ce) => {
      const Ie = Math.floor(X), xe = Math.floor(ce);
      !Ie || !xe || Ie === M.lastW && xe === M.lastH || (M.lastW = Ie, M.lastH = xe, M.renderer?.setSize(Ie, xe, !1), I.aspect = Ie / xe, I.updateProjectionMatrix(), M.render());
    }, Ee = new ResizeObserver((X) => {
      const ce = X[X.length - 1].contentRect;
      Se(ce.width, ce.height);
    });
    Ee.observe(T), Se(T.clientWidth, T.clientHeight);
    const Fe = () => {
      M.render(), !M.quiet && (M.camTimer && clearTimeout(M.camTimer), M.camTimer = setTimeout(() => {
        const X = N.current.onCamera;
        !X || !M.controls || X({
          position: M.camera.position.toArray(),
          target: M.controls.target.toArray()
        });
      }, 250));
    };
    M.controls?.addEventListener("change", Fe);
    const le = new MutationObserver(() => {
      L.background = new js(Pr().stage), M.plateSize && bt(M, M.plateSize), M.render();
    });
    return le.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      le.disconnect(), Ee.disconnect(), M.raf && cancelAnimationFrame(M.raf), M.nudgeRaf && cancelAnimationFrame(M.nudgeRaf), M.camTimer && clearTimeout(M.camTimer), M.generation++, M.targetGeneration++, M.controls?.removeEventListener("change", Fe), M.controls?.dispose(), Un(M), Ku(M);
      for (const X of W.children) be(X);
      $a(M), M.part && be(M.part), M.ghost && (M.ghost.geometry.dispose(), M.ghost.material.dispose()), M.plate && be(M.plate), be(R), M.renderer?.setAnimationLoop(null), M.renderer?.forceContextLoss(), M.renderer?.dispose(), ie?.remove(), delete T.__nurbViewer, w.current = null;
    };
  }, []), $(() => {
    const T = w.current;
    if (!T || !T.controls) return;
    const L = ++T.generation;
    $a(T);
    const I = () => {
      T.part && (T.root.remove(T.part), T.ghost && T.part.remove(T.ghost), be(T.part), T.part = null);
    };
    if (!t) {
      I(), ge(T, null), T.pieces = 0, N.current.onPieces?.(0), bt(T, N.current.bed), Un(T), _t(T, [], null, null), zt(T, N.current.section);
      return;
    }
    new zs().loadAsync(t).then((U) => {
      if (L !== T.generation) {
        be(U.scene);
        return;
      }
      const W = Gx(U.scene, T.plane, ve);
      if (T.loaded = L, !W.children.length) {
        I(), be(W), Un(T), _t(T, [], null, null), zt(T, N.current.section);
        return;
      }
      const R = T.part;
      R && T.ghost && R.remove(T.ghost), T.ghost && W.add(T.ghost), za(W, N.current.scenery ?? !0), T.root.add(W), T.part = W, ge(T, null), T.pieces = qx(W), Ba(T, N.current.camera), Hi(T, N.current.explode ?? 0, N.current.up), N.current.onPieces?.(T.pieces), bt(T, N.current.bed), ja(T, N.current.purge, C), S.current = N.current.camera ?? null, Ab(T), zt(T, N.current.section), _t(T, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges), R && Is() ? (T.root.remove(R), be(R)) : R && (T.fading = {
        group: R,
        cancel: mb(R, W, {
          seconds: H.settle,
          render: T.render,
          onDone: () => {
            T.fading = null, T.root.remove(R), be(R), T.render();
          }
        })
      }), T.render();
    }).catch((U) => {
      L === T.generation && console.warn(`ViewerIsland: could not load ${t}`, U);
    });
  }, [t]);
  const j = (i ?? [0, 0, 0]).join(",");
  $(() => {
    const T = w.current;
    if (!T || !T.controls) return;
    const L = ++T.targetGeneration;
    if (T.ghost && (T.ghost.parent?.remove(T.ghost), T.ghost.geometry.dispose(), T.ghost.material.dispose(), T.ghost = null), !n) {
      T.render();
      return;
    }
    new zs().loadAsync(n).then((I) => {
      if (L !== T.targetGeneration) {
        be(I.scene);
        return;
      }
      const U = yb(I.scene);
      if (!U) return;
      U.attributes.normal || U.computeVertexNormals();
      const W = new rt(
        U,
        new Vr({
          color: ve.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Fr,
          clippingPlanes: [T.plane]
        })
      );
      W.name = "target";
      const R = j.split(",").map(Number);
      W.position.set(R[0], R[1], R[2]), T.ghost = W, T.part?.add(W), T.render();
    }).catch(() => {
    });
  }, [n, j]), $(() => {
    const T = w.current;
    !T || T.loaded !== T.generation || _t(T, r ?? [], o, s);
  }, [r, o, s]), $(() => {
    const T = w.current;
    T && (za(T.part, e.scenery ?? !0), T.render());
  }, [e.scenery]), $(() => {
    const T = w.current;
    T && (bt(T, a), T.render());
  }, [a?.[0], a?.[1], !a]);
  const D = V(d);
  $(() => {
    const T = w.current, L = D.current;
    D.current = d, !(!T || d === void 0 || d === L) && Tb(T);
  }, [d]), $(() => {
    const T = w.current;
    T && ja(T, h, C);
  }, [h, a?.[0], a?.[1]]), $(() => {
    let T = null;
    const L = () => {
      x(!0), T && clearTimeout(T), T = setTimeout(() => x(!1), db);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), T && clearTimeout(T);
    };
  }, []), $(() => {
    const T = w.current;
    T && (T.pitch = g ? ub : La, bt(T, N.current.bed), T.render());
  }, [g]);
  const G = (l ?? [0, 0, 1]).join(",");
  $(() => {
    const T = w.current;
    if (!T) return;
    const L = new Z(...G.split(",").map(Number)).normalize();
    T.root.quaternion.setFromUnitVectors(L, new Z(0, 0, 1)), T.root.updateMatrixWorld(!0), T.part && (Ba(T, N.current.camera), Hi(T, T.explode, N.current.up), bt(T, N.current.bed), zt(T, N.current.section), _t(T, N.current.findings ?? [], N.current.highlight, N.current.sharpEdges)), T.render();
  }, [G]), $(() => {
    const T = w.current;
    T && zt(T, c);
  }, [c]), $(() => {
    const T = w.current;
    T && Hi(T, p ?? 0, N.current.up);
  }, [p]);
  const he = !!e.onPick;
  $(() => {
    const T = w.current;
    T && he && ge(T, null);
  }, [he]), $(() => {
    const T = w.current;
    if (!T || !T.part || !f || gb(f, S.current)) return;
    S.current = f, T.quiet = !0;
    const L = Gu(T, f, T.box);
    T.quiet = !1, L && T.render();
  }, [f]);
  const Me = (T, L) => {
    const I = b.current?.getBoundingClientRect();
    if (!I?.width || !I.height) return null;
    const U = new Vd();
    return U.setFromCamera(
      new Fd((T.clientX - I.left) / I.width * 2 - 1, -((T.clientY - I.top) / I.height) * 2 + 1),
      L.camera
    ), U;
  }, ge = (T, L, I) => {
    const U = P.current, W = b.current?.getBoundingClientRect();
    U && W && L && I ? (U.textContent = `Open ${$e(L)}`, U.style.transform = `translate(${I.clientX - W.left + 14}px, ${I.clientY - W.top + 14}px)`, U.style.visibility = "visible") : U && (U.style.visibility = "hidden"), b.current && (b.current.style.cursor = L ? "pointer" : ""), !(L === T.lit || !T.part) && (T.lit = L, eb(T.part, L), T.render());
  };
  return /* @__PURE__ */ y(
    "div",
    {
      ref: b,
      className: F("relative block h-full w-full", e.onPick && "cursor-crosshair", m),
      onPointerDown: (T) => {
        v.current = [T.clientX, T.clientY];
      },
      onPointerMove: (T) => {
        const L = w.current, { onPiece: I, onPick: U } = N.current;
        if (!L?.part || !L.pieces || !I || U || T.buttons) return;
        const W = Me(T, L);
        ge(L, W ? Da(L.part, W, L.plane, L.cutting) : null, T);
      },
      onPointerLeave: () => {
        const T = w.current;
        T && ge(T, null);
      },
      onPointerUp: (T) => {
        const L = v.current;
        v.current = null;
        const I = w.current, { onHighlight: U, onPick: W, onPiece: R } = N.current;
        if (!L || !I || !U && !W && !R || Math.hypot(T.clientX - L[0], T.clientY - L[1]) > 5) return;
        const M = Me(T, I);
        if (!M) return;
        if (W) {
          const ye = (I.part?.children ?? []).filter((le) => le.isMesh), Se = (le) => !I.cutting || I.plane.distanceToPoint(le.point) >= 0, Ee = M.intersectObjects(ye.filter((le) => le.name !== "context"), !1).find(Se), Fe = Ee ?? M.intersectObjects(ye.filter((le) => le.name === "context" && le.visible), !1).find(Se);
          if (Fe?.face) {
            const le = Fe.object.worldToLocal(Fe.point.clone()), X = Fe.face.normal;
            W({ point: [le.x, le.y, le.z], normal: [X.x, X.y, X.z], on: Ee ? "part" : "object" });
          }
          return;
        }
        const ne = I.marks.visible ? M.intersectObjects(I.glows, !1).find((ye) => !I.cutting || I.plane.distanceToPoint(ye.point) >= 0) : void 0;
        if (ne) {
          U?.(ne.object.userData.finding);
          return;
        }
        const ie = R && I.part ? Da(I.part, M, I.plane, I.cutting) : null;
        if (ie && R) {
          ge(I, null), R(ie);
          return;
        }
        U?.(null);
      },
      children: [
        E.map((T, L) => /* @__PURE__ */ u(
          "div",
          {
            ref: (I) => {
              A.current[L] = I;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (I) => I.stopPropagation(),
            onPointerUp: (I) => I.stopPropagation(),
            children: T.node
          },
          T.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: P,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        g && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const Cb = J.out, Nb = { duration: H.settle, ease: Cb }, Pb = { duration: 0 };
function Mb({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = B("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = Q(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), f = Q(() => {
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
  return $(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: f, pending: n === "pending" };
}
function Eb({ still: e }) {
  return /* @__PURE__ */ y(
    _.svg,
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
function _a({ d: e, extra: t }) {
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
function Db({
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
  const c = te(), { status: f, run: d, pending: h } = Mb({ action: r, resetAfter: o }), p = c ? Pb : Nb, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Eb, { still: c === !0 || f !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(_a, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(_a, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((x) => x.key === f) ?? m[0];
  return /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u(
      ke,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (nt("press"), d());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((x) => /* @__PURE__ */ y(
          _.span,
          {
            initial: !1,
            animate: x.key === f ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f === "success" ? n : f === "error" ? i : "" })
  ] });
}
function Ut(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Rb({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = de(() => o.map((x) => typeof x == "number" ? { value: x } : x), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const f = de(() => a.findIndex((x) => Ut(x.value) === Ut(e)), [a, e]), d = V(f);
  d.current = f;
  const h = V(!1), p = Q(
    (x) => {
      let b = -1, w = l;
      for (let v = 0; v < a.length; v += 1) {
        const S = Math.abs(x - a[v].value);
        S <= w && (w = S, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((x - n) / r) * r;
    },
    [l, a, n, r]
  ), m = Q(
    (x) => {
      const b = Number(x.target.value);
      if (!Number.isFinite(b)) return;
      const w = h.current;
      h.current = !1;
      const v = Ut(Math.min(i, Math.max(n, w ? b : p(b)))), S = a.findIndex((N) => Ut(N.value) === v);
      S >= 0 && S !== d.current && nt("tick"), v !== Ut(e) && c.current(v);
    },
    [a, i, n, p, e]
  ), g = Q((x) => {
    (x.key.startsWith("Arrow") || x.key === "PageUp" || x.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: g, activeDetent: f, detents: a, activeLabel: a[f]?.label };
}
function Lb({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: F("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: F(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const Yu = J.out, Xu = 2.5, Dn = 20, Vb = 10;
function Fb({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = B(0), [o, s] = B("idle"), a = V("idle"), l = V(!1), c = V(0), f = V(0), d = V(0), h = V(null), p = V(e);
  p.current = e;
  const m = Q((v) => {
    a.current = v, s(v);
  }, []), g = Q(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), x = Q(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, m("holding"), nt("press"), d.current)) return;
      f.current = performance.now();
      const S = (N) => {
        const C = Math.min(64, N - f.current);
        if (f.current = N, c.current += l.current ? C : -C * Xu, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(Dn), m("committed"), p.current();
          return;
        }
        if (c.current <= 0) {
          d.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const A = Math.min(Dn, Math.floor(c.current / t * Dn));
        r((P) => P === A ? P : A), d.current = requestAnimationFrame(S);
      };
      d.current = requestAnimationFrame(S);
    },
    [n, t, m]
  ), b = Q(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return $(() => {
    const v = () => b(), S = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), x({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(v.clientX - S.x, v.clientY - S.y) > Vb && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), x());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: o, progress: i / Dn, reset: g };
}
function Ib({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = Fb({ onConfirm: i, holdMs: n, disabled: o }), f = te(), d = Pe(), h = l === "committed", p = Math.round(n / 100) / 10, m = ru(0), g = b0(m, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return $(() => {
    if (!h) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [h, c]), $(() => {
    if (f) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = ji(m, 1, { duration: H.tick, ease: "linear" });
      return () => w.stop();
    }
    const x = m.get();
    if (l === "holding") {
      const w = ji(m, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const b = ji(m, 0, { duration: n * x / Xu / 1e3, ease: Yu });
    return () => b.stop();
  }, [l, n, f, m]), /* @__PURE__ */ y(
    ke,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Ua, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          _.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Ua, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ y("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Ua({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: H.settle, ease: Yu };
  return /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      _.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ y(
      _.span,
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
const Ob = J.out;
function Bb({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = V(null), a = V(null);
  return $(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ y(
    _.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: H.settle, ease: Ob },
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
          /* @__PURE__ */ u(ke, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(Ib, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(ke, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const $b = J.out;
function Os({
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
  const [p, m] = B(!1), [g, x] = B(""), [b, w] = B(), v = V(null), S = V(null), N = V(null), C = Pe(), A = V(d);
  A.current = d, $(() => {
    A.current?.(p), p || x("");
  }, [p]);
  const P = g.trim().toLowerCase(), E = P ? t.filter((k) => typeof k.label == "string" && k.label.toLowerCase().includes(P)) : t;
  return It(() => {
    if (!p || !l) return;
    const k = N.current?.getBoundingClientRect();
    k && w({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - k.top + 4 } : { top: k.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - k.right } : { left: k.left }
    });
  }, [p, l, n, i]), $(() => {
    if (!p) return;
    const k = (D) => {
      const G = D.target;
      !v.current?.contains(G) && !S.current?.contains(G) && m(!1);
    }, j = (D) => {
      D.key === "Escape" && (m(!1), N.current?.focus());
    };
    return document.addEventListener("pointerdown", k), document.addEventListener("keydown", j), () => {
      document.removeEventListener("pointerdown", k), document.removeEventListener("keydown", j);
    };
  }, [p]), /* @__PURE__ */ y("div", { ref: v, className: F("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: N,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": C,
        disabled: c,
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), m((j) => !j);
        },
        onKeyDown: (k) => k.stopPropagation(),
        className: F(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          f ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(z, { name: "dots" })
      }
    ),
    ed(
      l,
      /* @__PURE__ */ u(me, { children: p ? /* @__PURE__ */ y(
        Ju,
        {
          id: C,
          ref: S,
          style: l ? b ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: F(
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
                  ref: jb,
                  value: g,
                  onChange: (k) => x(k.target.value),
                  onKeyDown: (k) => {
                    k.key === "Enter" && E[0] && (E[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && E.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Zu,
              {
                items: E,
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
function Qu() {
  const [e, t] = B(null), [n, i] = B(), r = V(null), o = Pe();
  It(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), $(() => {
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
  }, a = ed(
    !0,
    /* @__PURE__ */ u(me, { children: e ? /* @__PURE__ */ u(
      Ju,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Zu,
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
function Zu({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(q, { children: e.map((i, r) => /* @__PURE__ */ y(Rr, { children: [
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
        className: F(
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
function Ju({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = lg();
  return /* @__PURE__ */ u(
    _.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: H.tick, ease: $b },
      style: n,
      className: i,
      children: r
    }
  );
}
function jb(e) {
  e?.focus({ preventScroll: !0 });
}
function ed(e, t) {
  return e && typeof document < "u" ? cl(t, document.body) : t;
}
const Wa = "chrome flex h-[30px] items-center rounded-[3px] border border-line transition-colors focus-visible:outline-2 focus-visible:outline-accent";
function zb({ variants: e, current: t, dirty: n, onPick: i, onSave: r, onDelete: o }) {
  const [s, a] = B(!1), [l, c] = B(""), [f, d] = B(!1), [h, p] = B(null), [m, g] = B(null), x = l.trim(), b = e.some((C) => C.name === x), w = () => {
    c(t?.name ?? ""), p(null), a(!0);
  }, v = async (C) => {
    if (C.preventDefault(), !(!x || f)) {
      d(!0), p(null);
      try {
        await r(x), a(!1);
      } catch (A) {
        p(A instanceof Error ? A.message : "That variant did not save.");
      } finally {
        d(!1);
      }
    }
  };
  if (s)
    return /* @__PURE__ */ y("form", { className: "flex flex-col gap-1.5 pb-3", onSubmit: (C) => {
      v(C);
    }, children: [
      /* @__PURE__ */ u(Ha, { htmlFor: "variant-name", children: "Save these values as" }),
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
              disabled: !x || f,
              className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
              children: f ? "Saving" : b ? "Replace" : "Save"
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
        /* @__PURE__ */ u("p", { className: F("text-xs leading-4", h ? "text-fail" : "text-muted"), children: h ?? (b ? `${x} gets these values in place of the ones it has.` : "Pick it here later. The part's defaults stay as they are.") })
      ] })
    ] });
  const S = t?.name ?? (n ? "Not saved" : "Defaults"), N = [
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
      Bb,
      {
        title: `Delete ${m}?`,
        onCancel: () => g(null),
        onConfirm: () => {
          o(m), g(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(Ha, { children: "Variant" }),
    /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5 px-4", children: [
      e.length > 0 ? /* @__PURE__ */ u(
        Os,
        {
          label: "Pick a variant",
          items: N,
          align: "left",
          className: "min-w-0 flex-1",
          menuClassName: "min-w-[200px]",
          triggerClassName: F(Wa, "w-full gap-2 px-2.5"),
          trigger: (C) => /* @__PURE__ */ y(q, { children: [
            /* @__PURE__ */ u("span", { className: F("min-w-0 flex-1 truncate text-left text-[13px] font-medium", t ? "text-ink" : "text-ink-soft"), children: S }),
            /* @__PURE__ */ u(z, { name: C ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
          ] })
        }
      ) : /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 text-xs leading-4 text-muted", children: "Save these values under a name to come back to them." }),
      /* @__PURE__ */ u("button", { type: "button", onClick: w, className: F(Wa, "mono-label shrink-0 px-2.5 text-ink-soft hover:border-accent hover:text-ink"), children: "Save as new" })
    ] })
  ] });
}
function Ha({ children: e, htmlFor: t }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("label", { htmlFor: t, className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function _b(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -nd(e));
  return { lo: Vt(Math.floor(n / r) * r, r), hi: Vt(Math.ceil(i / r) * r, r), step: r };
}
function td(e, t) {
  const n = _b(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function nd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Vt(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Ub = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color"]);
function ri(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Ub.has(e.kind);
}
const Gi = 200;
function Wb(e, t) {
  const n = {};
  for (const i of e) {
    if (!ri(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function Hb(e, t, n, i) {
  const r = e.filter(ri), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const Gb = /wall|thickness|lip|rim|shell/;
function qb(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = td(e, !1), a = (f) => Number.isFinite(f) && f >= r && f <= o, l = [{ value: e.default, label: i }];
  for (const f of t ?? [])
    a(f.value_mm) && l.push({ value: f.value_mm, label: "measured" });
  if (Gb.test(e.name.toLowerCase()) && n > 0)
    for (let f = 2; f * n <= o; f += 1) {
      const d = Vt(f * n, 1e-3);
      a(d) && l.push({ value: d, label: `${f} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const f of l) {
    const d = Vt(f.value, s);
    c.has(d) || c.set(d, f);
  }
  return [...c.values()].sort((f, d) => f.value - d.value);
}
const Ga = J.out, qa = "mm", Ka = 4, Kb = 60, Ya = 6;
function vt(e, t, n) {
  return String(t ? Math.round(e) : Vt(e, n));
}
function Yb(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Xe(e) {
  return e.replace(/_/g, " ");
}
function Rn({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function vn({ param: e, onReset: t }) {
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
function Xb({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = td(t, l), f = Math.min(c.lo, n), d = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -nd(n)), [p, m] = B(() => vt(n, l, h)), g = V(!1);
  if (!g.current) {
    const R = vt(n, l, h);
    R !== p && m(R);
  }
  const x = te(), b = de(
    () => qb(t, r, o, s),
    [t, r, o, s]
  ), w = Rb({
    value: n,
    onValueChange: a,
    min: f,
    max: d,
    step: h,
    detents: b,
    pull: (d - f) * 0.045
  }), [v, S] = B(null), [N, C] = B(0);
  $(() => {
    if (!v) return;
    C(v.end === "max" ? 3 : -3);
    const R = setTimeout(() => C(0), x ? 0 : H.tick * 1e3), M = setTimeout(() => S(null), 1200);
    return () => {
      clearTimeout(R), clearTimeout(M);
    };
  }, [v, x]);
  const A = (R) => S({ end: R }), P = (R) => {
    if (l) {
      a(Math.round(Number(R.target.value)));
      return;
    }
    w.onChange(R);
  }, E = V(!1), k = V(!1), j = (R) => {
    R.button === 0 && (E.current = !0, k.current = !1);
  }, D = (R) => {
    if (!E.current) return;
    const M = R.currentTarget.getBoundingClientRect(), ne = R.clientX > M.right + Ya ? "max" : R.clientX < M.left - Ya ? "min" : null;
    if (!ne) {
      k.current = !1;
      return;
    }
    k.current || (ne === "max" && n >= d ? (k.current = !0, A("max")) : ne === "min" && n <= f && (k.current = !0, A("min")));
  }, G = () => {
    E.current = !1, k.current = !1;
  }, he = (R) => {
    const M = R.key === "ArrowRight" || R.key === "ArrowUp" || R.key === "PageUp", ne = R.key === "ArrowLeft" || R.key === "ArrowDown" || R.key === "PageDown";
    M && n >= d ? A("max") : ne && n <= f && A("min"), w.onKeyDown(R);
  }, Me = () => {
    g.current = !1;
    const R = Number(p), M = l ? Math.round(R) : R;
    if (p.trim() === "" || !Number.isFinite(R) || M === n) {
      m(vt(n, l, h));
      return;
    }
    a(M);
  }, ge = (R, M, ne) => {
    const ie = l ? Math.round(R + M * ne) : Vt(R + M * ne, ne);
    return ie !== n && a(ie), ie;
  }, T = V(null), L = V(0), I = (R) => {
    R.button === 0 && (T.current = { x: R.clientX, from: n, step: h, scrubbing: !1 });
  }, U = (R) => {
    const M = T.current;
    if (!M) return;
    const ne = R.clientX - M.x;
    if (!M.scrubbing) {
      if (Math.abs(ne) < Ka) return;
      M.scrubbing = !0, R.currentTarget.setPointerCapture?.(R.pointerId);
    }
    const ie = n;
    if (ge(M.from, Math.round(ne / Ka), M.step) === ie) return;
    const Se = Date.now();
    Se - L.current >= Kb && (L.current = Se, nt("tick"));
  }, W = (R) => {
    const M = T.current;
    T.current = null, M?.scrubbing && R.currentTarget.hasPointerCapture?.(R.pointerId) && R.currentTarget.releasePointerCapture(R.pointerId);
  };
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Xe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(vn, { param: t, onReset: () => a(t.default) }) : null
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
            onBlur: Me,
            onPointerDown: I,
            onPointerMove: U,
            onPointerUp: W,
            onPointerCancel: W,
            onKeyDown: (R) => {
              if (R.key === "Enter" && Me(), R.key === "Escape") {
                const M = T.current;
                T.current = null, g.current = !1, M?.scrubbing ? a(M.from) : m(vt(n, l, h));
              }
              (R.key === "ArrowUp" || R.key === "ArrowDown") && (R.preventDefault(), ge(n, (R.key === "ArrowUp" ? 1 : -1) * (R.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: F(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ y(
      _.div,
      {
        className: "relative",
        animate: { x: N },
        transition: { duration: x ? 0 : H.tick, ease: Ga },
        children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "range",
              min: f,
              max: d,
              step: h,
              value: n,
              onChange: P,
              onKeyDown: he,
              onPointerDown: j,
              onPointerMove: D,
              onPointerUp: G,
              onPointerCancel: G,
              onLostPointerCapture: G,
              "aria-label": Xe(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": d === f ? 0 : (n - f) / (d - f) }
            }
          ),
          /* @__PURE__ */ u(Lb, { detents: w.detents, min: f, max: d, activeDetent: w.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(me, { children: v ? /* @__PURE__ */ u(
      _.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: x ? 0 : H.settle, ease: Ga },
        className: "mono-caption text-accent-ink",
        children: v.end === "max" ? `${vt(d, l, h)} ${qa} · widest this will go` : `${vt(f, l, h)} ${qa} · thinnest this will go`
      }
    ) : null })
  ] });
}
function Qb({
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
        className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Xe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(vn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Xe(t.name),
        onClick: () => r(!n),
        className: F(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: F(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function Zb({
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
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Xe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(vn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Gi * 0.8 ? /* @__PURE__ */ y("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Gi
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: Gi,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: F(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Jb({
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
          className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Xe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(vn, { param: t, onReset: () => r(t.default) }) : null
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
            className: F(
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
const Xa = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function ev({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Xa.some((a) => a.hex === o);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: F("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Xe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(vn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: F("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Xa.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: F(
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
          className: F(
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
              "aria-label": `${Xe(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function P2({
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
  note: f,
  onSuggestColors: d,
  variants: h = [],
  onSaveVariant: p,
  onDeleteVariant: m
}) {
  const g = de(() => e.filter(ri), [e]), x = de(() => e.filter((D) => !ri(D)), [e]), b = g.filter((D) => D.kind === "bool"), w = g.filter((D) => D.kind === "int" || D.kind === "float"), v = [...g.filter((D) => D.kind === "str"), ...g.filter((D) => D.kind === "choice")], S = g.filter((D) => D.kind === "color"), N = de(() => Wb(e, i), [e, i]), C = Object.keys(N).length, [A, P] = B(null), E = de(() => Hb(e, i, h, A), [e, i, h, A]), k = Pe(), j = (D, G) => {
    r({ ...i, [D]: G });
  };
  return g.length === 0 && !d ? null : /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ y("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(z, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3", children: [
      p && g.length > 0 ? /* @__PURE__ */ u(
        zb,
        {
          variants: h,
          current: E,
          dirty: C > 0,
          onPick: (D) => {
            P(D?.name ?? null), r(D ? { ...D.values } : {});
          },
          onSave: async (D) => {
            await p(D), P(D);
          },
          onDelete: (D) => m?.(D)
        }
      ) : null,
      x.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Rn, { children: "Set by the plan" }),
        /* @__PURE__ */ u("dl", { className: "flex flex-col", children: x.map((D) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: D.description, children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(z, { name: "lock" }) }),
          /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Xe(D.name) }),
          /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[D.name] ?? D.default) })
        ] }, D.name)) })
      ] }) : null,
      v.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Rn, { children: "Yours to set" }),
        /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: v.map((D) => {
          const G = D.kind === "str" ? Zb : Jb;
          return /* @__PURE__ */ u(
            G,
            {
              id: `${k}${D.name}`,
              param: D,
              value: String(i[D.name] ?? D.default),
              dirty: D.name in N,
              onValue: (he) => j(D.name, he)
            },
            D.name
          );
        }) })
      ] }) : null,
      S.length > 0 || d ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Rn, { children: "Colors" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 pb-2", children: [
          S.map((D) => /* @__PURE__ */ u(
            ev,
            {
              id: `${k}${D.name}`,
              param: D,
              value: String(i[D.name] ?? D.default),
              dirty: D.name in N,
              onValue: (G) => j(D.name, G)
            },
            D.name
          )),
          d ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              title: "Writes the request in the chat for you to send",
              onClick: () => d(S.length > 0),
              className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
              children: [
                /* @__PURE__ */ u(z, { name: "chat" }),
                S.length > 0 ? "Suggest other colors" : "Suggest colors"
              ]
            }
          ) }) : null
        ] })
      ] }) : null,
      b.length + w.length > 0 ? /* @__PURE__ */ u(Rn, { children: "Yours to drag" }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3", children: [
        b.map((D) => /* @__PURE__ */ u(
          Qb,
          {
            id: `${k}${D.name}`,
            param: D,
            value: i[D.name] ?? D.default,
            dirty: D.name in N,
            onValue: (G) => j(D.name, G)
          },
          D.name
        )),
        w.map((D) => /* @__PURE__ */ u(
          Xb,
          {
            id: `${k}${D.name}`,
            param: D,
            value: i[D.name] ?? D.default,
            dirty: D.name in N,
            measurements: t,
            nozzle: n,
            onValue: (G) => j(D.name, G)
          },
          D.name
        ))
      ] })
    ] }),
    l?.size_mm ? /* @__PURE__ */ y("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((D) => Math.round(D * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        s ? " · rebuilding" : null
      ] }),
      l.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ y("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          Yb(l.meshes)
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
    C > 0 ? /* @__PURE__ */ y("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ y("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          C,
          " ",
          C === 1 ? "change" : "changes"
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
        Db,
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
const id = Lr(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, f] = B(null), d = Q(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    f({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return It(d, [d]), $(() => (window.addEventListener("resize", d), window.addEventListener("scroll", d, !0), () => {
    window.removeEventListener("resize", d), window.removeEventListener("scroll", d, !0);
  }), [d]), typeof document > "u" ? null : cl(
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
}), rd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function tv(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const sd = "nurb.exportFormat";
function nv() {
  try {
    const e = localStorage.getItem(sd);
    if (rd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function M2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = B(nv), [l, c] = B(!1), [f, d] = B(null), [h, p] = B(null), m = V(null), g = V(null), x = V(null), b = V(null), w = V(0), v = V({ partId: e, revision: i, runId: r });
  $(() => {
    const A = v.current;
    A.partId === e && Object.is(A.revision, i) && Object.is(A.runId, r) || (v.current = { partId: e, revision: i, runId: r }, w.current += 1, d(null), p(null));
  }, [e, i, r]), $(() => {
    if (!l) return;
    const A = (E) => {
      const k = E.target;
      m.current?.contains(k) || b.current?.contains(k) || c(!1);
    }, P = (E) => {
      if (E.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (E.key !== "ArrowDown" && E.key !== "ArrowUp") return;
      const k = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (k.length === 0) return;
      E.preventDefault();
      const j = E.key === "ArrowDown" ? 1 : -1, D = k.indexOf(document.activeElement), G = D === -1 ? j === 1 ? 0 : k.length - 1 : (D + j + k.length) % k.length;
      k[G].focus();
    };
    return document.addEventListener("pointerdown", A), document.addEventListener("keydown", P), () => {
      document.removeEventListener("pointerdown", A), document.removeEventListener("keydown", P);
    };
  }, [l]);
  const S = async (A, P) => {
    const E = ++w.current;
    d(A), p(null);
    try {
      await P(), E === w.current && c(!1);
    } catch (k) {
      if (E !== w.current) return;
      p(k instanceof Error ? k.message : "The export did not finish."), c(!0);
    } finally {
      E === w.current && d(null);
    }
  }, N = (A) => S(A, () => t(A)), C = (A) => {
    a(A);
    try {
      localStorage.setItem(sd, A);
    } catch {
    }
    N(A);
  };
  return /* @__PURE__ */ y("div", { ref: m, className: "relative flex-1", children: [
    /* @__PURE__ */ y("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ y(
        "button",
        {
          type: "button",
          disabled: f !== null,
          onClick: () => {
            N(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(z, { name: "download" }),
            f ? "Preparing…" : `Download ${s.toUpperCase()}`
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
          onClick: () => c((A) => !A),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(z, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ y(
      id,
      {
        ref: b,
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
                rd.map((A) => {
                  const P = f === A.format, E = s === A.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": E || void 0,
                      onClick: () => C(A.format),
                      className: F(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        E && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: A.format }),
                          E ? /* @__PURE__ */ u(z, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          P ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : A.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: A.caption })
                      ]
                    },
                    A.format
                  );
                }),
                o ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      S("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ y("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        f === "slicer" ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null
              ]
            }
          ),
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: tv(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function E2({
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
  return $(() => {
    const c = (d) => {
      const h = d.target;
      l.current?.contains(h) || s.current?.contains(h) || a();
    }, f = (d) => {
      d.key === "Escape" && a();
    };
    return document.addEventListener("pointerdown", c), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", f);
    };
  }, [a, s]), /* @__PURE__ */ y(
    id,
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
          const f = c.name === t;
          return /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": f,
              onClick: () => i(c.name),
              className: F(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(z, { name: "check" }) : null }),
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
function Bs({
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
const iv = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function D2({
  catalogue: e,
  owned: t,
  busy: n,
  error: i,
  onAdd: r,
  onClose: o
}) {
  const [s, a] = B(""), [l, c] = B(null), f = de(() => new Set(t), [t]);
  $(() => {
    const h = (p) => {
      p.key === "Escape" && o();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [o]);
  const d = de(() => {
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
              Bs,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Ls, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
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
            /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: d.length === 0 ? /* @__PURE__ */ u("p", { className: "px-5 py-4 text-[13px] leading-[18px] text-muted", children: "No printer matches that." }) : d.map((h) => /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
              /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: h.brand }),
              h.rows.map((p) => {
                const m = f.has(p.name), g = l === p.name;
                return /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    disabled: m,
                    "aria-pressed": g,
                    onClick: () => c(p.name),
                    className: F(
                      "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left transition-colors focus-visible:outline-none",
                      m ? "cursor-default text-faint" : g ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                    ),
                    children: [
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u(z, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: p.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: m ? "On your bench" : iv(p.bed) })
                    ]
                  },
                  p.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
              /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
              /* @__PURE__ */ u(ke, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
              /* @__PURE__ */ u(
                ke,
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
const rv = "" + new URL("nurb-lockup.svg", import.meta.url).href, sv = "" + new URL("nurb-mark-16.svg", import.meta.url).href, ov = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, av = "" + new URL("nurb-mark-small.svg", import.meta.url).href, lv = "" + new URL("favicon.svg", import.meta.url).href, cv = "" + new URL("auth-plane.svg", import.meta.url).href, uv = "" + new URL("ghost-bracket.svg", import.meta.url).href, dv = "" + new URL("404-squiggle.svg", import.meta.url).href, od = { lockup: rv, mark: sv, markOutline: ov, markSmall: av, favicon: lv, authPlane: cv, ghostBracket: uv, squiggle: dv }, ad = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Wt = 240, Ln = 148;
function et(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function ld({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((k) => k / o), c = [
    et(0, 0, 0),
    et(s, 0, 0),
    et(s, a, 0),
    et(0, a, 0),
    et(0, 0, l),
    et(s, 0, l),
    et(s, a, l),
    et(0, a, l)
  ], f = c.map((k) => k[0]), d = c.map((k) => k[1]), h = Math.min(...f), p = Math.max(...f), m = Math.min(...d), g = Math.max(...d), x = Math.min((Wt - 60) / (p - h), (Ln - 40) / (g - m)), b = Wt / 2 - (h + p) / 2 * x, w = Ln / 2 - (m + g) / 2 * x, v = (k) => `${(c[k][0] * x + b).toFixed(1)},${(c[k][1] * x + w).toFixed(1)}`, S = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, N = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, C = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, A = Wt / 2, P = Math.max(...c.map((k) => k[1])) * x + w + 6, E = (p - h) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Wt} ${Ln}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: N }),
    /* @__PURE__ */ u("polygon", { points: C })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${Wt} ${Ln}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: A, cy: P, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: N, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: C, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const fv = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', hv = fv.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function R2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: hv }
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
const pv = J.out, mv = { duration: 0 }, gv = typeof window > "u" ? $ : It;
function yv({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = B({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, gv(() => {
    const l = i.current, c = (m, g) => o((x) => x.status === m && x.instant === g ? x : { status: m, instant: g });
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
function xv({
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
  const d = te() === !0, { ref: h, status: p, instant: m } = yv({ src: e, onReady: l, onError: c }), g = p === "ready", x = d || m, b = x ? mv : { duration: H.arrive, ease: pv };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: F("relative w-full overflow-hidden rounded-[6px]", f),
      children: [
        /* @__PURE__ */ u(
          _.img,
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
            transition: b
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(z, { name: "image" }) }) : null
      ]
    }
  );
}
const Qa = 3e4;
function bv(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = B(() => Date.now());
  return $(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Qa - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Qa : !1;
}
function L2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = F0(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = cu(e.builtAt), l = e.status === "failed", c = e.status === "building", f = e.status === "draft", d = bv(c, e.buildingSince), h = Qu(), p = pl(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${f ? "bg-raised/60" : "bg-ground"}`,
            children: f ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ u(
                xv,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(ld, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Os,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(vv, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(z, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(z, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          f ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (f ? "" : an(e.revision)) })
        ] })
      ]
    }
  );
}
function vv({ name: e, onDone: t }) {
  const [n, i] = B(e), r = V(!1), o = (s) => {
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
function V2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Qu(), r = pl(), o = cu(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: F(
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
            ) : /* @__PURE__ */ u(ld, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Os,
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
function F2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: ad(od.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ke, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ke, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null
  ] });
}
function I2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set."
}) {
  return /* @__PURE__ */ y("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: ad(od.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function O2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: F("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function wv({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: F("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function B2({ children: e, className: t }) {
  return /* @__PURE__ */ u(wv, { className: F("items-center justify-center", t), children: e });
}
function $2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function j2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function kv({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: F("flex h-full items-center px-4", t), children: e });
}
function z2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(kv, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function _2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: F("flex h-full items-center gap-1 px-3", t), children: e });
}
function U2({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ y("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Bs,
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
function Tv(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function qi({ value: e, unit: t }) {
  return /* @__PURE__ */ y("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Sv({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function W2({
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
    /* @__PURE__ */ u(Bs, { label: "Parameters", inset: 16, trailing: e }),
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      t && t.length > 0 ? /* @__PURE__ */ y(q, { children: [
        /* @__PURE__ */ u(Sv, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: t.map((c) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(z, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: $e(c.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: c.value })
        ] }, c.name)) })
      ] }) : null,
      n
    ] }),
    /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      i ? /* @__PURE__ */ y("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(qi, { value: i.grams == null ? "-" : String(Math.round(i.grams)), unit: "g" }),
        /* @__PURE__ */ u(qi, { value: i.seconds == null ? "-" : Tv(i.seconds), unit: "hr" }),
        /* @__PURE__ */ u(qi, { value: i.heightMm == null ? "-" : String(Math.round(i.heightMm)), unit: "mm" })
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
const Av = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Cv = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function H2({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Av[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: F("shrink-0", Cv[n]), children: /* @__PURE__ */ u(z, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: F("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(z, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const Za = J.out;
function cd(e, t = 900) {
  const [n, i] = B({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
  return $(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), $(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function G2({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = cd(e, i), l = te(), c = t ? t(e) : String(e), [f, d] = B(c);
  $(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : H.settle, ease: Za }, p = { duration: l ? 0 : H.tick * 2, ease: Za };
  return /* @__PURE__ */ y(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: F(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          _.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: F(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          _.span,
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
          _.svg,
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
const Nv = J.out;
function q2({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = te(), o = e.length, { direction: s, flashing: a } = cd(o), l = a && !r, c = s === "up", f = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", d = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: F(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: f
    }
  );
  return o === 0 ? d : /* @__PURE__ */ y(q, { children: [
    d,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, p) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        _.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : H.settle, ease: Nv, delay: r ? 0 : p * 0.06 },
          children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              "aria-pressed": n === p,
              onMouseEnter: () => i?.(p),
              onClick: () => i?.(n === p ? null : p),
              className: F(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === p && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: F("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(z, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function K2({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: F(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: F("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(z, { name: "eye" }) }),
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
const Pv = J.out;
function Y2({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = te();
  return /* @__PURE__ */ u(me, { children: e ? /* @__PURE__ */ y(
    _.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : H.settle, ease: Pv },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(z, { name: "warning" }) }),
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
function X2({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const Mv = J.out;
function Q2({ open: e, expected: t }) {
  return /* @__PURE__ */ u(me, { children: e ? /* @__PURE__ */ u(Ev, { expected: t ?? null }, "building") : null });
}
function Ev({ expected: e }) {
  const t = te(), [n] = B(() => performance.now()), [i, r] = B(0), [o, s] = B(!1);
  return $(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ y(
    _.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: H.settle, ease: Mv },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: yn(i) }),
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
const Dv = J.out;
function Z2({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = te() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    _.div,
    {
      ...s,
      transition: { duration: o ? 0 : H.settle, ease: Dv },
      className: F("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(ke, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ke, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Rv = J.out, Ja = [100, 93, 97, 88, 95, 91];
function Lv(e, t) {
  return t > 1 && e === t - 1 ? 62 : Ja[(e * 7 + 3) % Ja.length];
}
function Vv({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = B(!1), o = V(0);
  return $(() => {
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
function J2({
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
  const { showSkeleton: c } = Vv({ loading: e, delay: o, minVisible: s }), f = te(), d = V(null), h = V(null), [p, m] = B(!1), g = r ?? n * i, x = { duration: f ? 0 : H.settle, ease: Rv };
  return $(() => {
    const b = d.current;
    if (!b || typeof ResizeObserver > "u") return;
    const w = () => m(b.scrollHeight - b.clientHeight > 1);
    w();
    const v = new ResizeObserver(w);
    return v.observe(b), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ y(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: g },
      className: F("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          _.div,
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
        /* @__PURE__ */ u(me, { initial: !1, children: c ? /* @__PURE__ */ u(
          _.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, w) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Lv(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const el = J.out, tl = 0.35, Fv = 2200;
function ew({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = te(), l = Pe(), [c, f] = B(0), d = e === null;
  $(() => {
    if (!d || a) return;
    const v = performance.now();
    let S = requestAnimationFrame(function N() {
      const C = tl * (1 - Math.exp(-(performance.now() - v) / Fv));
      f((A) => Math.max(A, C)), tl - C > 2e-3 && (S = requestAnimationFrame(N));
    });
    return () => cancelAnimationFrame(S);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, h), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), x = !d && m >= 1, b = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : H.settle, ease: el };
  return /* @__PURE__ */ y("div", { className: F("w-full", s), children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ y("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          _.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: w,
            children: r
          }
        ),
        /* @__PURE__ */ y(
          _.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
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
        ...b,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, S) => /* @__PURE__ */ u(
          _.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : H.tick, ease: el }
          },
          S
        )) }) : /* @__PURE__ */ u(
          _.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: w
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: x ? o : d ? r : "" })
  ] });
}
const Ki = J.out, nl = { duration: 0 }, il = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Iv({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = B(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = Q((m) => {
    o(m), a.current?.(m);
  }, []), f = Q(() => c("folded"), [c]), d = Q(() => c("open"), [c]), h = Q(() => c(s === "open" ? "folded" : "open"), [c, s]), p = Q(() => {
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
function tw({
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
  const h = te() === !0, p = Pe(), m = `${p}-body`, g = `${p}-title`, { state: x, open: b, dismissed: w, toggle: v, fold: S, dismiss: N } = Iv({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), C = !!(t || n || i), A = { duration: h ? 0 : H.settle, ease: Ki };
  return /* @__PURE__ */ y(q, { children: [
    /* @__PURE__ */ u(
      _.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: A,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: F("rounded-[12px] border", il[r].surface, d),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("flex shrink-0", il[r].mark), children: /* @__PURE__ */ u(z, { name: r === "neutral" ? "box" : "warning" }) }),
                C ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !b || (P.stopPropagation(), S());
                    },
                    "aria-expanded": b,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        _.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? nl : { duration: H.tick, ease: Ki },
                          children: /* @__PURE__ */ u(z, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Ls, { icon: "xmark", label: f, onClick: N }) : null
              ] }),
              C ? /* @__PURE__ */ u(
                _.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? nl : { height: A, opacity: { duration: H.tick, ease: Ki, delay: b ? 0.05 : 0 } },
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
const Ov = J.out, Er = { duration: 0 }, Bv = { duration: H.coast, ease: "linear", repeat: 1 / 0 };
function nw({ linger: e = 2e3 } = {}) {
  const [t, n] = B(null), i = V(0), r = V(null), o = Q(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = Q(
    (d) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...d, id: h, tone: "working" }), h;
    },
    [o]
  ), a = Q((d) => {
    n((h) => h && { ...h, ...d });
  }, []), l = Q(() => {
    o(), n(null);
  }, [o]), c = Q(
    (d) => {
      n((h) => h && { ...h, ...d, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), f = Q(
    (d) => {
      o(), n((h) => h && { ...h, ...d, tone: "fail" });
    },
    [o]
  );
  return $(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: f, dismiss: l };
}
function iw({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = te() === !0, [o, s] = B(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return $(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.`
    ));
  }, [e, l]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: F("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(me, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ y(
      _.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: Er } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? Er : { duration: H.settle, ease: Ov },
        style: { transformOrigin: "50% 0%" },
        className: "pointer-events-auto flex max-w-[320px] items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ u($v, { tone: l, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u("span", { className: "mono-caption block truncate text-muted", children: e.detail }) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(Ls, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function $v({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(z, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(z, { name: "warning" }) }) : /* @__PURE__ */ u(
    _.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Er : Bv,
      children: /* @__PURE__ */ u(z, { name: "loader" })
    }
  );
}
const jv = J.out, rl = { duration: 0 }, zv = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function rw({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = zv,
  className: r
}) {
  const o = te() === !0, [s, a] = B(0);
  $(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const f = setTimeout(() => a(e), 700);
    return () => clearTimeout(f);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ y(
    "div",
    {
      className: F(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(me, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          _.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: rl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? rl : { duration: H.settle, ease: jv },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(z, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const ud = J.out, Tt = { duration: 0 };
function _v({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function Uv({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    _.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : H.settle, ease: ud }
    }
  ) });
}
function Wv() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function Hv({ reduced: e }) {
  return /* @__PURE__ */ y(
    _.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Tt : { duration: H.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const Gv = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function sw({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = _v({ steps: e, current: t, failed: n }), l = te() === !0, [c, f] = B("");
  $(() => {
    if (!a) return;
    const h = setTimeout(() => f(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : H.settle, ease: ud };
  return /* @__PURE__ */ y("div", { className: F("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(me, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Tt },
              transition: d,
              children: /* @__PURE__ */ u(Uv, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Tt },
              transition: d,
              children: /* @__PURE__ */ u(Wv, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Tt },
              transition: d,
              children: /* @__PURE__ */ u(Hv, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            _.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Tt },
              transition: Tt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: F("mono-id min-w-0 flex-1 truncate transition-colors", Gv[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: F(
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
const qv = J.out, dd = /-?\d*\.?\d+/g, Kv = "12", Yv = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function Xv(e) {
  const t = e.match(dd);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Qv(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(dd, Kv);
    return { key: o, d: l, visible: !Xv(l) };
  });
}
function ow({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = Yv[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = de(() => Qv(s, a), [s, a]), f = te() ? { duration: 0 } : { duration: H.settle, ease: qv };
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
        _.path,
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
const fd = J.out;
function Zv({ value: e }) {
  const t = te() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    _.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : H.tick, ease: fd },
      children: e
    },
    e
  ) }) });
}
function aw({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = B(0), o = V(!1), s = e.length;
  $(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, nt("scan"));
  }, [s]);
  const a = Cs(!0), l = e[0];
  if (!l) return null;
  const c = i + s, f = Math.min(i + 1, c), d = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: F("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(Zv, { value: f }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ y("span", { className: "sr-only", children: [
        "Question ",
        f,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(_.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      _.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: H.settle, ease: fd },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ke, { variant: h.variant ?? "outline", onClick: () => d(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const Jv = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function e2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function sl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(Jv);
  if (!n) return t;
  for (const i of e2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function t2(e, t) {
  const n = sl(e), i = sl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function n2(e, t) {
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
function i2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const ol = 12;
function lw({ input: e, className: t }) {
  const [n, i] = B(null), [r, o] = B(!1), s = Cs(n !== null), a = i2(e), l = a?.before !== void 0 ? t2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], f = n2(a.before ?? "", a.after), d = r ? f : f.slice(0, ol);
  return /* @__PURE__ */ y("div", { className: F("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: F(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(_.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && f.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((h, p) => /* @__PURE__ */ y(
        "span",
        {
          className: F(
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
      !r && f.length > ol ? /* @__PURE__ */ u(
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
const hd = J.out;
function cw({ active: e, label: t = "Drop the photo here" }) {
  const n = te() === !0;
  return /* @__PURE__ */ u(me, { initial: !1, children: e ? /* @__PURE__ */ u(
    _.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : H.tick, ease: hd },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function uw({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = B(0), s = te() === !0;
  return $(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: F("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(me, { initial: !1, children: /* @__PURE__ */ u(
    _.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : H.settle, ease: hd },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  Tx as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  D2 as AddPrinterDialog,
  aw as ApprovalCard,
  k2 as AssistantMarkdown,
  xv as BlurUpImage,
  w2 as BuildCard,
  Y2 as BuildFailedBanner,
  ke as Button,
  U2 as ChatPanel,
  tw as CollapsibleBanner,
  Bb as ConfirmDialog,
  uw as CyclingPlaceholder,
  Lb as DetentMarks,
  cw as DropHint,
  lw as EditChips,
  I2 as EmptyProject,
  F2 as EmptyShelf,
  M2 as ExportMenu,
  q2 as FindingsList,
  id as Floating,
  $2 as FloatingHeader,
  kv as HeaderCell,
  j2 as HeaderDivider,
  _2 as HeaderIcons,
  z2 as HeaderStack,
  Ib as HoldToConfirm,
  z as Icon,
  Ls as IconButton,
  ow as IconMorph,
  ld as IsoBox,
  iw as LiveActivity,
  Db as LoadingButton,
  R2 as Lockup,
  S2 as MeasurementCard,
  Os as Menu,
  rw as NewItemsPill,
  Bs as PanelStrip,
  W2 as ParamRail,
  Xb as ParamSlider,
  P2 as ParamsPanel,
  L2 as PartCard,
  E2 as PrinterMenu,
  ew as ProgressBar,
  V2 as ProjectCard,
  H2 as RailDisclosure,
  Ma as SegmentedControl,
  K2 as SharpEdges,
  C2 as SizeCard,
  J2 as SkeletonSwap,
  T2 as SpecCard,
  O2 as Stage,
  Q2 as StageBuilding,
  wv as StageColumn,
  B2 as StageEmpty,
  X2 as StageNotice,
  sw as TaskSteps,
  fu as ToolStepCard,
  U0 as ToolStepGroup,
  Z2 as UpdateCard,
  G2 as ValueFlash,
  N2 as ViewerIsland,
  ri as adjustable,
  A2 as askedSizes,
  iv as bedLine,
  od as brand,
  n2 as changedLines,
  Px as changedSize,
  lu as clock,
  nt as cue,
  Hb as currentVariant,
  nd as decimals,
  t2 as diffDefaults,
  Wb as dirtyValues,
  H as duration,
  J as ease,
  yn as elapsedLabel,
  F0 as formatBbox,
  v2 as initials,
  hl as isDark,
  sl as keywordDefaults,
  f2 as readSoundPrefs,
  Jd as readThemeChoice,
  cu as relativeTime,
  an as rev,
  h2 as setSoundEnabled,
  p2 as setSoundVolume,
  m2 as setThemeChoice,
  _b as sliderRange,
  i2 as sourceEdit,
  b2 as stackLabel,
  g2 as startTheme,
  Vt as tidy,
  Mb as useAsyncAction,
  Cs as useAutoHeight,
  yv as useBlurUpImage,
  Iv as useCollapsibleBanner,
  Qu as useContextMenu,
  y2 as useCopyToClipboard,
  Fb as useHoldToConfirm,
  pl as useIsDark,
  nw as useLiveActivity,
  Vv as useSkeletonSwap,
  Rb as useSliderDetents,
  _v as useTaskSteps,
  cd as useValueFlash,
  $e as words
};
