import * as fo from "react";
import { useSyncExternalStore as zm, useState as z, useRef as V, useEffect as B, useCallback as Ne, createContext as Rn, useLayoutEffect as Qe, useId as at, useContext as Ve, useInsertionEffect as fa, useMemo as De, Children as Bm, isValidElement as jm, Fragment as ha, createElement as Wm, forwardRef as pa, Component as _m, useImperativeHandle as $d } from "react";
import { jsx as u, jsxs as b, Fragment as q } from "react/jsx-runtime";
import $ from "clsx";
import Um from "react-markdown";
import { MathUtils as Nn, Mesh as Se, Ray as Hm, Matrix4 as oi, Vector3 as R, Group as Me, MeshStandardMaterial as zd, MeshBasicMaterial as Ge, GreaterDepth as Gm, DoubleSide as Fn, IncrementWrapStencilOp as Po, BackSide as qm, AlwaysStencilFunc as Km, DecrementWrapStencilOp as Eo, FrontSide as Ym, Color as Ut, LineBasicMaterial as _t, BufferAttribute as cn, PlaneGeometry as ho, SphereGeometry as Ki, BufferGeometry as Vn, LineSegments as Li, EdgesGeometry as ma, Box3 as At, Quaternion as Wr, Frustum as Xm, SRGBColorSpace as Qm, BoxGeometry as Bd, Vector2 as Nt, Triangle as jd, Euler as ms, RingGeometry as Zm, CylinderGeometry as Jm, LatheGeometry as eg, WebGLRenderTarget as tg, Scene as gs, OrthographicCamera as ng, ShaderMaterial as Wd, DirectionalLight as ig, ShadowMaterial as rg, NeutralToneMapping as og, PCFShadowMap as sg, PMREMGenerator as ag, WebGLRenderer as lg, Plane as _d, ReplaceStencilOp as Do, NotEqualStencilFunc as cg, PerspectiveCamera as ug, Raycaster as dg, Box2 as fg, Sphere as hg } from "three";
import { LineMaterial as an } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as St } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as Cn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as pg } from "three/addons/controls/OrbitControls.js";
import { createPortal as Ud } from "react-dom";
import { GLTFLoader as zl } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as mg } from "three/addons/environments/RoomEnvironment.js";
const Hd = {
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
function gg(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Hd, e);
}
const ga = 0.05, xg = 0.05, yg = 1e-3, bg = 4;
function wg(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ga);
}
function vg(e, t, n, i) {
  const r = n.attack + n.decay + ga, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let f = 0; f < s; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function kg(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Mg(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ga));
}
function Ng(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(yg) / Math.log(e.feedback)));
}
let Lo = null;
function Sg(e) {
  if (Lo)
    return Lo;
  const t = e.createGain();
  t.gain.value = bg;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Lo = t, t;
}
function Bl(e, t, n) {
  const i = e.currentTime, r = Sg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? kg(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? wg(e, s, l, c) : vg(e, s, l, c);
  }
  const a = (Mg(t) + Ng(t.shimmer) + xg) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let hr = null, xs = !0, ys = 1;
function Gd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Tg(e) {
  typeof e == "boolean" && (xs = e);
}
function Ag(e) {
  ys = Gd(e, ys);
}
function Cg() {
  if (hr)
    return hr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    hr = new e();
  } catch {
    return null;
  }
  return hr;
}
function Pg(e = "chime", t) {
  if (!xs || !gg(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ys * Gd(t?.volume, 1);
  if (n === 0)
    return;
  const i = Cg();
  if (!i)
    return;
  const r = Hd[e];
  if (i.state === "running")
    Bl(i, r, n);
  else
    try {
      i.resume().then(() => {
        xs && i.state === "running" && Bl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const ti = "nurb-sound-enabled", xa = "nurb-sound-volume", jl = "nurb-completion-sound", ya = 0.6;
function vn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function _r(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ba(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ya;
}
function d6() {
  const e = vn(jl);
  e !== null && (e === "off" && vn(ti) === null && _r(ti, "off"), _r(jl, null));
  const t = vn(ti) !== "off", n = vn(xa), i = n === null ? ya : ba(Number(n));
  return wa(t, i), { enabled: t, volume: i };
}
function f6(e) {
  _r(ti, e ? null : "off"), wa(e, Eg());
}
function h6(e) {
  const t = ba(e);
  _r(xa, String(t)), wa(vn(ti) !== "off", t);
}
function Eg() {
  const e = vn(xa);
  return e === null ? ya : ba(Number(e));
}
function wa(e, t) {
  try {
    Tg(e), Ag(t);
  } catch {
  }
}
function Pn(e, t) {
  if (!(typeof window > "u") && vn(ti) !== "off")
    try {
      Pg(e, t);
    } catch {
    }
}
const bs = "nurb-theme", qd = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Dg() {
  let e = null;
  try {
    e = localStorage.getItem(bs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ws() {
  const e = Dg(), t = e === "dark" || e === "system" && !!qd?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function p6(e) {
  try {
    e === "system" ? localStorage.removeItem(bs) : localStorage.setItem(bs, e);
  } catch {
  }
  ws();
}
function m6() {
  ws(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), qd?.addEventListener("change", ws);
}
const En = () => document.documentElement.dataset.theme === "dark", Lg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Kd = () => zm(Lg, En, () => !1), ee = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, fe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function g6({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = z("idle"), s = V(null);
  B(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = Ne(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Ne(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Rg(l)) throw new Error("clipboard unavailable");
        Pn("success"), t?.(l), o("copied");
      } catch (c) {
        Pn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function Rg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Fg = {
  section: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ u("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ u("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ u("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ b(q, { children: [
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
  loader: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ b(q, { children: [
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
  user: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function K({ name: e, className: t, ...n }) {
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
      children: Fg[e]
    }
  );
}
const va = Rn({});
function Yi(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const Vg = typeof window < "u", Ri = Vg ? Qe : B, Xi = /* @__PURE__ */ Rn(null);
function ka(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Dn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Ct = (e, t, n) => n > t ? t : n < e ? e : n;
function vs(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let In = () => {
}, pt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (In = (e, t, n) => {
  !e && typeof console < "u" && console.warn(vs(t, n));
}, pt = (e, t, n) => {
  if (!e)
    throw new Error(vs(t, n));
});
const Ht = {}, Ma = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Na = (e) => typeof e == "object" && e !== null, Sa = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Yd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Tt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Qi = (...e) => e.reduce((t, n) => (i) => n(t(i))), si = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Ur {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ka(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Dn(this.subscriptions, t);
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
const ot = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ft = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Xd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Wl = /* @__PURE__ */ new Set();
function po(e, t, n) {
  e || Wl.has(t) || (console.warn(vs(t, n)), Wl.add(t));
}
const Ig = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Qd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Og = 1e-7, $g = 12;
function zg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Qd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > Og && ++a < $g);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Zi(e, t, n, i) {
  if (e === t && n === i)
    return Tt;
  const r = (s) => zg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Qd(r(s), t, i);
}
const Zd = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Ta = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Jd = /* @__PURE__ */ Zi(0.33, 1.53, 0.69, 0.99), Aa = /* @__PURE__ */ Ta(Jd), ef = /* @__PURE__ */ Zd(Aa), tf = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Aa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ca = (e) => 1 - Math.sin(Math.acos(e)), nf = /* @__PURE__ */ Ta(Ca), rf = /* @__PURE__ */ Zd(Ca), Bg = /* @__PURE__ */ Zi(0.42, 0, 1, 1), jg = /* @__PURE__ */ Zi(0, 0, 0.58, 1), of = /* @__PURE__ */ Zi(0.42, 0, 0.58, 1), sf = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function af(e, t) {
  return /* @__PURE__ */ sf(e) ? e[Ig(0, e.length, t)] : e;
}
const lf = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", _l = {
  linear: Tt,
  easeIn: Bg,
  easeInOut: of,
  easeOut: jg,
  circIn: Ca,
  circInOut: rf,
  circOut: nf,
  backIn: Aa,
  backInOut: ef,
  backOut: Jd,
  anticipate: tf
}, Wg = (e) => typeof e == "string", Ul = (e) => {
  if (/* @__PURE__ */ lf(e)) {
    pt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Zi(t, n, i, r);
  } else if (Wg(e))
    return pt(_l[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), _l[e];
  return e;
}, pr = [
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
function _g(e) {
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
const Ug = 40;
function cf(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = pr.reduce((w, N) => (w[N] = _g(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = o, g = () => {
    const w = Ht.useManualTiming, N = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(N - r.timestamp, Ug), 1)), r.timestamp = N, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: pr.reduce((w, N) => {
    const T = o[N];
    return w[N] = (P, C = !1, S = !1) => (n || y(), T.schedule(P, C, S)), w;
  }, {}), cancel: (w) => {
    for (let N = 0; N < pr.length; N++)
      o[pr[N]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: le, cancel: Gt, state: Re, steps: Ro } = /* @__PURE__ */ cf(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Tt, !0);
let Pr;
function Hg() {
  Pr = void 0;
}
const He = {
  now: () => (Pr === void 0 && He.set(Re.isProcessing || Ht.useManualTiming ? Re.timestamp : performance.now()), Pr),
  set: (e) => {
    Pr = e, queueMicrotask(Hg);
  }
}, ni = (e) => Math.round(e * 1e5) / 1e5, uf = (e) => (t) => typeof t == "string" && t.startsWith(e), df = /* @__PURE__ */ uf("--"), Gg = /* @__PURE__ */ uf("var(--"), Pa = (e) => Gg(e) ? qg.test(e.split("/*")[0].trim()) : !1, qg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Hl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ci = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Fi = {
  ...ci,
  transform: (e) => Ct(0, 1, e)
}, mr = {
  ...ci,
  default: 1
}, Ea = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Kg(e) {
  return e == null;
}
const Yg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Da = (e, t) => (n) => !!(typeof n == "string" && Yg.test(n) && n.startsWith(e) || t && !Kg(n) && Object.prototype.hasOwnProperty.call(n, t)), ff = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(Ea);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Xg = (e) => Ct(0, 255, e), Fo = {
  ...ci,
  transform: (e) => Math.round(Xg(e))
}, kn = {
  test: /* @__PURE__ */ Da("rgb", "red"),
  parse: /* @__PURE__ */ ff("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Fo.transform(e) + ", " + Fo.transform(t) + ", " + Fo.transform(n) + ", " + ni(Fi.transform(i)) + ")"
};
function Qg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ks = {
  test: /* @__PURE__ */ Da("#"),
  parse: Qg,
  transform: kn.transform
}, Ji = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Bt = /* @__PURE__ */ Ji("deg"), Rt = /* @__PURE__ */ Ji("%"), U = /* @__PURE__ */ Ji("px"), Zg = /* @__PURE__ */ Ji("vh"), Jg = /* @__PURE__ */ Ji("vw"), Gl = {
  ...Rt,
  parse: (e) => Rt.parse(e) / 100,
  transform: (e) => Rt.transform(e * 100)
}, Xn = {
  test: /* @__PURE__ */ Da("hsl", "hue"),
  parse: /* @__PURE__ */ ff("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Rt.transform(ni(t)) + ", " + Rt.transform(ni(n)) + ", " + ni(Fi.transform(i)) + ")"
}, Fe = {
  test: (e) => kn.test(e) || ks.test(e) || Xn.test(e),
  parse: (e) => kn.test(e) ? kn.parse(e) : Xn.test(e) ? Xn.parse(e) : ks.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? kn.transform(e) : Xn.transform(e),
  getAnimatableNone: (e) => {
    const t = Fe.parse(e);
    return t.alpha = 0, Fe.transform(t);
  }
}, e0 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, hf = /* @__PURE__ */ new RegExp(Ea.source), pf = /* @__PURE__ */ new RegExp(e0.source, "i");
function t0(e) {
  return isNaN(e) && typeof e == "string" && (hf.test(e) || pf.test(e));
}
const mf = "number", gf = "color", n0 = "var", i0 = "var(", ql = "${}", r0 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function o0(e) {
  const t = e.toString();
  return hf.test(t) || pf.test(t);
}
function Vi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(r0, (l) => (Fe.test(l) ? (i.color.push(s), r.push(gf), n.push(Fe.parse(l))) : l.startsWith(i0) ? (i.var.push(s), r.push(n0), n.push(l)) : (i.number.push(s), r.push(mf), n.push(parseFloat(l))), ++s, ql)).split(ql);
  return { values: n, split: a, indexes: i, types: r };
}
function s0(e) {
  return Vi(e).values;
}
function xf({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === mf ? r += ni(i[s]) : o === gf ? r += Fe.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function a0(e) {
  return xf(Vi(e));
}
const l0 = (e) => typeof e == "number" ? 0 : Fe.test(e) ? Fe.getAnimatableNone(e) : e, c0 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : l0(e);
function u0(e) {
  const t = Vi(e);
  return xf(t)(t.values.map((i, r) => c0(i, t.split[r])));
}
const ht = {
  test: t0,
  parse: s0,
  createTransformer: a0,
  getAnimatableNone: u0
};
function Vo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function d0({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Vo(l, a, e + 1 / 3), s = Vo(l, a, e), o = Vo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function Hr(e, t) {
  return (n) => n > 0 ? t : e;
}
const de = (e, t, n) => e + (t - e) * n, Io = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, f0 = [ks, kn, Xn], h0 = (e) => f0.find((t) => t.test(e));
function Kl(e) {
  const t = h0(e);
  if (!t)
    return In(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Xn && (n = d0(n)), n;
}
const Yl = (e, t) => {
  const n = Kl(e), i = Kl(t);
  if (!n || !i)
    return Hr(e, t);
  const r = { ...n };
  return (s) => (r.red = Io(n.red, i.red, s), r.green = Io(n.green, i.green, s), r.blue = Io(n.blue, i.blue, s), r.alpha = de(n.alpha, i.alpha, s), kn.transform(r));
}, Ms = /* @__PURE__ */ new Set(["none", "hidden"]);
function p0(e, t) {
  return Ms.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function m0(e, t) {
  return (n) => de(e, t, n);
}
function La(e) {
  return typeof e == "number" ? m0 : typeof e == "string" ? Pa(e) ? Hr : Fe.test(e) ? Yl : y0 : Array.isArray(e) ? yf : typeof e == "object" ? Fe.test(e) ? Yl : g0 : Hr;
}
function yf(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => La(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function g0(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = La(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function x0(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const y0 = (e, t) => {
  const n = ht.createTransformer(t), i = Vi(e), r = Vi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Ms.has(e) && !r.values.length || Ms.has(t) && !i.values.length ? p0(e, t) : Qi(yf(x0(i, r), r.values), n) : (In(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Hr(e, t));
}, Xl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function b0(e, t) {
  const n = Xl.exec(e);
  if (!n)
    return;
  const i = Xl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => ni(de(s, o, a)) + r;
}
function Ra(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return de(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = b0(e, t);
    if (r)
      return r;
  }
  return La(e)(e, t);
}
const w0 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => le.update(t, n),
    stop: () => Gt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Re.isProcessing ? Re.timestamp : He.now()
  };
}, bf = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Fa = 2e4;
function Va(e, t = 50, n = Fa, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function wf(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Va(i), Fa);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ ft(r)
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
function Ns(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const v0 = 12;
function k0(e, t, n) {
  let i = n;
  for (let r = 1; r < v0; r++)
    i = i - e(i) / t(i);
  return i;
}
const Oo = 1e-3;
function M0({ duration: e = we.duration, bounce: t = we.bounce, velocity: n = we.velocity, mass: i = we.mass }) {
  let r, s;
  In(e <= /* @__PURE__ */ ot(we.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Ct(we.minDamping, we.maxDamping, o), e = Ct(we.minDuration, we.maxDuration, /* @__PURE__ */ ft(e)), o < 1 ? (r = (c) => {
    const d = c * o, f = d * e, h = d - n, m = Ns(c, o), p = Math.exp(-f);
    return Oo - h / m * p;
  }, s = (c) => {
    const f = c * o * e, h = f * n + n, m = o * o * c * c * e, p = Math.exp(-f), g = Ns(c * c, o);
    return (-r(c) + Oo > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Oo + d * f;
  }, s = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = k0(r, s, a);
  if (e = /* @__PURE__ */ ot(e), isNaN(l))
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
const vf = ["duration", "bounce"], kf = ["stiffness", "damping", "mass"];
function Gr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function N0(e) {
  let t = {
    velocity: we.velocity,
    stiffness: we.stiffness,
    damping: we.damping,
    mass: we.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Gr(e, kf) && Gr(e, vf))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Ct(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: we.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = M0({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: we.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ii(e = we.visualDuration, t = we.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = N0({
    ...n,
    velocity: -/* @__PURE__ */ ft(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ ft(Math.sqrt(o / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? we.restSpeed.granular : we.restSpeed.default), g.restDelta = n.restDelta || (C ? we.restDelta.granular : we.restDelta.default);
  };
  y();
  let v, M, w;
  if (h < 1) {
    const C = Ns(m, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    w = () => {
      S.A = (g.velocity + p * g.delta) / C, S.sinC = p * S.A + g.delta * C, S.cosC = p * g.delta - S.A * C;
    };
    const E = (k) => {
      k !== S.t && (S.t = k, S.env = Math.exp(-p * k), S.sin = Math.sin(C * k), S.cos = Math.cos(C * k));
    };
    v = (k) => (E(k), g.target - S.env * (S.A * S.sin + g.delta * S.cos)), M = (k) => (E(k), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    v = (S) => g.target - Math.exp(-m * S) * (g.delta + (g.velocity + m * g.delta) * S);
    const C = { C: 0 };
    w = () => {
      C.C = g.velocity + m * g.delta;
    }, M = (S) => Math.exp(-m * S) * (m * C.C * S - g.velocity);
  } else {
    const C = m * Math.sqrt(h * h - 1);
    v = (E) => {
      const k = Math.exp(-p * E), F = Math.min(C * E, 300);
      return g.target - k * ((g.velocity + p * g.delta) * Math.sinh(F) + C * g.delta * Math.cosh(F)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    w = () => {
      S.P = (g.velocity + p * g.delta) / C, S.sinh = p * S.P - g.delta * C, S.cosh = p * g.delta - S.P * C;
    }, M = (E) => {
      const k = Math.exp(-p * E), F = Math.min(C * E, 300);
      return k * (S.sinh * Math.sinh(F) + S.cosh * Math.cosh(F));
    };
  }
  w();
  const N = !Gr(n, kf) && Gr(n, vf), T = f && c || null, P = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = N ? 0 : -/* @__PURE__ */ ft(S), n.restSpeed && n.restDelta || y(), P.calculatedDuration = T, s.done = !1, w();
    },
    velocity: (C) => /* @__PURE__ */ ot(M(C)),
    next: (C) => {
      const S = v(C);
      if (f)
        s.done = C >= c;
      else {
        const E = /* @__PURE__ */ ot(M(C));
        s.done = Math.abs(E) <= g.restSpeed && Math.abs(g.target - S) <= g.restDelta;
      }
      return s.value = s.done ? g.target : S, s;
    },
    toString: () => {
      const C = Math.min(Va(P), Fa), S = bf((E) => P.next(C * E).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
Ii.applyToOptions = (e) => {
  const t = wf(e, 100, Ii);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ ot(t.duration), e.type = "keyframes", e;
};
function Ss({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (C) => C < a || C > l, p = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = f + g, v = o === void 0 ? y : o(y);
  v !== y && (g = v - f);
  const M = (C) => -g * Math.exp(-C / i), w = (C) => {
    const S = M(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? v : v + S;
  };
  let N, T;
  const P = (C) => {
    m(h.value) && (N = C, T = Ii({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -M(C) / i * 1e3,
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
      return !T && N === void 0 && (S = !0, w(C), P(C)), N !== void 0 && C >= N ? T.next(C - N) : (!S && w(C), h);
    }
  };
}
function S0(e, t, n) {
  const i = [], r = n || Ht.mix || Ra, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || Tt : t;
      a = Qi(l, a);
    }
    i.push(a);
  }
  return i;
}
function Mf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (pt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = S0(t, i, r), l = a.length, c = (d) => {
    if (o && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ si(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Ct(e[0], e[s - 1], d)) : c;
}
function Nf(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ si(0, t, i);
    e.push(de(n, 1, r));
  }
}
function Sf(e) {
  const t = [0];
  return Nf(t, e.length - 1), t;
}
function T0(e, t) {
  return e.map((n) => n * t);
}
function A0(e, t) {
  return e.map(() => t || of).splice(0, e.length - 1);
}
function Qn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ sf(i) ? i.map(Ul) : Ul(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Ht.mix || Ra)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (s.value = d ? d(r(e > 0 ? Ct(0, 1, f / e) : 1)) : c, s.done = f >= e, s)
    };
  }
  const o = T0(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Sf(t),
    e
  ), a = Mf(o, t, {
    ease: Array.isArray(r) ? r : A0(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const C0 = 5;
function P0(e, t, n) {
  const i = Math.max(t - C0, 0);
  return /* @__PURE__ */ Xd(n - e(i), t - i);
}
function E0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : P0((i) => e.next(i).value, t, e.next(t).value);
}
const D0 = (e) => e !== null;
function mo(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(D0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const L0 = {
  decay: Ss,
  inertia: Ss,
  tween: Qn,
  keyframes: Qn,
  spring: Ii
};
function Tf(e) {
  typeof e.type == "string" && (e.type = L0[e.type]);
}
function Af(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: He.now(),
    frameTimestamp: Re.timestamp,
    frameIsProcessing: Re.isProcessing
  };
}
function Cf(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Af("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function R0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Af("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Ia {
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
const F0 = (e) => e / 100;
class qr extends Ia {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== He.now() && this.tick(He.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Cf(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Tf(t);
    const { type: n = Qn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Qn;
    process.env.NODE_ENV !== "production" && l !== Qn && pt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Qn && typeof a[0] != "number" && (this.mixKeyframes = Qi(F0, Ra(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Va(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const v = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), M = this.playbackSpeed >= 0 ? v < 0 : v > r;
    this.currentTime = Math.max(v, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let w = this.currentTime, N = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let E = Math.floor(S), k = S % 1;
      !k && S >= 1 && (k = 1), k === 1 && E--, E = Math.min(E, f + 1), E % 2 && (h === "reverse" ? (k = 1 - k, m && (k -= m / a)) : h === "mirror" && (N = o)), w = Ct(0, 1, k) * a;
    }
    let T;
    M ? (this.delayState.value = d[0], T = this.delayState) : T = N.next(w), s && !M && (T.value = s(T.value));
    let { done: P } = T;
    !M && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && p !== Ss && (T.value = mo(d, this.options, y, this.speed)), g && g(T.value), C && this.finish(), T;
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
    return /* @__PURE__ */ ft(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ft(t);
  }
  get time() {
    return /* @__PURE__ */ ft(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ ot(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return E0(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(He.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ft(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = w0, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(He.now()), this.holdTime = this.currentTime;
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
const V0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function I0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Ea) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = V0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const O0 = /\b([a-z-]*)\(.*?\)/gu, Ts = {
  ...ht,
  getAnimatableNone: (e) => {
    const t = e.match(O0);
    return t ? t.map(I0).join(" ") : e;
  }
}, As = {
  ...ht,
  getAnimatableNone: (e) => {
    const t = ht.parse(e);
    return ht.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ql = {
  ...ci,
  transform: Math.round
}, Cs = {
  rotate: Bt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Bt,
  rotateX: Bt,
  rotateY: Bt,
  rotateZ: Bt,
  scale: mr,
  scaleX: mr,
  scaleY: mr,
  scaleZ: mr,
  skew: Bt,
  skewX: Bt,
  skewY: Bt,
  distance: U,
  translateX: U,
  translateY: U,
  translateZ: U,
  x: U,
  y: U,
  z: U,
  perspective: U,
  transformPerspective: U,
  opacity: Fi,
  originX: Gl,
  originY: Gl,
  originZ: U
}, Ft = {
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
  ...Cs,
  zIndex: Ql,
  // SVG
  fillOpacity: Fi,
  strokeOpacity: Fi,
  numOctaves: Ql
}, $0 = {
  ...Ft,
  // Color props
  color: Fe,
  backgroundColor: Fe,
  outlineColor: Fe,
  fill: Fe,
  stroke: Fe,
  // Border props
  borderColor: Fe,
  borderTopColor: Fe,
  borderRightColor: Fe,
  borderBottomColor: Fe,
  borderLeftColor: Fe,
  filter: Ts,
  WebkitFilter: Ts,
  mask: As,
  WebkitMask: As
}, Pf = (e) => $0[e], z0 = /* @__PURE__ */ new Set([Ts, As]);
function Oa(e, t) {
  let n = Pf(e);
  return z0.has(n) || (n = ht), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function B0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Mn = (e) => e * 180 / Math.PI, Ps = (e) => {
  const t = Mn(Math.atan2(e[1], e[0]));
  return Es(t);
}, j0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ps,
  rotateZ: Ps,
  skewX: (e) => Mn(Math.atan(e[1])),
  skewY: (e) => Mn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Es = (e) => (e = e % 360, e < 0 && (e += 360), e), Zl = Ps, Jl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ec = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), W0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Jl,
  scaleY: ec,
  scale: (e) => (Jl(e) + ec(e)) / 2,
  rotateX: (e) => Es(Mn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Es(Mn(Math.atan2(-e[2], e[0]))),
  rotateZ: Zl,
  rotate: Zl,
  skewX: (e) => Mn(Math.atan(e[4])),
  skewY: (e) => Mn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Ds(e) {
  return e.includes("scale") ? 1 : 0;
}
function Ls(e, t) {
  if (!e || e === "none")
    return Ds(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = W0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = j0, r = a;
  }
  if (!r)
    return Ds(t);
  const s = i[t], o = r[1].split(",").map(_0);
  return typeof s == "function" ? s(o) : o[s];
}
const Ef = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Ls(n, t);
};
function _0(e) {
  return parseFloat(e.trim());
}
const ln = [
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
], Yt = /* @__PURE__ */ new Set([...ln, "pathRotation"]), tc = (e) => e === ci || e === U, U0 = /* @__PURE__ */ new Set(["x", "y", "z"]), H0 = ln.filter((e) => !U0.has(e));
function G0(e) {
  const t = [];
  return H0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const q0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function nc(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Sn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => nc(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => nc(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Ls(e, "x"),
  y: ({ transform: e }) => Ls(e, "y")
};
Sn.translateX = Sn.x;
Sn.translateY = Sn.y;
const Tn = /* @__PURE__ */ new Set();
let Rs = !1, Fs = !1, Vs = !1;
function Df() {
  if (Fs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Tn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), q0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = G0(r);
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
  Fs = !1, Rs = !1, Tn.forEach((e) => e.complete(Vs)), Tn.clear();
}
function Lf() {
  Tn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Fs = !0);
  });
}
function K0() {
  Vs = !0, Lf(), Df(), Vs = !1;
}
function Y0(e, t, n) {
  if (typeof e == "string") {
    if (Ma(e) || Sa(e))
      return parseFloat(e);
    if (!ht.test(e) && ht.test(n))
      return Oa(t, n);
  }
  return e ?? void 0;
}
class $a {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Tn.add(this), Rs || (Rs = !0, le.read(Lf), le.resolveKeyframes(Df))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = Y0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    B0(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Tn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Tn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const za = (e) => e.startsWith("--");
function Rf(e, t, n) {
  za(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const X0 = {};
function Ff(e, t) {
  const n = /* @__PURE__ */ Yd(e);
  return () => X0[t] ?? n();
}
const Q0 = /* @__PURE__ */ Ff(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Vf = /* @__PURE__ */ Ff(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Ni = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, ic = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Ni([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Ni([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Ni([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Ni([0.33, 1.53, 0.69, 0.99])
};
function If(e, t) {
  if (e)
    return typeof e == "function" ? Vf() ? bf(e, t) : "ease-out" : /* @__PURE__ */ lf(e) ? Ni(e) : Array.isArray(e) ? e.map((n) => If(n, t) || ic.easeOut) : ic[e];
}
function Z0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = If(a, r);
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
function Ba(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function J0({ type: e, ...t }) {
  return Ba(e) && Vf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Of extends Ia {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, pt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = J0(t);
    this.animation = Z0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const d = mo(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Rf(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Cf(this, t, c);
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
    return /* @__PURE__ */ ft(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ft(t);
  }
  get time() {
    return /* @__PURE__ */ ft(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ ot(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Q0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Tt) : r(this);
  }
}
const $f = {
  anticipate: tf,
  backInOut: ef,
  circInOut: rf
};
function ex(e) {
  return e in $f;
}
function tx(e) {
  typeof e.ease == "string" && ex(e.ease) && (e.ease = $f[e.ease]);
}
const $o = 10;
class nx extends Of {
  constructor(t) {
    tx(t), Tf(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new qr({
      ...o,
      autoplay: !1
    }), l = Math.max($o, He.now() - this.startTime), c = Ct(0, $o, l - $o), d = a.sample(l).value, { name: f } = this.options;
    s && f && Rf(s, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const rc = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(ht.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function ix(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function rx(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = rc(r, t), a = rc(s, t);
  return !o || !a ? (o !== a && In(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : ix(e) || (n === "spring" || Ba(n)) && i;
}
function Is(e) {
  e.duration = 0, e.type = "keyframes";
}
const Os = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), ox = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function sx(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && ox.test(e[t]))
      return !0;
  return !1;
}
const oc = /* @__PURE__ */ new Set([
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
]), ax = /* @__PURE__ */ Yd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function lx(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(Os.has(n) || oc.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return ax() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Os.has(n) || oc.has(n) && sx(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const cx = 40;
class ux extends Ia {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = He.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || $a;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, o, !d), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = He.now();
    let f = !0;
    rx(t, s, o, a) || (f = !1, (Ht.instantAnimations || !l) && d?.(mo(t, i, n)), t[0] = t[t.length - 1], Is(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > cx ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && lx(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new nx(i);
      } catch {
        g = new qr(i);
      }
    } else
      g = new qr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), K0()), this._animation;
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
class dx {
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
    return sc(this.animations, "duration");
  }
  get iterationDuration() {
    return sc(this.animations, "iterationDuration");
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
function sc(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class fx extends dx {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function zf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const ac = 30, hx = (e) => !isNaN(parseFloat(e)), Ti = {
  current: void 0
};
class Ai {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = He.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = He.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = hx(this.current));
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
    return process.env.NODE_ENV !== "production" && po(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Ur())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Ur(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    le.read(() => {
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
    return Ti.current && Ti.current.push(this), this.current;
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
    const t = He.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > ac)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, ac);
    return /* @__PURE__ */ Xd(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function qt(e, t) {
  return new Ai(e, t);
}
function Bf(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function ja(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Bf(n, e) : n;
}
const px = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, mx = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), gx = {
  type: "keyframes",
  duration: 0.8
}, xx = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, yx = (e, { keyframes: t }) => t.length > 2 ? gx : Yt.has(e) ? e.startsWith("scale") ? mx(t[1]) : px : xx, bx = /* @__PURE__ */ new Set([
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
function wx(e) {
  for (const t in e)
    if (!bx.has(t))
      return !0;
  return !1;
}
const go = (e, t, n, i = {}, r, s) => (o) => {
  const a = ja(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ ot(l);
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
  wx(a) || Object.assign(d, yx(e, d)), d.duration && (d.duration = /* @__PURE__ */ ot(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ ot(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Is(d), d.delay === 0 && (f = !0)), (Ht.instantAnimations || Ht.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Is(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !s && t.get() !== void 0) {
    const h = mo(d.keyframes, a);
    if (h !== void 0) {
      le.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new qr(d) : new ux(d);
}, vx = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function kx(e) {
  const t = vx.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Mx = 4;
function jf(e, t, n = 1) {
  pt(n <= Mx, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = kx(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return Ma(o) ? parseFloat(o) : o;
  }
  return Pa(r) ? jf(r, t, n + 1) : r;
}
function lc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Wa(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = lc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = lc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function An(e, t, n) {
  const i = e.getProps();
  return Wa(i, t, n !== void 0 ? n : i.custom, e);
}
const _a = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ln
]), $s = (e) => Array.isArray(e);
function Nx(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, qt(n));
}
function Sx(e) {
  return $s(e) ? e[e.length - 1] || 0 : e;
}
function Tx(e, t) {
  const n = An(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Sx(s[o]);
    Nx(e, o, a);
  }
}
const Ie = (e) => !!(e && e.getVelocity);
function Ax(e) {
  return !!(Ie(e) && e.add);
}
function zs(e, t) {
  const n = e.getValue("willChange");
  if (Ax(n))
    return n.add(t);
  if (!n && Ht.WillChange) {
    const i = new Ht.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function er(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Cx = "framerAppearId", Wf = "data-" + er(Cx);
function _f(e) {
  return e.props[Wf];
}
const Px = typeof window < "u";
function Ex({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Uf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Bf(s, l) : l;
  const c = s?.reduceMotion, d = s?.skipAnimations;
  i && (s = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, f);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || h && Ex(h, p))
      continue;
    const v = {
      delay: n,
      ...ja(s || {}, p)
    };
    d && (v.skipAnimations = !0);
    const M = g.get();
    if (M !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === M && !v.velocity) {
      le.update(() => g.set(y));
      continue;
    }
    let w = !1;
    if (Px && window.MotionHandoffAnimation) {
      const P = _f(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, p, le);
        C !== null && (v.startTime = C, w = !0);
      }
    }
    zs(e, p);
    const N = c ?? e.shouldReduceMotion;
    g.start(go(p, g, y, N && _a.has(p) ? { type: !1 } : v, e, w));
    const T = g.animation;
    T && f.push(T);
  }
  if (o) {
    const p = () => le.update(() => {
      o && Tx(e, o);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function Bs(e, t, n = {}) {
  const i = An(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Uf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Dx(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function Dx(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Bs(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + zf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Lx(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Bs(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Bs(e, t, n);
  else {
    const r = typeof t == "function" ? An(e, t, n.custom) : t;
    i = Promise.all(Uf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Rx = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Fx = (e) => (t) => t.test(e), Vx = [ci, U, Rt, Bt, Jg, Zg, Rx], cc = (e) => Vx.find(Fx(e));
function Ix(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Sa(e) : !0;
}
const Ox = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function $x(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !Ox.has(s) && o0(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Oa(n, r));
}
class Hf extends $a {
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
      if (typeof f == "string" && (f = f.trim(), Pa(f))) {
        const h = jf(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !_a.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = cc(r), a = cc(s), l = Hl(r), c = Hl(s);
    if (l !== c && Sn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (tc(o) && tc(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Sn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Ix(t[r])) && i.push(r);
    i.length && $x(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Sn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Ua = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ha = [];
function zx(e) {
  pt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Gf(e), Ha.unshift(e);
}
function Gf(e) {
  Dn(Ha, e);
}
function Bx(e) {
  return Ha.find((t) => t.test(e));
}
function qf(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !s) {
      le.update(() => d.set(c));
      continue;
    }
    d.start(go(l, d, c, o && _a.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => le.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Kf(e, t, n, i, r) {
  return qf((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = jx(l) ?? e.read(t, s, l), pt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = qt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function jx(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function ii(e) {
  return Na(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function ui(e) {
  return Na(e) && "ownerSVGElement" in e;
}
const Kt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Ga(e, t, n) {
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
class Wx {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = le.render) {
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
function qa(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new Wx(t);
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
const _x = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, uc = {};
function Ux(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (uc[o] || (uc[o] = (_x[o] || o) + "(")) + Kt(a, Cs[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Kt(r, Cs.pathRotation) + ")"), t || "none";
}
const Hx = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), zo = (e, t) => Kt(e.get(t)?.get(), Ft[t]), Ka = (e, t, n, i) => {
  let r, s;
  if (Yt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => ln.indexOf(a) - ln.indexOf(l)));
    }
    t.get("transform") || (!ii(e) && !t.get("transformBox") && Ka(e, t, "transformBox", new Ai("fill-box")), t.set("transform", new Ai("none"), () => {
      e.style.transform = Ux(t);
    })), s = t.get("transform");
  } else Hx.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Ai(""), () => {
    const o = zo(t, "originX") ?? "50%", a = zo(t, "originY") ?? "50%", l = zo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : za(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Kt(i.get(), Ft[n]);
  };
  return t.set(n, i, r, s);
}, Gx = (e) => ii(e) || ui(e), Yf = (e, t) => {
  if (Yt.has(t))
    return Ef(e, t);
  const n = getComputedStyle(e), i = za(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, qx = /* @__PURE__ */ qa(Ka, {
  test: Gx,
  read: Yf
}), Kx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Yx = ln.length;
function Xx(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < Yx; o++) {
    const a = ln[o], l = e[a];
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
      const d = Kt(l, Ft[a]);
      if (!c) {
        r = !1;
        const f = Kx[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Kt(s, Ft.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Ya(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Yt.has(l)) {
      o = !0;
      continue;
    } else if (df(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Kt(c, Ft[l]);
      l.startsWith("origin") ? (a = !0, s[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (o || n ? i.transform = Xx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = s;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Qx = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Zx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Jx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? Qx : Zx;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Xa = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Xf(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Ya(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Xa)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Jx(f, r, s, o, !1);
}
function e1(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const dc = (e, t, n, i, r = n) => {
  const s = e1(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = er(r));
  const o = Ft[n] || Ft[r], a = s ? () => {
    e[r] = Kt(i.get(), Ft[n]);
  } : () => {
    const l = Kt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function t1(e, t, n, i) {
  return le.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Ai("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const n1 = (e, t, n, i) => n.startsWith("path") ? t1(e, t, n, i) : n.startsWith("attr") ? dc(e, t, n, i, Qf(n)) : (n in e.style ? Ka : dc)(e, t, n, i), i1 = (e, t) => Yt.has(t) ? Ft[t]?.default || 0 : Xa.includes(t) ? Yf(e, t) : (t = Qf(t), e.getAttribute(er(t)) ?? e.getAttribute(t) ?? void 0), r1 = /* @__PURE__ */ qa(n1, {
  test: ui,
  read: i1
});
function Qf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Zf({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function o1({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function s1(e, t) {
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
function Bo(e) {
  return e === void 0 || e === 1;
}
function js({ scale: e, scaleX: t, scaleY: n }) {
  return !Bo(e) || !Bo(t) || !Bo(n);
}
function yn(e) {
  return js(e) || Jf(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Jf(e) {
  return fc(e.x) || fc(e.y);
}
function fc(e) {
  return e && e !== "0%";
}
function Kr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function hc(e, t, n, i, r) {
  return r !== void 0 && (e = Kr(e, r, i)), Kr(e, n, i) + t;
}
function Ws(e, t = 0, n = 1, i, r) {
  e.min = hc(e.min, t, n, i, r), e.max = hc(e.max, t, n, i, r);
}
function eh(e, { x: t, y: n }) {
  Ws(e.x, t.translate, t.scale, t.originPoint), Ws(e.y, n.translate, n.scale, n.originPoint);
}
const pc = 0.999999999999, mc = 1.0000000000001;
function a1(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Lt(e.x, -s.scroll.offset.x), Lt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, eh(e, o)), i && yn(s.latestValues) && Er(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < mc && t.x > pc && (t.x = 1), t.y < mc && t.y > pc && (t.y = 1);
}
function Lt(e, t) {
  e.min += t, e.max += t;
}
function gc(e, t, n, i, r = 0.5) {
  const s = de(e.min, e.max, r);
  Ws(e, t, n, s, i);
}
function xc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Er(e, t, n) {
  const i = n ?? e;
  gc(e.x, xc(t.x, i.x), t.scaleX, t.scale, t.originX), gc(e.y, xc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Qa(e, t) {
  return Zf(s1(e.getBoundingClientRect(), t));
}
function l1(e, t, n) {
  const i = Qa(e, n), { scroll: r } = t;
  return r && (Lt(i.x, r.offset.x), Lt(i.y, r.offset.y)), i;
}
const c1 = {}, u1 = (e) => ui(e) ? r1 : qx;
class d1 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Hf;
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
    return Qa(this.current);
  }
  getProps() {
    return c1;
  }
}
function f1(e, t, n, i) {
  if (i)
    return qf((s) => i.getValue(s, null), t, n, i);
  const r = u1(e);
  return Kf(r, e, t, n, new d1(r, e));
}
const h1 = /* @__PURE__ */ qa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Na(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Za } = /* @__PURE__ */ cf(queueMicrotask, !1), kt = {
  x: !1,
  y: !1
};
function th() {
  return kt.x || kt.y;
}
function p1(e) {
  return e === "x" || e === "y" ? kt[e] ? null : (kt[e] = !0, () => {
    kt[e] = !1;
  }) : kt.x || kt.y ? null : (kt.x = kt.y = !0, () => {
    kt.x = kt.y = !1;
  });
}
function nh(e, t) {
  const n = Ga(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function m1(e) {
  return !(e.pointerType === "touch" || th());
}
function g1(e, t, n = {}) {
  const [i, r, s] = nh(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const d = () => {
      o.removeEventListener("pointerleave", p);
    }, f = (y) => {
      c && (c(y), c = void 0), d();
    }, h = (y) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(y));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(y);
      }
    }, g = (y) => {
      if (!m1(y))
        return;
      l = !1;
      const v = t(o, y);
      typeof v == "function" && (c = v, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const ih = (e, t) => t ? e === t ? !0 : ih(e, t.parentElement) : !1, Ja = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, x1 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function y1(e) {
  return x1.has(e.tagName) || e.isContentEditable === !0;
}
const b1 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function w1(e) {
  return b1.has(e.tagName) || e.isContentEditable === !0;
}
const Dr = /* @__PURE__ */ new WeakSet();
function yc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function jo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const v1 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = yc(() => {
    if (Dr.has(n))
      return;
    jo(n, "down");
    const r = yc(() => {
      jo(n, "up");
    }), s = () => jo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function bc(e) {
  return Ja(e) && !th();
}
const wc = /* @__PURE__ */ new WeakSet();
function k1(e, t, n = {}) {
  const [i, r, s] = nh(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!bc(a) || wc.has(a))
      return;
    Dr.add(l), n.stopPropagation && wc.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), Dr.has(l) && Dr.delete(l), bc(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || ih(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), ii(a) && (a.addEventListener("focus", (c) => v1(c, r)), !y1(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Lr = /* @__PURE__ */ new WeakMap();
let Rr;
const rh = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : ui(i) && "getBBox" in i ? i.getBBox()[t] : i[n], M1 = /* @__PURE__ */ rh("inline", "width", "offsetWidth"), N1 = /* @__PURE__ */ rh("block", "height", "offsetHeight");
function S1({ target: e, borderBoxSize: t }) {
  Lr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return M1(e, t);
      },
      get height() {
        return N1(e, t);
      }
    });
  });
}
function T1(e) {
  e.forEach(S1);
}
function A1() {
  typeof ResizeObserver > "u" || (Rr = new ResizeObserver(T1));
}
function C1(e, t) {
  Rr || A1();
  const n = Ga(e);
  return n.forEach((i) => {
    let r = Lr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Lr.set(i, r)), r.add(t), Rr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Lr.get(i);
      r?.delete(t), r?.size || Rr?.unobserve(i);
    });
  };
}
const Fr = /* @__PURE__ */ new Set();
let Zn;
function P1() {
  Zn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Fr.forEach((t) => t(e));
  }, window.addEventListener("resize", Zn);
}
function E1(e) {
  return Fr.add(e), Zn || P1(), () => {
    Fr.delete(e), !Fr.size && typeof Zn == "function" && (window.removeEventListener("resize", Zn), Zn = void 0);
  };
}
function vc(e, t) {
  return typeof e == "function" ? E1(e) : C1(e, t);
}
function D1(e) {
  return ui(e) && e.tagName === "svg";
}
function L1(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Mf(r, s, o);
  return t ? a(i) : a;
}
const kc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Jn = () => ({
  x: kc(),
  y: kc()
}), Mc = () => ({ min: 0, max: 0 }), Le = () => ({
  x: Mc(),
  y: Mc()
}), oh = /* @__PURE__ */ new WeakMap();
function xo(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Oi(e) {
  return typeof e == "string" || Array.isArray(e);
}
const el = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Yr = ["initial", ...el];
function yo(e) {
  if (xo(e.animate))
    return !0;
  for (let t = 0; t < Yr.length; t++)
    if (Oi(e[Yr[t]]))
      return !0;
  return !1;
}
function sh(e) {
  return !!(yo(e) || e.variants);
}
function R1(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ie(r))
      e.addValue(i, r);
    else if (Ie(s))
      e.addValue(i, qt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, qt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Xr = { current: null }, tl = { current: !1 }, F1 = typeof window < "u";
function ah() {
  if (tl.current = !0, !!F1)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Xr.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Xr.current = !1;
}
const Nc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Qr = {};
function lh(e) {
  Qr = e;
}
function V1() {
  return Qr;
}
class I1 {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = $a, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = He.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, le.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = yo(n), this.isVariantNode = sh(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, oh.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (tl.current || ah(), this.shouldReduceMotion = Xr.current), process.env.NODE_ENV !== "production" && po(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Gt(this.notifyUpdate), Gt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Os.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Of({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ ot(d)
      }), h = o(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Yt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && le.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Qr) {
      const n = Qr[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Le();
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
    for (let i = 0; i < Nc.length; i++) {
      const r = Nc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = R1(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = qt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Ma(i) || Sa(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !ht.test(i) && ht.test(n) && (i = Oa(t, n))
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
      const s = Wa(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ie(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Ur()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Za.render(this.render);
  }
}
class ch extends I1 {
  constructor() {
    super(...arguments), this.KeyframeResolver = Hf;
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
class un {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function uh(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Sc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const wi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (U.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Sc(e, t.target.x), i = Sc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, O1 = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = ht.parse(e);
    if (r.length > 5)
      return i;
    const s = ht.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = de(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, _s = {
  borderRadius: {
    ...wi,
    applyTo: [...Ua]
  },
  borderTopLeftRadius: wi,
  borderTopRightRadius: wi,
  borderBottomLeftRadius: wi,
  borderBottomRightRadius: wi,
  boxShadow: O1
};
function dh(e, { layout: t, layoutId: n }) {
  return Yt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!_s[e] || e === "opacity");
}
function nl(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ie(i[o]) || r && Ie(r[o]) || dh(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function $1(e) {
  return window.getComputedStyle(e);
}
class z1 extends ch {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = uh;
  }
  mount(t) {
    pt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Yt.has(n))
      return this.projection?.isProjecting ? Ds(n) : Ef(t, n);
    {
      const i = $1(t), r = (df(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Qa(t, n);
  }
  build(t, n, i) {
    Ya(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return nl(t, n, i);
  }
}
const fh = /* @__PURE__ */ new Set([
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
]), hh = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function B1(e, t, n, i) {
  uh(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(fh.has(r) ? r : er(r), t.attrs[r]);
}
function ph(e, t, n) {
  const i = nl(e, t, n);
  for (const r in e)
    if (Ie(e[r]) || Ie(t[r])) {
      const s = ln.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class j1 extends ch {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Le;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Yt.has(n)) {
      const i = Pf(n);
      return i && i.default || 0;
    }
    if (Xa.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = fh.has(n) ? n : er(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ph(t, n, i);
  }
  build(t, n, i) {
    Xf(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    B1(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = hh(t.tagName), super.mount(t);
  }
}
const W1 = Yr.length;
function mh(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? mh(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < W1; n++) {
    const i = Yr[n], r = e.props[i];
    (Oi(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function gh(e, t) {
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
const _1 = [...el].reverse(), U1 = el.length;
function H1(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Lx(e, n, i)));
}
function G1(e) {
  let t = H1(e), n = Tc(), i = !0, r = !1;
  const s = (c) => (d, f) => {
    const h = An(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = mh(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let v = 0; v < U1; v++) {
      const M = _1[v], w = n[M], N = d[M] !== void 0 ? d[M] : f[M], T = Oi(N), P = M === c ? w.isActive : null;
      P === !1 && (g = v);
      let C = N === f[M] && N !== d[M] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), w.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !N && !w.prevProp || // Or if the prop doesn't define an animation
      xo(N) || typeof N == "boolean")
        continue;
      if (M === "exit" && w.isActive && P !== !0) {
        w.prevResolvedValues && (p = {
          ...p,
          ...w.prevResolvedValues
        });
        continue;
      }
      const S = q1(w.prevProp, N);
      let E = S || // If we're making this variant active, we want to always make it active
      M === c && w.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      v > g && T, k = !1;
      const F = Array.isArray(N) ? N : [N];
      let W = F.reduce(s(M), {});
      P === !1 && (W = {});
      const { prevResolvedValues: G = {} } = w, ce = {
        ...G,
        ...W
      }, j = (_) => {
        E = !0, m.has(_) && (k = !0, m.delete(_)), w.needsAnimating[_] = !0;
        const I = e.getValue(_);
        I && (I.liveStyle = !1);
      };
      for (const _ in ce) {
        const I = W[_], Z = G[_];
        if (p.hasOwnProperty(_))
          continue;
        let se = !1;
        $s(I) && $s(Z) ? se = !gh(I, Z) || S : se = I !== Z, se ? I != null ? j(_) : m.add(_) : I !== void 0 && m.has(_) ? j(_) : w.protectedKeys[_] = !0;
      }
      w.prevProp = N, w.prevResolvedValues = W, w.isActive && (p = { ...p, ...W }), (i || r) && e.blockInitialAnimation && (E = !1);
      const ne = C && S;
      E && (!ne || k) && h.push(...F.map((_) => {
        const I = { type: M };
        if (typeof _ == "string" && (i || r) && !ne && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Z } = e, se = An(Z, _);
          if (Z.enteringChildren && se) {
            const { delayChildren: pe } = se.transition || {};
            I.delay = zf(Z.enteringChildren, e, pe);
          }
        }
        return {
          animation: _,
          options: I
        };
      }));
    }
    if (m.size) {
      const v = {};
      if (typeof d.initial != "boolean") {
        const M = An(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        M && M.transition && (v.transition = M.transition);
      }
      m.forEach((M) => {
        const w = e.getBaseTarget(M), N = e.getValue(M);
        N && (N.liveStyle = !0), v[M] = w ?? null;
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
    setAnimateFunction: o,
    getState: () => n,
    reset: () => {
      n = Tc(), r = !0;
    }
  };
}
function q1(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !gh(t, e) : !1;
}
function pn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Tc() {
  return {
    animate: pn(!0),
    whileInView: pn(),
    whileHover: pn(),
    whileTap: pn(),
    whileDrag: pn(),
    whileFocus: pn(),
    exit: pn()
  };
}
function Us(e, t) {
  e.min = t.min, e.max = t.max;
}
function vt(e, t) {
  Us(e.x, t.x), Us(e.y, t.y);
}
function Ac(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const xh = 1e-4, K1 = 1 - xh, Y1 = 1 + xh, yh = 0.01, X1 = 0 - yh, Q1 = 0 + yh;
function et(e) {
  return e.max - e.min;
}
function Z1(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Cc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = de(t.min, t.max, e.origin), e.scale = et(n) / et(t), e.translate = de(n.min, n.max, e.origin) - e.originPoint, (e.scale >= K1 && e.scale <= Y1 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= X1 && e.translate <= Q1 || isNaN(e.translate)) && (e.translate = 0);
}
function Ci(e, t, n, i) {
  Cc(e.x, t.x, n.x, i ? i.originX : void 0), Cc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Pc(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + et(t);
}
function J1(e, t, n, i) {
  Pc(e.x, t.x, n.x, i?.x), Pc(e.y, t.y, n.y, i?.y);
}
function Ec(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + et(t);
}
function Zr(e, t, n, i) {
  Ec(e.x, t.x, n.x, i?.x), Ec(e.y, t.y, n.y, i?.y);
}
function Dc(e, t, n, i, r) {
  return e -= t, e = Kr(e, 1 / n, i), r !== void 0 && (e = Kr(e, 1 / r, i)), e;
}
function ey(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Rt.test(t) && (t = parseFloat(t), t = de(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = de(s.min, s.max, i);
  e === s && (a -= t), e.min = Dc(e.min, t, n, a, r), e.max = Dc(e.max, t, n, a, r);
}
function Lc(e, t, [n, i, r], s, o) {
  ey(e, t[n], t[i], t[r], t.scale, s, o);
}
const ty = ["x", "scaleX", "originX"], ny = ["y", "scaleY", "originY"];
function Rc(e, t, n, i) {
  Lc(e.x, t, ty, n ? n.x : void 0, i ? i.x : void 0), Lc(e.y, t, ny, n ? n.y : void 0, i ? i.y : void 0);
}
function Fc(e) {
  return e.translate === 0 && e.scale === 1;
}
function bh(e) {
  return Fc(e.x) && Fc(e.y);
}
function Vc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function iy(e, t) {
  return Vc(e.x, t.x) && Vc(e.y, t.y);
}
function Ic(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function wh(e, t) {
  return Ic(e.x, t.x) && Ic(e.y, t.y);
}
function Oc(e) {
  return et(e.x) / et(e.y);
}
function $c(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Dt(e) {
  return [e("x"), e("y")];
}
function ry(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const oy = Ua.length, zc = (e) => typeof e == "string" ? parseFloat(e) : e, Bc = (e) => typeof e == "number" || U.test(e);
function sy(e, t, n, i, r, s) {
  r ? (e.opacity = de(0, n.opacity ?? 1, ay(i)), e.opacityExit = de(t.opacity ?? 1, 0, ly(i))) : s && (e.opacity = de(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < oy; o++) {
    const a = Ua[o];
    let l = jc(t, a), c = jc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Bc(l) === Bc(c) ? (e[a] = Math.max(de(zc(l), zc(c), i), 0), (Rt.test(c) || Rt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = de(t.rotate || 0, n.rotate || 0, i));
}
function jc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const ay = /* @__PURE__ */ vh(0, 0.5, nf), ly = /* @__PURE__ */ vh(0.5, 0.95, Tt);
function vh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ si(e, t, i));
}
function kh(e, t, n) {
  const i = Ie(e) ? e : qt(e);
  return i.start(go("", i, t, n)), i.animation;
}
function $i(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const cy = (e, t) => e.depth - t.depth;
class uy {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ka(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Dn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(cy), this.isDirty = !1, this.children.forEach(t);
  }
}
function dy(e, t) {
  const n = He.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Gt(i), e(s - t));
  };
  return le.setup(i, !0), () => Gt(i);
}
function Vr(e) {
  return Ie(e) ? e.get() : e;
}
class fy {
  constructor() {
    this.members = [];
  }
  add(t) {
    ka(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Dn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Dn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Ir = {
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
}, Wo = ["", "X", "Y", "Z"], hy = 1e3;
let py = 0;
function _o(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Mh(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = _f(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", le, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Mh(i);
}
function Nh({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = py++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(xy), this.nodes.forEach(My), this.nodes.forEach(Ny), this.nodes.forEach(yy);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new uy());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Ur()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = ui(o) && !D1(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        le.read(() => {
          f = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = dy(h, 250), Ir.hasAnimatedSinceResize && (Ir.hasAnimatedSinceResize = !1, this.nodes.forEach(Uc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Py, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), v = !this.targetLayout || !wh(this.targetLayout, m), M = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || M || f && (v || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const w = {
            ...ja(p, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (w.delay = 0, w.type = !1), this.startAnimation(w), this.setAnimationOrigin(d, M, w.path);
        } else
          f || Uc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Gt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Sy), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Mh(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(wy), this.nodes.forEach(Wc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(_c);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(vy), this.nodes.forEach(ky), this.nodes.forEach(my), this.nodes.forEach(gy)) : this.nodes.forEach(_c), this.clearAllSnapshots();
      const a = He.now();
      Re.delta = Ct(0, 1e3 / 60, a - Re.timestamp), Re.timestamp = a, Re.isProcessing = !0, Ro.update.process(Re), Ro.preRender.process(Re), Ro.render.process(Re), Re.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Za.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(by), this.sharedNodes.forEach(Ty);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, le.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      le.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !et(this.snapshot.measuredBox.x) && !et(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Le()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !bh(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || yn(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Ey(l), {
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
        return Le();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Dy))) {
        const { scroll: c } = this.root;
        c && (Lt(a.x, c.offset.x), Lt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Le();
      if (vt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && vt(a, o), Lt(a.x, d.offset.x), Lt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Le();
      vt(c, o);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Lt(c.x, -f.scroll.offset.x), Lt(c.y, -f.scroll.offset.y)), yn(f.latestValues) && Er(c, f.latestValues, f.layout?.layoutBox);
      }
      return yn(this.latestValues) && Er(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Le();
      vt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!yn(c.latestValues))
          continue;
        let d;
        c.instance && (js(c.latestValues) && c.updateSnapshot(), d = Le(), vt(d, c.measurePageBox())), Rc(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return yn(this.latestValues) && Rc(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Le(), this.targetWithTransforms = Le()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), J1(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : vt(this.target, this.layout.layoutBox), eh(this.target, this.targetDelta)) : vt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || js(this.parent.latestValues) || Jf(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Le(), this.relativeTargetOrigin = Le(), Zr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), vt(this.relativeTarget, this.relativeTargetOrigin);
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
      vt(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      a1(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Le());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Ac(this.prevProjectionDelta.x, this.projectionDelta.x), Ac(this.prevProjectionDelta.y, this.projectionDelta.y)), Ci(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !$c(this.projectionDelta.x, this.prevProjectionDelta.x) || !$c(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = Jn(), this.projectionDelta = Jn(), this.projectionDeltaWithTransform = Jn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Jn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = Le(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = p !== g, v = this.getStack(), M = !v || v.members.length <= 1, w = !!(y && !M && this.options.crossfade === !0 && !this.path.some(Cy));
      this.animationProgress = 0;
      let N;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, S = T?.(C);
        S ? (h.x.translate = S.x, h.x.scale = de(o.x.scale, 1, C), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = S.y, h.y.scale = de(o.y.scale, 1, C), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (Hc(h.x, o.x, C), Hc(h.y, o.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Zr(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Ay(this.relativeTarget, this.relativeTargetOrigin, m, C), N && iy(this.relativeTarget, N) && (this.isProjectionDirty = !1), N || (N = Le()), vt(N, this.relativeTarget)), y && (this.animationValues = f, sy(f, d, this.latestValues, C, w, M)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Gt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = le.update(() => {
        Ir.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = qt(0)), this.motionValue.jump(0, !1), this.currentAnimation = kh(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), R0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(hy), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: d } = o;
      if (!(!a || !d || !l)) {
        if (this !== o && this.layout && l && Sh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || Le();
          const f = et(this.layout.layoutBox.x);
          d.x.min = o.target.x.min, d.x.max = d.x.min + f;
          const h = et(this.layout.layoutBox.y);
          d.y.min = o.target.y.min, d.y.max = d.y.min + h;
        }
        vt(a, d), Er(a, c), Ci(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new fy()), this.sharedNodes.get(o).add(a);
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
      l.z && _o("z", o, c, this.animationValues);
      for (let d = 0; d < Wo.length; d++)
        _o(`rotate${Wo[d]}`, o, c, this.animationValues), _o(`skew${Wo[d]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Vr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Vr(a?.pointerEvents) || ""), this.hasProjected && !yn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = ry(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), o.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : o.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in _s) {
        if (d[p] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: v } = _s[p], M = f === "none" ? d[p] : g(d[p], c);
        if (y) {
          const w = y.length;
          for (let N = 0; N < w; N++)
            o[y[N]] = M;
        } else
          v ? this.options.visualElement.renderState.vars[p] = M : o[p] = M;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Vr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Wc), this.root.sharedNodes.clear();
    }
  };
}
function my(e) {
  e.updateLayout();
}
function gy(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Dt((d) => {
        const f = s ? t.measuredBox[d] : t.layoutBox[d], h = et(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Us(s ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Sh(r, t.layoutBox, n) && Dt((d) => {
      const f = s ? t.measuredBox[d] : t.layoutBox[d], h = et(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const o = Jn();
    Ci(o, n, t.layoutBox);
    const a = Jn();
    s ? Ci(a, e.applyTransform(i, !0), t.measuredBox) : Ci(a, n, t.layoutBox);
    const l = !bh(o);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = Le();
          Zr(p, t.layoutBox, f.layoutBox, m);
          const g = Le();
          Zr(g, n, h.layoutBox, m), wh(p, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function xy(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function yy(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function by(e) {
  e.clearSnapshot();
}
function Wc(e) {
  e.clearMeasurements();
}
function wy(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function _c(e) {
  e.isLayoutDirty = !1;
}
function vy(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function ky(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Uc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function My(e) {
  e.resolveTargetDelta();
}
function Ny(e) {
  e.calcProjection();
}
function Sy(e) {
  e.resetSkewAndRotation();
}
function Ty(e) {
  e.removeLeadSnapshot();
}
function Hc(e, t, n) {
  e.translate = de(t.translate, 0, n), e.scale = de(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Gc(e, t, n, i) {
  e.min = de(t.min, n.min, i), e.max = de(t.max, n.max, i);
}
function Ay(e, t, n, i) {
  Gc(e.x, t.x, n.x, i), Gc(e.y, t.y, n.y, i);
}
function Cy(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Py = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, qc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Kc = qc("applewebkit/") && !qc("chrome/") ? Math.round : Tt;
function Yc(e) {
  e.min = Kc(e.min), e.max = Kc(e.max);
}
function Ey(e) {
  Yc(e.x), Yc(e.y);
}
function Sh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Z1(Oc(t), Oc(n), 0.2);
}
function Dy(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Ly = Nh({
  attachResizeListener: (e, t) => $i(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Uo = {
  current: void 0
}, Th = Nh({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Uo.current) {
      const e = new Ly({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Uo.current = e;
    }
    return Uo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), bo = Rn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Xc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Ry(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Xc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Xc(e[r], null);
        }
      };
  };
}
function Fy(...e) {
  return fo.useCallback(Ry(...e), e);
}
class Vy extends fo.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (ii(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = ii(i) && i.offsetWidth || 0, s = ii(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Iy({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = at(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ve(bo), d = s !== !1 ? e.props?.ref ?? e?.ref : void 0, f = Fy(a, d);
  return fa(() => {
    const { width: h, height: m, top: p, left: g, right: y, bottom: v, direction: M } = l.current;
    if (t || s === !1 || !a.current || !h || !m)
      return;
    const w = M === "rtl", N = n === "left" ? w ? `right: ${y}` : `left: ${g}` : w ? `left: ${g}` : `right: ${y}`, T = i === "bottom" ? `bottom: ${v}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${N}px !important;
            ${T}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(Vy, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : fo.cloneElement(e, { ref: f }) });
}
const Oy = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const d = Yi($y), f = at(), h = V(n), m = V(i);
  Ri(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = De(() => (p = !1, {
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
      d.delete(y), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return s && p && (g = { ...g }), De(() => {
    d.forEach((y, v) => d.set(v, !1));
  }, [n]), fo.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Iy, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Xi.Provider, { value: g, children: e });
};
function $y() {
  return /* @__PURE__ */ new Map();
}
function il(e = !0) {
  const t = Ve(Xi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = at();
  B(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Ne(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function zy() {
  return By(Ve(Xi));
}
function By(e) {
  return e === null ? !0 : e.isPresent;
}
const gr = (e) => e.key || "";
function Qc(e) {
  const t = [];
  return Bm.forEach(e, (n) => {
    jm(n) && t.push(n);
  }), t;
}
const ze = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = il(o), h = De(() => Qc(e), [e]), m = o && !d ? [] : h.map(gr), p = V(!0), g = V(h), y = Yi(() => /* @__PURE__ */ new Map()), v = V(/* @__PURE__ */ new Set()), [M, w] = z(h), [N, T] = z(h);
  Ri(() => {
    o && !d && !N.length && f?.();
  }, [d, o, N.length, f]), Ri(() => {
    p.current = !1, g.current = h;
    for (let S = 0; S < N.length; S++) {
      const E = gr(N[S]);
      m.includes(E) ? (y.delete(E), v.current.delete(E)) : y.get(E) !== !0 && y.set(E, !1);
    }
  }, [N, m.length, m.join("-")]);
  const P = [];
  if (h !== M) {
    let S = [...h], E = 0;
    for (const k of N) {
      const F = m.indexOf(gr(k));
      F === -1 ? (S.splice(E++, 0, k), P.push(k)) : E = F + P.length + 1;
    }
    return s === "wait" && P.length && (S = P), T(Qc(S)), w(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && N.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ve(va);
  return u(q, { children: N.map((S) => {
    const E = gr(S), k = o && !d ? !1 : h === N || m.includes(E), F = () => {
      if (v.current.has(E))
        return;
      if (y.has(E))
        v.current.add(E), y.set(E, !0);
      else
        return;
      let W = !0;
      y.forEach((G) => {
        G || (W = !1);
      }), W && (C?.(), T(g.current), o && f?.(), i && i());
    };
    return u(Oy, { isPresent: k, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: k ? void 0 : F, anchorX: a, anchorY: l, children: S }, E);
  }) });
}, Ah = Rn({ strict: !1 }), Zc = {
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
let Jc = !1;
function jy() {
  if (Jc)
    return;
  const e = {};
  for (const t in Zc)
    e[t] = {
      isEnabled: (n) => Zc[t].some((i) => !!n[i])
    };
  lh(e), Jc = !0;
}
function Ch() {
  return jy(), V1();
}
function Wy(e) {
  const t = Ch();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  lh(t);
}
const wo = /* @__PURE__ */ Rn({});
function _y(e, t) {
  if (yo(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Oi(n) ? n : void 0,
      animate: Oi(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Uy(e) {
  const { initial: t, animate: n } = _y(e, Ve(wo));
  return De(() => ({ initial: t, animate: n }), [eu(t), eu(n)]);
}
function eu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const rl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Ph(e, t, n) {
  for (const i in t)
    !Ie(t[i]) && !dh(i, n) && (e[i] = t[i]);
}
function Hy({ transformTemplate: e }, t) {
  return De(() => {
    const n = rl();
    return Ya(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Gy(e, t) {
  const n = e.style || {}, i = {};
  return Ph(i, n, e), Object.assign(i, Hy(e, t)), i;
}
function qy(e, t) {
  const n = {}, i = Gy(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Eh = () => ({
  ...rl(),
  attrs: {}
});
function Ky(e, t, n, i) {
  const r = De(() => {
    const s = Eh();
    return Xf(s, t, hh(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    Ph(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const Yy = /* @__PURE__ */ new Set([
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
function Jr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Yy.has(e);
}
function Xy(e, t) {
  return e.startsWith("on") ? !Jr(e) : t?.(e) ?? !Jr(e);
}
function Qy(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ie(e[s]) || (Xy(s, i) || n === !0 && Jr(s) || !t && !Jr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Zy = [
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
function ol(e) {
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
      !!(Zy.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Jy(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? ol(e) ? Ky : qy)(t, i, r, e), d = Qy(t, typeof e == "string", s, a), f = e !== ha ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = De(() => Ie(h) ? h.get() : h, [h]);
  return Wm(e, {
    ...f,
    children: m
  });
}
function eb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: tb(n, i, r, e),
    renderState: t()
  };
}
function tb(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = Vr(s[h]);
  let { initial: o, animate: a } = e;
  const l = yo(e), c = sh(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || o === !1;
  const f = d ? a : o;
  if (f && typeof f != "boolean" && !xo(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = Wa(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: y, ...v } = p;
        for (const M in v) {
          let w = v[M];
          if (Array.isArray(w)) {
            const N = d ? w.length - 1 : 0;
            w = w[N];
          }
          w !== null && (r[M] = w);
        }
        for (const M in g)
          r[M] = g[M];
      }
    }
  }
  return r;
}
const Dh = (e) => (t, n) => {
  const i = Ve(wo), r = Ve(Xi), s = () => eb(e, t, i, r);
  return n ? s() : Yi(s);
}, nb = /* @__PURE__ */ Dh({
  scrapeMotionValuesFromProps: nl,
  createRenderState: rl
}), ib = /* @__PURE__ */ Dh({
  scrapeMotionValuesFromProps: ph,
  createRenderState: Eh
}), rb = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function ob(e, t, n) {
  const i = V(n);
  fa(() => {
    i.current = n;
  });
  const r = V(null);
  return Ne((s) => {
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
const Lh = Rn({});
function Hn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function sb(e, t, n, i, r, s) {
  const { visualElement: o } = Ve(wo), a = Ve(Ah), l = Ve(Xi), c = Ve(bo), d = c.reducedMotion, f = c.skipAnimations, h = V(null), m = V(!1);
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
  const p = h.current, g = Ve(Lh);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && ab(h.current, n, r, g);
  const y = V(!1);
  fa(() => {
    p && y.current && p.update(n, l);
  });
  const v = n[Wf], M = V(!!v && typeof window < "u" && !window.MotionHandoffIsComplete?.(v) && window.MotionHasOptimisedAnimation?.(v));
  return Ri(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), M.current && p.animationState && p.animationState.animateChanges());
  }), B(() => {
    p && (!M.current && p.animationState && p.animationState.animateChanges(), M.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(v);
    }), M.current = !1), p.enteringChildren = void 0);
  }), p;
}
function ab(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Rh(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && Hn(a),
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
function Rh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Rh(e.parent);
}
function Ho(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Wy(i);
  const s = n ? n === "svg" : ol(e), o = s ? ib : nb;
  function a(c, d) {
    let f;
    const h = {
      ...Ve(bo),
      ...c,
      layoutId: lb(c)
    }, { isStatic: m, isValidProp: p } = h, g = Uy(c), y = o(c, m);
    if (!m && typeof window < "u") {
      cb(h, i);
      const v = ub(h);
      f = v.MeasureLayout, g.visualElement = sb(e, y, h, r, v.ProjectionNode, s);
    }
    return b(wo.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, Jy(e, c, ob(y, g.visualElement, d), y, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = pa(a);
  return l[rb] = e, l;
}
function lb({ layoutId: e }) {
  const t = Ve(va).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function cb(e, t) {
  const n = Ve(Ah).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? In(!1, i, "lazy-strict-mode") : pt(!1, i, "lazy-strict-mode");
  }
}
function ub(e) {
  const t = Ch(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function db(e, t) {
  if (typeof Proxy > "u")
    return Ho;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Ho(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && po(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Ho(o, void 0, e, t)), n.get(o))
  });
}
const fb = (e, t) => t.isSVG ?? ol(e) ? new j1(t) : new z1(t, {
  allowProjection: e !== ha
});
class hb extends un {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = G1(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    xo(t) && (this.unmountControls = t.subscribe(this.node));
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
let pb = 0;
class mb extends un {
  constructor() {
    super(...arguments), this.id = pb++, this.isExitComplete = !1;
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
          const a = An(this.node, s, o);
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
const gb = {
  animation: {
    Feature: hb
  },
  exit: {
    Feature: mb
  }
};
function tr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const xb = (e) => (t) => Ja(t) && e(t, tr(t));
function Pi(e, t, n, i) {
  return $i(e, t, xb(n), i);
}
const Fh = ({ current: e }) => e ? e.ownerDocument.defaultView : null, tu = (e, t) => Math.abs(e - t);
function yb(e, t) {
  const n = tu(e.x, t.x), i = tu(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const nu = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Vh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = xr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Go(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = yb(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: v } = p, { timestamp: M } = Re;
      this.history.push({ ...v, timestamp: M });
      const { onStart: w, onMove: N } = this.handlers;
      g || (w && w(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), N && N(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = xr(g, this.transformPagePoint), le.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: v, resumeAnimation: M } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && M && M(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Go(p.type === "pointercancel" ? this.lastMoveEventInfo : xr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, w), v && v(p, w);
    }, !Ja(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = tr(t), c = xr(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Re;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Go(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Qi(Pi(this.contextWindow, "pointermove", this.handlePointerMove, m), Pi(this.contextWindow, "pointerup", this.handlePointerUp, m), Pi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (nu.has(i.overflowX) || nu.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), le.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Gt(this.updatePoint);
  }
}
function xr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function iu(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Go({ point: e }, t) {
  return {
    point: e,
    delta: iu(e, Ih(t)),
    offset: iu(e, bb(t)),
    velocity: wb(t, 0.1)
  };
}
function bb(e) {
  return e[0];
}
function Ih(e) {
  return e[e.length - 1];
}
function wb(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Ih(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ ot(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ ot(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ ft(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function vb(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? de(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? de(n, e, i.max) : Math.min(e, n)), e;
}
function ru(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function kb(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: ru(e.x, n, r),
    y: ru(e.y, t, i)
  };
}
function ou(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Mb(e, t) {
  return {
    x: ou(e.x, t.x),
    y: ou(e.y, t.y)
  };
}
function Nb(e, t) {
  let n = 0.5;
  const i = et(e), r = et(t);
  return r > i ? n = /* @__PURE__ */ si(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ si(e.min, e.max - r, t.min)), Ct(0, 1, n);
}
function Sb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Hs = 0.35;
function Tb(e = Hs) {
  return e === !1 ? e = 0 : e === !0 && (e = Hs), {
    x: su(e, "left", "right"),
    y: su(e, "top", "bottom")
  };
}
function su(e, t, n) {
  return {
    min: au(e, t),
    max: au(e, n)
  };
}
function au(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Ab = /* @__PURE__ */ new WeakMap();
class Cb {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Le(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (f) => {
      n && this.snapToCursor(tr(f).point), this.stopAnimation();
    }, o = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = p1(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Dt((v) => {
        let M = this.getAxisMotionValue(v).get() || 0;
        if (Rt.test(M)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const N = w.layout.layoutBox[v];
            N && (M = et(N) * (parseFloat(M) / 100));
          }
        }
        this.originPoint[v] = M;
      }), g && le.update(() => g(f, h), !1, !0), zs(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: v } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = Eb(v), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), y && le.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Vh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Fh(this.visualElement),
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
    a && le.postRender(() => a(i, r));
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
    if (!i || !yr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = vb(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Hn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = kb(i.layoutBox, t) : this.constraints = !1, this.elastic = Tb(n), r !== this.constraints && !Hn(t) && i && this.constraints && !this.hasMutatedConstraints && Dt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Sb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Hn(t))
      return !1;
    const i = t.current;
    pt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = l1(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Mb(r.layout.layoutBox, s);
    if (n) {
      const a = n(o1(o));
      this.hasMutatedConstraints = !!a, a && (o = Zf(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Dt((d) => {
      if (!yr(d, n, this.currentDirection))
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
    return zs(this.visualElement, t), i.start(go(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Dt((t) => this.getAxisMotionValue(t).stop());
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
    Dt((n) => {
      const { drag: i } = this.getProps();
      if (!yr(n, i, this.currentDirection))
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
    if (!Hn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Dt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Nb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Dt((o) => {
      if (!yr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(de(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Ab.set(this.visualElement, this);
    const t = this.visualElement.current, n = Pi(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && w1(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Hn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Pb(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), le.read(r);
    const a = $i(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Dt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Hs, dragMomentum: a = !0 } = t;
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
function lu(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Pb(e, t, n) {
  const i = vc(e, lu(n)), r = vc(t, lu(n));
  return () => {
    i(), r();
  };
}
function yr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Eb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Db extends un {
  constructor(t) {
    super(t), this.removeGroupControls = Tt, this.removeListeners = Tt, this.controls = new Cb(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Tt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const qo = (e) => (t, n) => {
  e && le.update(() => e(t, n), !1, !0);
};
class Lb extends un {
  constructor() {
    super(...arguments), this.removePointerDownListener = Tt;
  }
  onPointerDown(t) {
    this.session = new Vh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Fh(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: qo(t),
      onStart: qo(n),
      onMove: qo(i),
      onEnd: (s, o) => {
        delete this.session, r && le.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Pi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Ko = !1;
class Rb extends _m {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Ko && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Ir.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Ko = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || le.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Za.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Ko = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Oh(e) {
  const [t, n] = il(), i = Ve(va);
  return u(Rb, { ...e, layoutGroup: i, switchLayoutGroup: Ve(Lh), isPresent: t, safeToRemove: n });
}
const Fb = {
  pan: {
    Feature: Lb
  },
  drag: {
    Feature: Db,
    ProjectionNode: Th,
    MeasureLayout: Oh
  }
};
function cu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && le.postRender(() => s(t, tr(t)));
}
class Vb extends un {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = g1(t, (n, i) => (cu(this.node, i, "Start"), (r) => cu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Ib extends un {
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
    this.unmount = Qi($i(this.node.current, "focus", () => this.onFocus()), $i(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function uu(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && le.postRender(() => s(t, tr(t)));
}
class Ob extends un {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = k1(t, (r, s) => (uu(this.node, s, "Start"), (o, { success: a }) => uu(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Gs = /* @__PURE__ */ new WeakMap(), Yo = /* @__PURE__ */ new WeakMap(), $b = (e) => {
  const t = Gs.get(e.target);
  t && t(e);
}, zb = (e) => {
  e.forEach($b);
};
function Bb({ root: e, ...t }) {
  const n = e || document;
  Yo.has(n) || Yo.set(n, {});
  const i = Yo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(zb, { root: e, ...t })), i[r];
}
function jb(e, t, n) {
  const i = Bb(t);
  return Gs.set(e, n), i.observe(e), () => {
    Gs.delete(e), i.unobserve(e);
  };
}
const Wb = {
  some: 0,
  all: 1
};
class _b extends un {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Wb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = jb(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Ub(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Ub({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Hb = {
  inView: {
    Feature: _b
  },
  tap: {
    Feature: Ob
  },
  focus: {
    Feature: Ib
  },
  hover: {
    Feature: Vb
  }
}, Gb = {
  layout: {
    ProjectionNode: Th,
    MeasureLayout: Oh
  }
}, qb = {
  ...gb,
  ...Hb,
  ...Fb,
  ...Gb
}, Kb = /* @__PURE__ */ db(qb, fb);
function eo(e) {
  const t = Yi(() => qt(e)), { isStatic: n } = Ve(bo);
  if (n) {
    const [, i] = z(e);
    B(() => t.on("change", i), []);
  }
  return t;
}
function $h(e, t) {
  const n = eo(t()), i = () => n.set(t());
  return i(), Ri(() => {
    const r = () => le.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Gt(i);
    };
  }), n;
}
function Yb(e) {
  Ti.current = [], e();
  const t = $h(Ti.current, e);
  return Ti.current = void 0, t;
}
function Or(e, t, n, i) {
  if (typeof e == "function")
    return Yb(e);
  const s = typeof t == "function" ? t : L1(t, n, i), o = Array.isArray(e) ? du(e, s) : du([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function du(e, t) {
  const n = Yi(() => []);
  return $h(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function me() {
  !tl.current && ah();
  const [e] = z(Xr.current);
  return process.env.NODE_ENV !== "production" && po(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function sl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function zh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && sl(t) ? Ga(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Xb(e, t, n) {
  return e * (t + 1) + n * t;
}
function fu(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Qb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Dn(e, r), i--);
  }
}
function Zb(e, t, n, i, r, s) {
  Qb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: de(r, s, i[o]),
      easing: /* @__PURE__ */ af(n, o)
    });
}
function Jb(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function ew(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const tw = "easeInOut", Xo = 20;
function nw(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, fu(f, p.at, d, c));
      continue;
    }
    let [g, y, v = {}] = p;
    v.at !== void 0 && (f = fu(f, v.at, d, c));
    let M = 0;
    const w = (N, T, P, C = 0, S = 0) => {
      const E = iw(N), { delay: k = 0, times: F = Sf(E), type: W = t.type || "keyframes", repeat: G, repeatType: ce, repeatDelay: j = 0, ...ne } = T;
      let { ease: Y = t.ease || "easeOut", duration: _ } = T;
      const I = typeof k == "function" ? k(C, S) : k, Z = E.length, se = Ba(W) ? W : r?.[W || "keyframes"];
      if (Z <= 2 && se) {
        let Pe = 100;
        if (Z === 2 && sw(E)) {
          const Ee = E[1] - E[0];
          Pe = Math.abs(Ee);
        }
        const qe = {
          ...t,
          ...ne
        };
        _ !== void 0 && (qe.duration = /* @__PURE__ */ ot(_));
        const It = wf(qe, Pe, se);
        Y = It.ease, _ = It.duration;
      }
      _ ?? (_ = s);
      const pe = f + I;
      F.length === 1 && F[0] === 0 && (F[1] = 1);
      const lt = F.length - E.length;
      if (lt > 0 && Nf(F, lt), E.length === 1 && E.unshift(null), G && In(G < Xo, `Sequence segments can't repeat ${G} times — ignoring repeat option. Use a value below ${Xo} or apply repeat at the sequence level instead.`), G && G < Xo) {
        const Pe = _ > 0 ? j / _ : 0;
        _ = Xb(_, G, j);
        const qe = [...E], It = [...F];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const Ee = [...Y], Qt = ce === "reverse" || ce === "mirror";
        let Zt = qe, Ot = Ee;
        Qt && (Zt = [...qe].reverse(), ce === "reverse" && (Ot = [...Ee].reverse().map((ct) => typeof ct == "function" ? /* @__PURE__ */ Ta(ct) : ct)));
        for (let ct = 0; ct < G; ct++) {
          const $t = Qt && ct % 2 === 0, O = $t ? Zt : qe, J = $t ? Ot : Ee, ae = (ct + 1) * (1 + Pe);
          Pe > 0 && (E.push(E[E.length - 1]), F.push(ae), Y.push("linear")), E.push(...O);
          for (let Te = 0; Te < O.length; Te++)
            F.push(It[Te] + ae), Y.push(Te === 0 ? "linear" : /* @__PURE__ */ af(J, Te - 1));
        }
        Jb(F, G, Pe);
      }
      const tt = pe + _;
      Zb(P, E, Y, F, pe, tt), M = Math.max(I + _, M), h = Math.max(tt, h);
    };
    if (Ie(g)) {
      const N = hu(g, a);
      w(y, v, pu("default", N));
    } else {
      const N = zh(g, y, i, l), T = N.length;
      for (let P = 0; P < T; P++) {
        y = y, v = v;
        const C = N[P], S = hu(C, a);
        for (const E in y)
          w(y[E], rw(v, E), pu(E, S), P, T);
      }
    }
    d = f, f += M;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const y = m[g];
      y.sort(ew);
      const v = [], M = [], w = [];
      for (let C = 0; C < y.length; C++) {
        const { at: S, value: E, easing: k } = y[C];
        v.push(E), M.push(/* @__PURE__ */ si(0, h, S)), w.push(k || "easeOut");
      }
      M[0] !== 0 && (M.unshift(0), v.unshift(v[0]), w.unshift(tw)), M[M.length - 1] !== 1 && (M.push(1), v.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const N = o.get(p);
      N.keyframes[g] = v;
      const { type: T, ...P } = t;
      N.transition[g] = {
        ...P,
        duration: h,
        ease: w,
        times: M,
        ...n
      };
    }
  }), o;
}
function hu(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function pu(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function iw(e) {
  return Array.isArray(e) ? e : [e];
}
function rw(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const ow = (e) => typeof e == "number", sw = (e) => e.every(ow);
function aw(e, t) {
  return Ie(e) || typeof e == "number" || typeof e == "string" && !sl(t);
}
function Bh(e, t, n, i) {
  const r = [];
  if (aw(e, t))
    r.push(kh(e, sl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = zh(e, t, i), o = s.length;
    pt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...f1(l, t, c, oh.get(l))) : r.push(...Kf(Bx(l) ?? h1, l, t, c));
    }
  }
  return r;
}
function lw(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = qt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return nw(r, t, n, { spring: Ii }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Bh(l, o, a));
  }), i;
}
function cw(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function uw(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), cw(s)) {
      const { onComplete: h, ...m } = o || {};
      typeof h == "function" && (c = h), l = lw(s, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Bh(s, o, { ...d, ...m }, t);
    }
    const f = new fx(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Dn(t.animations, f);
    })), f;
  }
  return r;
}
const ri = Object.assign(uw(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: zx,
  removeEffect: Gf
}), Q = Kb;
function zi(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function y6(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function jh(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function di(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : jh(t);
}
function Wh(e, t = Date.now()) {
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
function al(e, t = !1) {
  if (e < 0) return `-${al(-e, t)}`;
  const n = e / 25.4, i = [16, 64].find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < 1.6 ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function _h(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => al(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function b6(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function re(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const dw = typeof window > "u" ? B : Qe, fw = fe.out;
function ll(e) {
  const t = V(null), [n, i] = z(0), [r, s] = z(!1), [o, a] = z(e), l = V(e);
  l.current !== e && (l.current = e, o && a(!1)), dw(() => {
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
  const c = me();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : ee.settle, ease: fw },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const hw = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function to(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function pw({ startedAt: e, className: t }) {
  const [n, i] = z(() => Date.now());
  B(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: di(r) });
}
function Uh({ open: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ u(
    Q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : ee.tick, ease: fe.out },
      children: /* @__PURE__ */ u(K, { name: "chevron-down" })
    }
  );
}
function Hh({ open: e, id: t, className: n, children: i }) {
  const r = ll(e);
  return /* @__PURE__ */ u(Q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function mw(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(to(e, Date.now()))} seconds`;
  const n = to(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Gh({ step: e, defaultOpen: t }) {
  const [n, i] = z(t ?? e.status === "failed");
  B(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = at(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(K, { name: hw[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ u(pw, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: di(to(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Uh, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: mw(e) })
        ]
      }
    ),
    /* @__PURE__ */ b(Hh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function gw(e) {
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
function xw({ steps: e, defaultCollapsed: t }) {
  const [n, i] = z(!t), r = at();
  B(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + to(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(K, { name: "dots" }) }),
          /* @__PURE__ */ b("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ b("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            di(s)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Uh, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Hh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ u(Gh, { step: o }, o.id)) })
  ] });
}
function yw({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: gw(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(xw, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Gh, { step: n.step }, n.step.id)
  ) });
}
function bw({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ b("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(K, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(K, { name: "xmark" }) }),
      /* @__PURE__ */ b("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ b("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: $("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(K, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function ww({ startedAt: e }) {
  const [t, n] = z(() => Date.now());
  return B(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(q, { children: di(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function w6({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? zi(e.revision) : null,
    n ? /* @__PURE__ */ u(ww, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? jh(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(K, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(K, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ b("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(yw, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(bw, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function mu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Bi = ko(/[A-Za-z]/), cl = ko(/[\dA-Za-z]/);
function vw(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function ei(e) {
  return e !== null && e < -2;
}
function st(e) {
  return e !== null && (e < 0 || e === 32);
}
function jt(e) {
  return e === -2 || e === -1 || e === 32;
}
const vo = ko(new RegExp("\\p{P}|\\p{S}", "u")), Ln = ko(/\s/);
function ko(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function kw(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Mo = (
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
      return Tw;
    if (typeof e == "function")
      return No(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Mw(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Nw(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Sw(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Mw(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Mo(e[n]);
  return No(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function Nw(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return No(n);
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
function Sw(e) {
  return No(t);
  function t(n) {
    return n && n.type === e;
  }
}
function No(e) {
  return t;
  function t(n, i, r) {
    return !!(Aw(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Tw() {
  return !0;
}
function Aw(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const qh = [], Cw = !0, Ei = !1, qs = "skip";
function Kh(e, t, n, i) {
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
  const c = Mo(s), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, m, p) {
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
      Object.defineProperty(y, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const v = !s || c(h, m, p[p.length - 1] || void 0);
      let M = qh;
      if (a && v && (M = gu(a(h, p, m)), M[0] === Ei))
        return M;
      if ("children" in h && h.children) {
        const w = (
          /** @type {UnistParent} */
          h
        );
        if (w.children && M[0] !== qs) {
          let N = (r ? -1 : w.children.length) + d;
          const T = [...p, w];
          for (; N > -1 && N < w.children.length; ) {
            const P = w.children[N], C = f(P, N, T)();
            if (C[0] === Ei)
              return C;
            N = typeof C[1] == "number" ? C[1] : N + d;
          }
        }
      }
      if (l && v) {
        const w = gu(l(h, p, m));
        if (w[0] === qs)
          throw new Error(
            "Unexpected value `" + w[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (w[0] === Ei || typeof w[1] == "number")
          return w;
      }
      return M;
    }
  }
}
function gu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Cw, e] : e == null ? qh : [e];
}
function Pw(e, t, n) {
  const r = Mo((n || {}).ignore || []), s = Ew(t);
  let o = -1;
  for (; ++o < s.length; )
    Kh(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return qs;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, y = !1, v = [];
    m.lastIndex = 0;
    let M = m.exec(c.value);
    for (; M; ) {
      const N = M.index, T = {
        index: M.index,
        input: M.input,
        stack: [...d, c]
      };
      let P = p(...M, T);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        m.lastIndex = N + 1;
      else {
        if (g !== N && w({ type: "text", value: c.value.slice(g, N) }), Array.isArray(P))
          for (const C of P) w(C);
        else P && w(P);
        g = N + M[0].length, y = !0;
      }
      if (!m.global)
        break;
      M = m.exec(c.value);
    }
    return y ? (g < c.value.length && w({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...v)) : v = [c], f + v.length;
    function w(N) {
      const T = v[v.length - 1];
      T && T.type === "text" && N.type === "text" ? T.value += N.value : v.push(N);
    }
  }
}
function Ew(e) {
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
    t.push([Dw(r[0]), Lw(r[1])]);
  }
  return t;
}
function Dw(e) {
  return typeof e == "string" ? new RegExp(kw(e), "g") : e;
}
function Lw(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Qo = "phrasing", Zo = ["autolink", "link", "image", "label"];
function Rw() {
  return {
    transforms: [Bw],
    enter: {
      literalAutolink: Vw,
      literalAutolinkEmail: Jo,
      literalAutolinkHttp: Jo,
      literalAutolinkWww: Jo
    },
    exit: {
      literalAutolink: zw,
      literalAutolinkEmail: $w,
      literalAutolinkHttp: Iw,
      literalAutolinkWww: Ow
    }
  };
}
function Fw() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Qo,
        notInConstruct: Zo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Qo,
        notInConstruct: Zo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Qo,
        notInConstruct: Zo
      }
    ]
  };
}
function Vw(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Jo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Iw(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Ow(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function $w(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function zw(e) {
  this.exit(e);
}
function Bw(e) {
  Pw(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, jw],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Ww]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function jw(e, t, n, i, r) {
  let s = "";
  if (!Yh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !_w(n)))
    return !1;
  const o = Uw(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function Ww(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Yh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function _w(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Uw(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = mu(e, "(");
  let s = mu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Yh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Ln(n) || vo(n)) && (!t || n !== 47);
}
function nr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Xh.peek = Jw;
function Hw() {
  this.buffer();
}
function Gw(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function qw() {
  this.buffer();
}
function Kw(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Yw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = nr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Xw(e) {
  this.exit(e);
}
function Qw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = nr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Zw(e) {
  this.exit(e);
}
function Jw() {
  return "[";
}
function Xh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function e2() {
  return {
    enter: {
      gfmFootnoteCallString: Hw,
      gfmFootnoteCall: Gw,
      gfmFootnoteDefinitionLabelString: qw,
      gfmFootnoteDefinition: Kw
    },
    exit: {
      gfmFootnoteCallString: Yw,
      gfmFootnoteCall: Xw,
      gfmFootnoteDefinitionLabelString: Qw,
      gfmFootnoteDefinition: Zw
    }
  };
}
function t2(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Xh },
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
        t ? Qh : n2
      )
    )), c(), l;
  }
}
function n2(e, t, n) {
  return t === 0 ? e : Qh(e, t, n);
}
function Qh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const i2 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ul.attention = l2;
ul.peek = c2;
function r2() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: s2 },
    exit: { strikethrough: a2 }
  };
}
function o2() {
  return {
    handlers: { delete: ul },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: i2
      }
    ]
  };
}
function s2(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function a2(e) {
  this.exit(e);
}
function ul(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function l2() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function c2() {
  return "~";
}
function u2(e) {
  return e.length;
}
function d2(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || u2, s = [], o = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], y = [];
    let v = -1;
    for (e[d].length > c && (c = e[d].length); ++v < e[d].length; ) {
      const M = f2(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const w = r(M);
        y[v] = w, (l[v] === void 0 || w > l[v]) && (l[v] = w);
      }
      g.push(M);
    }
    o[d] = g, a[d] = y;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      s[f] = xu(i[f]);
  else {
    const g = xu(i);
    for (; ++f < c; )
      s[f] = g;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const g = s[f];
    let y = "", v = "";
    g === 99 ? (y = ":", v = ":") : g === 108 ? y = ":" : g === 114 && (v = ":");
    let M = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - y.length - v.length
    );
    const w = y + "-".repeat(M) + v;
    n.alignDelimiters !== !1 && (M = y.length + M + v.length, M > l[f] && (l[f] = M), m[f] = M), h[f] = w;
  }
  o.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < o.length; ) {
    const g = o[d], y = a[d], v = n.fillRows === !1 ? Math.max(1, o[d === 1 ? 0 : d].length) : c;
    f = -1;
    const M = [];
    for (; ++f < v; ) {
      const w = g[f] || "";
      let N = "", T = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (y[f] || 0), C = s[f];
        if (C === 114)
          N = " ".repeat(P);
        else if (C === 99) {
          const S = P / 2;
          P % 2 ? (N = " ".repeat(S + 0.5), T = " ".repeat(S - 0.5)) : (N = " ".repeat(S), T = N);
        } else
          T = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && M.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && w === "") && (n.delimiterStart !== !1 || f) && M.push(" "), n.alignDelimiters !== !1 && M.push(N), M.push(w), n.alignDelimiters !== !1 && M.push(T), n.padding !== !1 && M.push(" "), (n.delimiterEnd !== !1 || f !== v - 1) && M.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? M.join("").replace(/ +$/, "") : M.join("")
    );
  }
  return p.join(`
`);
}
function f2(e) {
  return e == null ? "" : String(e);
}
function xu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function h2(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    p2
  );
  return r(), o;
}
function p2(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function m2(e, t) {
  return yu(e, t.inConstruct, !0) && !yu(e, t.notInConstruct, !1);
}
function yu(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function bu(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && m2(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function g2(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function x2(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function y2(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function b2(e, t, n, i) {
  const r = y2(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (x2(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(s, w2);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(g2(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function w2(e, t, n) {
  return (n ? "" : "    ") + e;
}
function dl(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function v2(e, t, n, i) {
  const r = dl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function k2(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function ji(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function no(e) {
  if (e === null || st(e) || Ln(e))
    return 1;
  if (vo(e))
    return 2;
}
function io(e, t, n) {
  const i = no(e), r = no(t);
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
Zh.peek = M2;
function Zh(e, t, n, i) {
  const r = k2(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = io(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = ji(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = io(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ji(f));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function M2(e, t, n) {
  return n.options.emphasis || "*";
}
function Jh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Kh(e, s, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return o(l, f, d);
  }
}
const N2 = {};
function fl(e, t) {
  const n = N2, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return ep(e, i, r);
}
function ep(e, t, n) {
  if (S2(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return wu(e.children, t, n);
  }
  return Array.isArray(e) ? wu(e, t, n) : "";
}
function wu(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = ep(e[r], t, n);
  return i.join("");
}
function S2(e) {
  return !!(e && typeof e == "object");
}
function T2(e, t) {
  let n = !1;
  return Jh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Ei;
  }), !!((!e.depth || e.depth < 3) && fl(e) && (t.options.setext || n));
}
function A2(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (T2(e, n)) {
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
  return /^[\t ]/.test(c) && (c = ji(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
tp.peek = C2;
function tp(e) {
  return e.value || "";
}
function C2() {
  return "<";
}
np.peek = P2;
function np(e, t, n, i) {
  const r = dl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function P2() {
  return "!";
}
ip.peek = E2;
function ip(e, t, n, i) {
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
function E2() {
  return "!";
}
rp.peek = D2;
function rp(e, t, n) {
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
function D2() {
  return "`";
}
function op(e, t) {
  const n = fl(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
sp.peek = L2;
function sp(e, t, n, i) {
  const r = dl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (op(e, n)) {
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
function L2(e, t, n) {
  return op(e, n) ? "<" : "[";
}
ap.peek = R2;
function ap(e, t, n, i) {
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
function R2() {
  return "[";
}
function hl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function F2(e) {
  const t = hl(e), n = e.options.bulletOther;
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
function V2(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function lp(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function I2(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? V2(n) : hl(n);
  const a = e.ordered ? o === "." ? ")" : "." : F2(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), lp(n) === o && d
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
function O2(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function $2(e, t, n, i) {
  const r = O2(n);
  let s = n.bulletCurrent || hl(n);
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
function z2(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const B2 = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Mo([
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
function j2(e, t, n, i) {
  return (e.children.some(function(o) {
    return B2(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function W2(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
cp.peek = _2;
function cp(e, t, n, i) {
  const r = W2(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = io(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = ji(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = io(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ji(f));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function _2(e, t, n) {
  return n.options.strong || "*";
}
function U2(e, t, n, i) {
  return n.safe(e.value, i);
}
function H2(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function G2(e, t, n) {
  const i = (lp(n) + (n.options.ruleSpaces ? " " : "")).repeat(H2(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ks = {
  blockquote: h2,
  break: bu,
  code: b2,
  definition: v2,
  emphasis: Zh,
  hardBreak: bu,
  heading: A2,
  html: tp,
  image: np,
  imageReference: ip,
  inlineCode: rp,
  link: sp,
  linkReference: ap,
  list: I2,
  listItem: $2,
  paragraph: z2,
  root: j2,
  strong: cp,
  text: U2,
  thematicBreak: G2
};
function q2() {
  return {
    enter: {
      table: K2,
      tableData: vu,
      tableHeader: vu,
      tableRow: X2
    },
    exit: {
      codeText: Q2,
      table: Y2,
      tableData: es,
      tableHeader: es,
      tableRow: es
    }
  };
}
function K2(e) {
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
function Y2(e) {
  this.exit(e), this.data.inTable = void 0;
}
function X2(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function es(e) {
  this.exit(e);
}
function vu(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Q2(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Z2));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Z2(e, t) {
  return t === "|" ? t : e;
}
function J2(e) {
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
    join: [ev],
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
    const v = d(m, g, y), M = v[0];
    if (M) {
      let w = m.align ? m.align.length : 0, N = -1;
      if (!w)
        for (; ++N < v.length; )
          v[N].length > w && (w = v[N].length);
      for (; M.length < w; ) M.push("");
    }
    return c(v, m.align);
  }
  function a(m, p, g, y) {
    const v = f(m, g, y), M = c([v]);
    return M.slice(0, M.indexOf(`
`));
  }
  function l(m, p, g, y) {
    const v = g.enter("tableCell"), M = g.enter("phrasing"), w = g.containerPhrasing(m, {
      ...y,
      before: s,
      after: s
    });
    return M(), v(), w;
  }
  function c(m, p) {
    return d2(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, g) {
    const { children: y } = m;
    let v = -1;
    const M = [], w = p.enter("table");
    for (; ++v < y.length; )
      M[v] = f(y[v], p, g);
    return w(), M;
  }
  function f(m, p, g) {
    const { children: y } = m;
    let v = -1;
    const M = [], w = p.enter("tableRow");
    for (; ++v < y.length; )
      M[v] = l(y[v], m, p, g);
    return w(), M;
  }
  function h(m, p, g) {
    const y = Ks.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return y;
    const v = [];
    let M = 0, w = y.indexOf("|");
    for (; w !== -1; ) {
      let N = w;
      for (; N > M && y.charCodeAt(N - 1) === 92; )
        N--;
      v.push(y.slice(M, w)), (w - N) % 2 === 0 && v.push("\\"), M = w, w = y.indexOf("|", w + 1);
    }
    return v.push(y.slice(M)), v.join("");
  }
}
function ev(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && tv(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function tv(e, t) {
  let n = !1;
  return Jh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Ei;
  }), !!((!e.depth || e.depth < 3) && fl(e) && (t.options.setext || n));
}
function nv() {
  return {
    exit: {
      taskListCheckValueChecked: ku,
      taskListCheckValueUnchecked: ku,
      paragraph: rv
    }
  };
}
function iv() {
  return {
    handlers: { paragraph: ov },
    join: [sv]
  };
}
function ku(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function rv(e) {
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
function ov(e, t, n, i) {
  if (!t || t.type !== "listItem" || up(t) !== e)
    return Ks.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Ks.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function sv(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = up(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function up(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function av() {
  return [
    Rw(),
    e2(),
    r2(),
    q2(),
    nv()
  ];
}
function lv(e) {
  return {
    extensions: [
      Fw(),
      t2(e),
      o2(),
      J2(e),
      iv()
    ]
  };
}
function $r(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Mu = {}.hasOwnProperty;
function cv(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    uv(t, e[n]);
  return t;
}
function uv(e, t) {
  let n;
  for (n in t) {
    const r = (Mu.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Mu.call(r, o) || (r[o] = []);
        const a = s[o];
        dv(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function dv(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  $r(e, 0, 0, i);
}
const fv = {
  tokenize: yv,
  partial: !0
}, dp = {
  tokenize: bv,
  partial: !0
}, fp = {
  tokenize: wv,
  partial: !0
}, hp = {
  tokenize: vv,
  partial: !0
}, hv = {
  tokenize: kv,
  partial: !0
}, pp = {
  name: "wwwAutolink",
  tokenize: gv,
  previous: gp
}, mp = {
  name: "protocolAutolink",
  tokenize: xv,
  previous: xp
}, Xt = {
  name: "emailAutolink",
  tokenize: mv,
  previous: yp
}, Vt = {};
function pv() {
  return {
    text: Vt
  };
}
let mn = 48;
for (; mn < 123; )
  Vt[mn] = Xt, mn++, mn === 58 ? mn = 65 : mn === 91 && (mn = 97);
Vt[43] = Xt;
Vt[45] = Xt;
Vt[46] = Xt;
Vt[95] = Xt;
Vt[72] = [Xt, mp];
Vt[104] = [Xt, mp];
Vt[87] = [Xt, pp];
Vt[119] = [Xt, pp];
function mv(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(f) {
    return !Ys(f) || !yp.call(i, i.previous) || pl(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ys(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(hv, d, c)(f) : f === 45 || f === 95 || cl(f) ? (s = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return s && r && Bi(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function gv(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !gp.call(i, i.previous) || pl(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(fv, e.attempt(dp, e.attempt(fp, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function xv(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(f) {
    return (f === 72 || f === 104) && xp.call(i, i.previous) && !pl(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Bi(f) && r.length < 5)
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
    return f === null || vw(f) || st(f) || Ln(f) || vo(f) ? n(f) : e.attempt(dp, e.attempt(fp, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function yv(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function bv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(hp, l, a)(c) : c === null || st(c) || Ln(c) || c !== 45 && vo(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function wv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(hp, t, s)(o) : o === null || st(o) || Ln(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function vv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || st(a) || Ln(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || st(a) || Ln(a) ? t(a) : i(a);
  }
  function s(a) {
    return Bi(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Bi(a) ? (e.consume(a), o) : n(a);
  }
}
function kv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return cl(s) ? n(s) : t(s);
  }
}
function gp(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || st(e);
}
function xp(e) {
  return !Bi(e);
}
function yp(e) {
  return !(e === 47 || Ys(e));
}
function Ys(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || cl(e);
}
function pl(e) {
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
function Mv(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Wt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return jt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return jt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Nv = {
  partial: !0,
  tokenize: Sv
};
function Sv(e, t, n) {
  return i;
  function i(s) {
    return jt(s) ? Wt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || ei(s) ? t(s) : n(s);
  }
}
const Tv = {
  tokenize: Fv,
  partial: !0
};
function Av() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Dv,
        continuation: {
          tokenize: Lv
        },
        exit: Rv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ev
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Cv,
        resolveTo: Pv
      }
    }
  };
}
function Cv(e, t, n) {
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
    const c = nr(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Pv(e, t) {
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
function Ev(e, t, n) {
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
      f === null || f === 91 || st(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(nr(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return st(f) || (o = !0), s++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), s++, c) : c(f);
  }
}
function Dv(e, t, n) {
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
      p === null || p === 91 || st(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = nr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return st(p) || (a = !0), o++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), Wt(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function Lv(e, t, n) {
  return e.check(Nv, t, e.attempt(Tv, t, n));
}
function Rv(e) {
  e.exit("gfmFootnoteDefinition");
}
function Fv(e, t, n) {
  const i = this;
  return Wt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function Vv(e) {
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
            m && $r(h, h.length, 0, Mv(m, o.slice(c + 1, l), a)), $r(h, h.length, 0, [["exit", f, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", d, a]]), $r(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = no(c);
      if (p === 126)
        return f > 1 ? l(p) : (o.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const y = o.exit("strikethroughSequenceTemporary"), v = no(p);
      return y._open = !v || v === 2 && !!g, y._close = !g || g === 2 && !!v, a(p);
    }
  }
}
class Iv {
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
    Ov(this, t, n, i);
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
function Ov(e, t, n, i) {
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
function $v(e, t) {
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
function zv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Bv,
        resolveAll: jv
      }
    }
  };
}
function Bv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(k) {
    let F = i.events.length - 1;
    for (; F > -1; ) {
      const {
        type: ce
      } = i.events[F][1];
      if (ce === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ce === "linePrefix")
        F--;
      else
        break;
    }
    const W = F > -1 ? i.events[F][1].type : null, G = W === "tableHead" || W === "tableRow" ? P : l;
    return G === P && i.parser.lazy[i.now().line] ? n(k) : G(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (o = !0, s += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : ei(k) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), m) : n(k) : jt(k) ? Wt(e, d, "whitespace")(k) : (s += 1, o && (o = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), o = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || st(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function m(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), o = !1, jt(k) ? Wt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : p(k));
  }
  function p(k) {
    return k === 45 || k === 58 ? y(k) : k === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), g) : T(k);
  }
  function g(k) {
    return jt(k) ? Wt(e, y, "whitespace")(k) : y(k);
  }
  function y(k) {
    return k === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : k === 45 ? (s += 1, v(k)) : k === null || ei(k) ? N(k) : T(k);
  }
  function v(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), M(k)) : T(k);
  }
  function M(k) {
    return k === 45 ? (e.consume(k), M) : k === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(k));
  }
  function w(k) {
    return jt(k) ? Wt(e, N, "whitespace")(k) : N(k);
  }
  function N(k) {
    return k === 124 ? p(k) : k === null || ei(k) ? !o || r !== s ? T(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : T(k);
  }
  function T(k) {
    return n(k);
  }
  function P(k) {
    return e.enter("tableRow"), C(k);
  }
  function C(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), C) : k === null || ei(k) ? (e.exit("tableRow"), t(k)) : jt(k) ? Wt(e, C, "whitespace")(k) : (e.enter("data"), S(k));
  }
  function S(k) {
    return k === null || k === 124 || st(k) ? (e.exit("data"), C(k)) : (e.consume(k), k === 92 ? E : S);
  }
  function E(k) {
    return k === 92 || k === 124 ? (e.consume(k), S) : S(k);
  }
}
function jv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Iv();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (Nu(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], f = br(h, t, s, r, void 0, f), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], f = br(h, t, s, r, void 0, f)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], f = br(h, t, s, r, n, f)) : o[1] !== 0 && (f = br(h, t, o, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Nu(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = $v(t.events, n));
  }
  return e;
}
function br(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Gn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Gn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Gn(t.events, n[2]), d = Gn(t.events, n[3]), f = {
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
  return r !== void 0 && (s.end = Object.assign({}, Gn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Nu(e, t, n, i, r) {
  const s = [], o = Gn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Gn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Wv = {
  name: "tasklistCheck",
  tokenize: Uv
};
function _v() {
  return {
    text: {
      91: Wv
    }
  };
}
function Uv(e, t, n) {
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
    return st(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return ei(l) ? t(l) : jt(l) ? e.check({
      tokenize: Hv
    }, t, n)(l) : n(l);
  }
}
function Hv(e, t, n) {
  return Wt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Gv(e) {
  return cv([
    pv(),
    Av(),
    Vv(e),
    zv(),
    _v()
  ]);
}
const qv = {};
function Kv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || qv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Gv(n)), s.push(av()), o.push(lv(n));
}
const Yv = ["img"], Xv = {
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
}, Qv = [Kv];
function v6({ content: e, streaming: t = !1 }) {
  const n = De(
    () => /* @__PURE__ */ u(
      Um,
      {
        skipHtml: !0,
        remarkPlugins: Qv,
        disallowedElements: Yv,
        components: Xv,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ u("div", { className: $(t && "md-streaming"), children: n });
}
const Zv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Jv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Su({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function k6({ spec: e }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(K, { name: "lock" }),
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
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(K, { name: "chevron-down" }) })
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
        const i = Jv(t);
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
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Zv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Su, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Su, { children: `${e.params.length} setting${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: re(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function ek(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function M6({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = ek(e), c = e.provisional && n;
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(K, { name: "ruler" }),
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
function N6(e) {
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
function S6({ designs: e, onChoose: t }) {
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
const tk = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, nk = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, xe = pa(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ b(
    "button",
    {
      ref: c,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        tk[t],
        t !== "accent" && "disabled:opacity-50",
        nk[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(K, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ u(K, { name: r }) : null
      ]
    }
  );
});
function So({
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
        /* @__PURE__ */ u(K, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const ik = fe.out;
function Xs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = at(), a = me(), l = V([]), [c, d] = z(null), f = e.findIndex((y) => y.value === n), h = f < 0 && n ? 0 : f, m = c ?? Math.max(h, 0), p = (y) => {
    const v = (y + e.length) % e.length;
    l.current[v]?.focus();
  }, g = (y) => {
    y !== n && (Pn("toggle"), i(y));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (y) => {
        y.currentTarget.contains(y.relatedTarget) || d(null);
      },
      className: $(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        s
      ),
      children: e.map((y, v) => /* @__PURE__ */ b(
        "button",
        {
          ref: (M) => {
            l.current[v] = M;
          },
          type: "button",
          role: "radio",
          "aria-checked": v === h,
          tabIndex: v === m ? 0 : -1,
          onFocus: () => d(v),
          onClick: () => g(y.value),
          onKeyDown: (M) => {
            if (M.key === "ArrowRight" || M.key === "ArrowDown") p(v + 1);
            else if (M.key === "ArrowLeft" || M.key === "ArrowUp") p(v - 1);
            else if (M.key === "Home") p(0);
            else if (M.key === "End") p(e.length - 1);
            else if (M.key === "Enter" || M.key === " ") g(y.value);
            else return;
            M.preventDefault();
          },
          className: $(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            r ? "px-2" : "px-2.5",
            v === h ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === h ? /* @__PURE__ */ u(
              Q.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : ee.settle, ease: ik },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: y.label })
          ]
        },
        y.value
      ))
    }
  );
}
const rk = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], ok = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function T6(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function A6({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = z(""), [o, a] = z(null), [l, c] = z(""), [d, f] = z(null), [h, m] = z(null), p = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [y, v] = z(g?.id);
  if (g && y !== g.id && (v(g.id), s(""), f(null)), !g) return null;
  const M = o ?? g.unit, w = h === g.id || !!i, N = async (P) => {
    if (!(!t || w)) {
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
    P.preventDefault(), r.trim() && N({ size: r.trim(), unit: M, how: l || void 0 });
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
              disabled: w,
              onClick: () => {
                N({ skip: !0 });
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
        t ? /* @__PURE__ */ b(q, { children: [
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ b("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${re(g.name)} in ${M === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: M === "in" ? "5/16" : "0",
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
              /* @__PURE__ */ u(Xs, { label: "Unit", options: rk, value: M, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Xs, { label: "Measured with", options: ok, value: l, onValueChange: c }),
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(xe, { type: "submit", variant: "accent", size: "md", disabled: w || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ b(xe, { className: "grow whitespace-nowrap", disabled: w, onClick: () => {
                N({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(xe, { className: "grow whitespace-nowrap", disabled: w, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const C6 = "3D printer";
function P6(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const ts = 1e4, Tu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Au = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function sk(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Nn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], d = Tu(n.count);
  for (let T = 0; T < n.count; T++) {
    const P = a[T] = Math.round(n.getX(T) * ts), C = l[T] = Math.round(n.getY(T) * ts), S = c[T] = Math.round(n.getZ(T) * ts);
    let E = Au(P, C, S) & d.length - 1;
    for (; d[E] >= 0; E = E + 1 & d.length - 1) {
      const k = d[E];
      if (a[k] === P && l[k] === C && c[k] === S) break;
    }
    d[E] < 0 && (d[E] = T), o[T] = d[E];
  }
  const f = Tu(r), h = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const v = (T, P) => {
    let C = Au(o[T], o[P], 0) & f.length - 1;
    for (; f[C] >= 0; C = C + 1 & f.length - 1) {
      const S = f[C];
      if (o[h[S]] === o[T] && o[m[S]] === o[P]) break;
    }
    return C;
  }, M = [], w = (T, P) => M.push(n.getX(T), n.getY(T), n.getZ(T), n.getX(P), n.getY(P), n.getZ(P)), N = [0, 0, 0];
  for (let T = 0; T + 2 < r; T += 3) {
    for (let I = 0; I < 3; I++) N[I] = i ? i.getX(T + I) : T + I;
    const [P, C, S] = N;
    if (o[P] === o[C] || o[C] === o[S] || o[S] === o[P]) continue;
    const [E, k, F] = [n.getX(S) - n.getX(C), n.getY(S) - n.getY(C), n.getZ(S) - n.getZ(C)], [W, G, ce] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)];
    let [j, ne, Y] = [k * ce - F * G, F * W - E * ce, E * G - k * W];
    const _ = Math.sqrt(j * j + ne * ne + Y * Y);
    _ > 0 && ([j, ne, Y] = [j / _, ne / _, Y / _]);
    for (let I = 0; I < 3; I++) {
      const [Z, se] = [N[I], N[(I + 1) % 3]], pe = f[v(se, Z)];
      if (pe >= 0 && g[pe]) {
        j * p[pe * 3] + ne * p[pe * 3 + 1] + Y * p[pe * 3 + 2] <= s && w(Z, se), g[pe] = 0;
        continue;
      }
      const lt = v(Z, se);
      f[lt] >= 0 || (f[lt] = y, h[y] = Z, m[y] = se, p.set([j, ne, Y], y * 3), g[y++] = 1);
    }
  }
  for (let T = 0; T < y; T++) g[T] && w(h[T], m[T]);
  return new Float32Array(M);
}
const Wi = 256, ak = Wi * 8, Cu = /* @__PURE__ */ new WeakMap();
function lk(e) {
  const t = Cu.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Wi * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Wi * 3, i.count); o < c; o++) {
      const d = i.getX(o);
      for (let f = 0; f < 3; f++) {
        const h = n.getComponent(d, f);
        h < a[f] && (a[f] = h), h > l[f] && (l[f] = h);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return Cu.set(e, r), r;
}
function Pu(e, t, { origin: n, direction: i }) {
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
function ck(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < ak * 3) return Se.prototype.raycast.call(this, e, t);
  const r = lk(n), s = new Hm().copy(e.ray).applyMatrix4(new oi().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Pu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Pu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Wi * 3, count: (l / 6 + 1 - c) * Wi * 3 }, Se.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const $e = {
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
}, Qs = [$e.part, 15131096, 5212803, 9202334, 5991296, 12159594], _i = () => En() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: $e.stage, gridMinor: $e.gridMinor, gridMajor: $e.gridMajor, gridBorder: $e.gridBorder }, uk = { fail: 0.4, warn: 0.38 }, dk = 0.62, fk = 25, bp = (e, t) => e === "fail" ? t.fail : t.warn, Si = (e, t) => {
  const n = new Vn();
  return n.setAttribute("position", new cn(new Float32Array(e), 3)), new Li(n, t);
};
function hk([e, t], n = 10) {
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
  ], f = _i(), h = new Me();
  return h.add(
    Si(a, new _t({ color: f.gridMinor, toneMapped: !1 })),
    Si(l, new _t({ color: f.gridMajor, toneMapped: !1 })),
    Si(d, new _t({ color: f.gridBorder, toneMapped: !1 })),
    Si(c, new _t({ color: $e.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function pk(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((d) => i / (t * d) <= 30) ?? 250), s = r / 2, o = _i(), a = new Me(), l = [new Ut(o.gridMinor), new Ut(o.gridMajor)].map((d) => ({ color: d, points: [], shades: [] })), c = Math.floor(i / r);
  for (let d = -c; d <= c; d++) {
    const { color: f, points: h, shades: m } = l[d % 5 === 0 ? 1 : 0], p = d * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], v = y.map((M) => Nn.clamp((i - Math.hypot(p, M)) / (i - n), 0, 1));
      if (!(!v[0] && !v[1])) {
        h.push(p, y[0], 0, p, y[1], 0, y[0], p, 0, y[1], p, 0);
        for (const M of [...v, ...v]) m.push(f.r, f.g, f.b, M);
      }
    }
  }
  for (const { points: d, shades: f } of l) {
    const h = Si(d, new _t({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    h.geometry.setAttribute("color", new cn(new Float32Array(f), 4)), a.add(h);
  }
  return a;
}
function mk(e) {
  const t = new Me(), n = new Ge({ color: _i().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new Se(new ho(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const wr = 1.2;
function gk(e) {
  const t = new Se(
    new Bd(1, wr, wr),
    new Ge({ color: $e.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + wr * 2, wr / 2), t;
}
const wp = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, Eu = [0.8, 0.64], xk = new R(0.7, -0.75, 0.6);
function Ui(e, t, n, i = xk) {
  const r = n.getCenter(new R()), s = wp(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new R().setFromMatrixColumn(e.matrixWorld, 0), l = new R().setFromMatrixColumn(e.matrixWorld, 1), c = new R().setFromMatrixColumn(e.matrixWorld, 2);
  let d = s / 2;
  const f = new R();
  for (let h = 0; h < 8; h++) {
    f.set(h & 1 ? n.max.x : n.min.x, h & 2 ? n.max.y : n.min.y, h & 4 ? n.max.z : n.min.z).sub(r);
    const m = f.dot(c);
    d = Math.max(
      d,
      m + Math.abs(f.dot(a)) / (o * e.aspect * Eu[0]),
      m + Math.abs(f.dot(l)) / (o * Eu[1])
    );
  }
  e.position.copy(r).addScaledVector(c, d), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function yk(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function vp(e, t, n) {
  const i = wp(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function kp(e, t) {
  return e.updateMatrixWorld(), new Xm().setFromProjectionMatrix(
    new oi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const bk = /^color-([0-9a-f]{6})-/, wk = /^piece-\d+-1$/, vk = /^hardware-(brass|steel|rubber|bulb)$/, ml = (e) => vk.test(e), Ze = (e) => e === "context" || ml(e);
function Mp(e) {
  const t = bk.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const kk = /^body-\d+-(\d+)$/, Zs = (e) => e.userData.color;
function Mk(e) {
  const t = e.filter(({ paint: o }) => !Ze(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => Mp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ze(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Qs.length : a.index % 2;
    const l = kk.exec(o);
    return l ? Number(l[1]) % Qs.length : null;
  });
}
const Nk = 1.15, Sk = (e) => new Cn().setPositions(sk(e, fk)), Np = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Qm).l < 0.2, Tk = 0.42;
function Js(e, t = Tk) {
  const n = new Ut(e);
  return Np(n) ? n.lerp(new Ut(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Ak(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), s = Mk(r), o = new Me(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const m = new zd({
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
    p.raycast = ck;
    for (const y of [].concat(c.material)) y.dispose();
    p.name = d, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), f && (p.userData.piece = f), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (y) => {
      a.has(h) || a.set(h, Sk(h)), p.add(new St(a.get(h), new an({ color: y, linewidth: Nk, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (ml(d)) {
      const y = d === "hardware-bulb", v = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      m.color.setHex(v), m.roughness = d === "hardware-rubber" ? 0.8 : 0.45, y ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Js(v));
      const M = new Se(
        h,
        new Ge({ color: v, transparent: !0, opacity: 0.35, depthFunc: Gm, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      M.renderOrder = 2, p.add(M);
    } else if (d === "context")
      m.color.setHex(n.context), m.transparent = !0, m.opacity = Ck, m.side = Fn;
    else {
      const y = s[l], v = Mp(d) ?? (d === "text" ? n.text : wk.test(d) ? n.pieceAlt : y !== null ? Qs[y] : n.part);
      p.userData.color = v, m.color.setHex(v), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Js(v));
    }
  }
  return o;
}
const Ck = 0.9, Pk = 0.16;
function Du(e, t) {
  for (const n of rr(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? Pk : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const ir = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ze(t.name));
function Ek(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of ir(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function Dk(e, t) {
  for (const n of ir(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Sp = (e, t) => ir(e).filter((n) => n.visible && n.userData.piece.index === t), Lk = 0.06, Rk = 0.25, vr = 1e-3;
function Fk(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new R();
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
const Vk = (e, t) => e.lo[0] < t.hi[0] - vr && t.lo[0] < e.hi[0] - vr && e.lo[1] < t.hi[1] - vr && t.lo[1] < e.hi[1] - vr, Lu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Tp(e, t, n = [0, 0, 1]) {
  const i = ir(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = Fk(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), f = Lk * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, y], [v, M]) => y.lo[2] - M.lo[2] || Lu(M) - Lu(y) || g - v
  ), m = /* @__PURE__ */ new Map();
  for (const [g, y] of h) {
    let v = 0;
    for (const [M, w] of m) {
      const N = a.get(M);
      Vk(y, N) && (v = Math.max(v, N.hi[2] + w + f - y.lo[2]));
    }
    m.set(g, v);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, v = a.get(y), M = [0, 1].map((w) => ((v.lo[w] + v.hi[w]) / 2 - p[w]) * Rk);
    g.position.copy(o[0]).multiplyScalar(M[0]).addScaledVector(o[1], M[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Ru(e, t, n, i) {
  const s = t.intersectObjects(rr(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const Ik = 5592405, Ok = 0.75;
function $k(e, t) {
  for (const n of ir(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Ik : 0);
    for (const r of n.children) r instanceof St && r.material.color.copy(Js(Zs(n), i ? Ok : void 0));
  }
}
const rr = (e) => e.children.filter((t) => t.isMesh && !Ze(t.name) && t.name !== "target");
function zk(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new At();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new At();
  for (const a of rr(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Wr()) : new Wr();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function ro(e, t = !1) {
  const n = new At(), i = new R();
  for (const r of rr(e)) {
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
const Fu = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Km
};
function Bk(e, t) {
  const n = new Ge({
    ...Fu,
    clippingPlanes: [t],
    side: qm,
    stencilFail: Po,
    stencilZFail: Po,
    stencilZPass: Po
  }), i = new Ge({
    ...Fu,
    clippingPlanes: [t],
    side: Ym,
    stencilFail: Eo,
    stencilZFail: Eo,
    stencilZPass: Eo
  });
  return [n, i].map((r) => new Se(e.geometry, r));
}
function jk(e, t, n, i) {
  const r = new Vn();
  r.setAttribute("position", new cn(new Float32Array(e), 3));
  const s = new Ge({
    color: bp(t, i),
    transparent: !0,
    opacity: uk[t],
    side: Fn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Se(r, s);
}
function Wk(e, t, n) {
  const i = new Vn();
  i.setAttribute("position", new cn(new Float32Array(e), 3));
  const r = new Li(
    new ma(i, 1),
    new _t({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function _k(e, t, n, i, r) {
  const s = [];
  for (let f = 0; f + 5 < e.length; f += 3) s.push(...e.slice(f, f + 6));
  const o = new Vn();
  o.setAttribute("position", new cn(new Float32Array(s), 3));
  const a = new Me(), l = new Li(o, new _t({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Li(
    o,
    new _t({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Se(new Ki(1, 12, 8), new Ge({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
const ns = { color: $e.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function Uk(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new Se(new Ki(1, 12, 8), new Ge({ ...ns, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let d = 0; d < e.length; d += 9) l.push(...e.subarray(d, d + 6));
    const c = new St(new Cn().setPositions(l), new an({ ...ns, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Vn();
  o.setAttribute("position", new cn(e.slice(), 3));
  const a = new Se(o, new Ge({ ...ns, opacity: s, side: Fn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function Hk(e, t, n) {
  const i = new Me(), r = (a, l, c, d) => {
    if (!a.length) return;
    const f = new St(new Cn().setPositions(a), new an({ color: l, linewidth: c, opacity: d, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    f.renderOrder = 996, i.add(f);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, En() ? 10135221 : 4871523, 1.75, 1), r(o, $e.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(gl(e[a].toArray(), "fail", n, $e));
  return i;
}
function Gk(e, t, n, i) {
  const r = new Me();
  if (e.length === 0) return r;
  const s = new Ki(1, 12, 8), o = new Ge({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Se(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Vn();
    c.setAttribute("position", new cn(new Float32Array([...a, ...l]), 3));
    const d = new Li(
      c,
      new _t({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function gl(e, t, n, i) {
  const r = new Ge({ color: bp(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new Se(new Ki(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const qk = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function ke(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), qk(n.material));
  });
}
function ea(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function Ap(e, t, n, i = new oi()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function Kk(e, t) {
  const n = new oi();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? ea(t.track, i) : -1;
    t && r >= 0 ? Ap(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function To(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Yk(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(To) ? "mm" : "°";
}
function Xk(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && To(a)) {
    const l = a[0], c = a[a.length - 1], d = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), m = new Nt((f.x - h.x) * s / 2, (h.y - f.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new Nt(Math.min(260, s * 0.45), 0);
}
function Qk(e, t) {
  const n = Vu(e, t.children.filter((i) => !Ze(i.name)));
  return n.path.length ? n : Vu(e, t.children);
}
function Vu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? ea(e, m) >= 0 : ea(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (y, v) => new R().fromBufferAttribute(p, v * g));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new R()).divideScalar(l.length), d = new R();
    if ("axis" in e) {
      const m = new R(...e.axis).normalize(), p = new R(...e.origin), g = (w) => w.clone().sub(p).addScaledVector(m, -w.clone().sub(p).dot(m)), y = Math.max(...l.map((w) => g(w).length()));
      let v = g(c);
      v.length() < y * 0.05 && (v = g(l.reduce((w, N) => g(N).length() > g(w).length() ? N : w)));
      const M = l.map((w) => w.clone().sub(p).dot(m));
      d.copy(p).addScaledVector(m, (Math.min(...M) + Math.max(...M)) / 2).addScaledVector(v.normalize(), y * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], g = new R(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      To(m) && g.length() ? (g.normalize(), d.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : d.copy(l.reduce((y, v) => v.distanceTo(c) > y.distanceTo(c) ? v : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const f = e.positions.map((m, p) => d.clone().applyMatrix4(Ap(e, p, o))), h = f.reduce((m, p, g) => g ? m + p.distanceTo(f[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: f, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function Zk(e, t, n, i) {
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
const Jk = (e) => "matrices" in e && e.matrices.every(To);
function e5({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = V({ handle: null, tag: null }), o = V(null), a = V(!1), [l, c] = z(!1), d = () => {
    o.current = null, c(!1);
  }, f = (y) => (v) => {
    s.current[y] = v, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = Jk(t), m = Yk(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ b(q, { children: [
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
        onPointerDown: (y) => {
          if (a.current = !1, y.button !== 0) return;
          const v = i()[n], M = y.currentTarget.offsetParent?.getBoundingClientRect();
          !v || !M || (y.currentTarget.setPointerCapture(y.pointerId), o.current = { id: y.pointerId, dx: v.x - (y.clientX - M.left), dy: v.y - (y.clientY - M.top), frame: n }, c(!0));
        },
        onPointerMove: (y) => {
          y.stopPropagation();
          const v = o.current, M = y.currentTarget.offsetParent?.getBoundingClientRect();
          if (!v || v.id !== y.pointerId || !M) return;
          const w = Zk(i(), v.frame, y.clientX - M.left + v.dx, y.clientY - M.top + v.dy);
          w !== v.frame && (v.frame = w, a.current = !0, r(w));
        },
        onPointerUp: (y) => {
          a.current && y.stopPropagation(), d();
        },
        onWheel: (y) => y.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", y.nativeEvent)),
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
const xl = 5e3, is = 1e4, rs = /* @__PURE__ */ new WeakMap();
function fi(e) {
  if (rs.has(e)) return rs.get(e);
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
  return rs.set(e, n), n;
}
function ai(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const Je = (e, t) => new R(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function Cp(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [y, v] = [p - n, g - i], M = y * y + v * v;
    r += y * y, s += y * v, o += v * v, a += y * M, l += v * M;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [d, f] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(d * d + f * f + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - d, g - i - f) - h)));
  return { x: d + n, y: f + i, r: h, off: m };
}
function t5(e) {
  const t = e.length / 9;
  if (t > xl) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let N = 0; N < t; N++) {
    const [T, P, C] = [Je(e, N * 3), Je(e, N * 3 + 1), Je(e, N * 3 + 2)], S = P.sub(T).cross(C.sub(T));
    r.push(S.length()), i = Math.max(i, r[N]), n.push(S.normalize());
  }
  const s = n.filter((N, T) => r[T] > i * 1e-3);
  let o = new R();
  for (const N of s) {
    const T = new R().crossVectors(s[0], N);
    T.lengthSq() > o.lengthSq() && (o = T);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((N) => Math.abs(N) > 1e-3) < 0 && o.negate(), s.some((N) => Math.abs(N.dot(o)) > 4e-3))) return null;
  const l = new R().crossVectors(o, Math.abs(o.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), c = new R().crossVectors(o, l), d = [];
  let [f, h] = [1 / 0, -1 / 0];
  for (let N = 0; N < t * 3; N++) {
    const T = Je(e, N);
    d.push([T.dot(l), T.dot(c)]), f = Math.min(f, T.dot(o)), h = Math.max(h, T.dot(o));
  }
  const m = Cp(d);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(d.map(([N, T]) => Math.round(Math.atan2(T - m.y, N - m.x) * 18e3 / Math.PI) / 100))].sort((N, T) => N - T);
  if (p.length < 4) return null;
  const g = p.map((N, T) => (p[(T + 1) % p.length] - N + 360) % 360 || 360).sort((N, T) => T - N), y = g[0] < 60 && g[0] < g[1] * 1.8, v = Je(e, 0).add(Je(e, 1)).add(Je(e, 2)).divideScalar(3), M = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), w = v.sub(M);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: M, radius: m.r, hollow: n[0].dot(w) < 0, lo: f, hi: h, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function li(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > xl ? null : t5(ai(e, t.faces[n]))), t.round.get(n);
}
const Pp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, rt = (e) => [e.x, e.y, e.z], Mt = (e) => `${Math.round(e.x * is)},${Math.round(e.y * is)},${Math.round(e.z * is)}`;
function Ep(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [Je(e, n * 3), Je(e, n * 3 + 1), Je(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(Mt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function ta([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function n5(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const m of h) n.set(Mt(m), [...n.get(Mt(m)) ?? [], h]);
  const i = (h, m) => {
    const p = (n.get(Mt(h)) ?? []).filter((v) => v !== m);
    if (p.length !== 1) return null;
    const [g, y] = p[0];
    return Mt(g) === Mt(h) ? [g, y] : [y, g];
  }, r = ([h, m]) => m.clone().sub(h).normalize(), s = (h, m) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(m))))) * 180 / Math.PI, o = ([h, m]) => h.distanceTo(m), a = ([h, m]) => [m, h], l = [t, a(t)].some((h) => {
    const m = i(h[1], t);
    return !!m && s(h, m) > 0.3 && s(h, m) < 25 && o(m) < o(h) * 3 && o(h) < o(m) * 3;
  }), c = (h) => {
    const m = [];
    let p = t, g = h;
    for (let y = 0; y < e.length; y++) {
      const v = (n.get(Mt(g[1])) ?? []).filter((N) => N !== p), M = i(g[1], p);
      if (!M || v[0] === t) break;
      const w = s(g, M);
      if (l ? w > 25 || o(M) > o(g) * 3 : w > 0.5) break;
      m.push(M[1]), p = v[0], g = M;
    }
    return m;
  }, d = c(t);
  return { points: l && d.length > 0 && Mt(d[d.length - 1]) === Mt(t[0]) ? [t[0], t[1], ...d] : [...c(a(t)).reverse(), t[0], t[1], ...d], curved: l };
}
const qn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...rt(e[n]), ...rt(t), ...rt(t)]) : [0, 1, 2].flatMap(() => rt(e[0]))), Iu = (e) => e[0].distanceTo(e[e.length - 1]);
function Hi(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: rt(n.clone().applyMatrix4(e.matrix)), normal: rt(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, d = (v) => rt(v.clone().applyMatrix4(e.matrix)), f = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: qn([n]) }), h = fi(o);
  if (!h) return f();
  const m = h.of[t];
  if (m === void 0 || h.faces[m].length > xl) return f();
  const p = ai(o, h.faces[m]);
  if (r > 0) {
    let v = null;
    h.border.has(m) || h.border.set(m, Ep(p));
    const M = h.border.get(m);
    for (const w of M) {
      const N = ta(w, n).distanceTo(n);
      N <= r && (!v || N < v.far) && (v = { line: w, far: N });
    }
    if (v) {
      const { points: w, curved: N } = n5(M, v.line), T = [w[0], w[w.length - 1]].find((Y) => Y.distanceTo(n) <= r), P = Mt(w[0]) === Mt(w[w.length - 1]);
      if (T && !P && Iu(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: d(T) }, mesh: e, shape: qn([T]) };
      if (!N) return { feature: { ...c, kind: "edge", length: Iu(w) }, mesh: e, shape: qn(w) };
      const [C, S, E] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], k = S.clone().sub(C).cross(E.clone().sub(C)).normalize(), F = S.clone().sub(C).normalize(), W = new R().crossVectors(k, F), G = k.lengthSq() ? Cp(w.map((Y) => [Y.dot(F), Y.dot(W)])) : null, ce = w.every((Y) => Math.abs(Y.clone().sub(C).dot(k)) < 0.01), j = Math.max(...w.slice(1).map((Y, _) => Y.distanceTo(w[_]))), ne = w.slice(1).reduce((Y, _, I) => Y + _.distanceTo(w[I]), 0);
      if (G && ce && G.off < 5e-3 + G.r * 5e-4) {
        const Y = F.clone().multiplyScalar(G.x).addScaledVector(W, G.y).addScaledVector(k, C.dot(k)), _ = G.r - Math.sqrt(Math.max(0, G.r ** 2 - (j / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: G.r * 2, axis: rt(k.transformDirection(e.matrix)), center: d(Y), slack: _ },
          mesh: e,
          shape: qn(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: ne, slack: j / 8 }, mesh: e, shape: qn(w) };
    }
  }
  const g = li(o, h, m);
  if (g) {
    const v = h.faces.flatMap((P, C) => {
      const S = li(o, h, C);
      return S && Pp(g, S) && S.lo < g.hi - 0.01 && S.hi > g.lo + 0.01 ? [{ i: C, other: S }] : [];
    }), w = Math.min(360, v.reduce((P, C) => P + C.other.turn, 0)) > 350, [N, T] = [Math.min(...v.map((P) => P.other.lo)), Math.max(...v.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? w ? "hole" : "groove" : w ? "post" : "round",
        across: g.radius * 2,
        length: T - N,
        axis: rt(g.axis.clone().transformDirection(e.matrix)),
        center: d(g.foot.clone().addScaledVector(g.axis, (N + T) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: v.length > 1 ? ai(o, v.flatMap((P) => h.faces[P.i])) : p
    };
  }
  let y = !0;
  for (let v = 0; y && v < p.length / 3; v++) y = Math.abs(Je(p, v).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: p };
}
function i5({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: qn([n]) };
}
function r5(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = fi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, d) => {
      const f = li(o.geometry, l, d);
      if (!f?.hollow) return;
      const h = a.direction.dot(f.axis);
      if (Math.abs(h) < 0.05) return;
      const m = h < 0 ? f.hi : f.lo, p = (m - a.origin.dot(f.axis)) / h;
      if (p <= 0 || n && p >= n.far) return;
      a.at(p, new R()).sub(f.foot).addScaledVector(f.axis, -m).length() < f.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Hi(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: rt(e.direction.clone().negate()) } }, far: i.far } : null;
}
function o5(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = fi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, d) => {
      const f = l.has(d) ? null : li(o.geometry, a, d);
      if (!f || Math.abs(f.radius * 2 - i) > 0.01) return;
      const h = ai(o.geometry, c.slice(0, 1)), m = Je(h, 0).add(Je(h, 1)).add(Je(h, 2)).divideScalar(3), p = Hi(o, c[0], m, new R(0, 0, 1), 0);
      a.faces.forEach((y, v) => {
        const M = li(o.geometry, a, v);
        M && Pp(f, M) && M.lo < f.hi - 0.01 && M.hi > f.lo + 0.01 && l.add(v);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const s5 = new R(), a5 = new R();
function l5(e, t, n, i) {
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
function Ou(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [s5.copy(e).sub(n.a).dot(i), a5.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function c5(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const d = l.distanceTo(c);
    d < (s?.far ?? n) && (s = { far: d, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let f = 0; f < 3; f++) o(...l5(i[l], i[(l + 1) % 3], r[f], r[(f + 1) % 3]));
    const [c, d] = [Ou(i[l], i[(l + 1) % 3], t), Ou(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), d && o(d, d);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function $u(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => Je(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new jd(r, s, o), lo: rt(a), hi: rt(l) };
  });
}
const zu = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function u5(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [$u(e.shape, e.mesh.matrix), $u(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: zu(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      zu(a, c) >= o.far ** 2 || (o = c5(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: rt(o.from), to: rt(o.to) };
}
function d5(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, d) => c === t.shape[d]), a = o ? { mm: s, from: i.at, to: r.at } : u5(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const d = new R(...r.center).sub(new R(...i.center));
      l.centers = d.addScaledVector(c, -d.dot(c)).length();
    }
  }
  return l;
}
const f5 = 20, h5 = 40, Bu = 1.8, p5 = 60, os = (e) => [e.x, e.y, e.z];
function ju(e, t, n, i) {
  const r = fi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = li(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = ai(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new R().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function m5(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new R(), new R(), new R()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, d = l.geometry.getAttribute("position");
    if (!c) continue;
    const f = l === t ? fi(t.geometry)?.of : void 0;
    for (let h = 0; h < c.count / 3; h++) {
      if (f && f[h] === f[n]) continue;
      a.forEach((M, w) => M.fromBufferAttribute(d, c.getX(h * 3 + w)));
      const m = a.filter((M) => !o(M, r) && !o(M, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = ju(t, n, i, p), y = ju(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? f5 : h5) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function g5(e, t, n, i, r, s) {
  const o = fi(t.geometry);
  if (!o) return null;
  const a = (p, g, y, v = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: p, at: os(g), normal: os(r), shown: os(g.clone().applyMatrix4(t.matrix)), tight: v }
  }), l = Hi(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, v] = [0, 3].map((N) => new R().fromArray(l.shape, g + N)), M = ta([y, v], i), w = M.distanceTo(i);
      (!p || w < p.far) && (p = { at: M, a: y, b: v, far: w });
    }
    if (p && m5(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Hi(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const d = o.faces[o.of[n]], f = Ep(ai(t.geometry, d)), h = (p) => f.reduce((g, y) => Math.min(g, ta(y, p).distanceTo(p)), 1 / 0);
  if (h(i) >= Bu) return a("hole", i.clone(), c);
  const m = Math.ceil(d.length / p5);
  for (let p = 0; p < d.length; p += m) {
    const [g, y, v] = [0, 3, 6].map((M) => new R().fromArray(c.shape, p * 9 + M));
    if (h(g.add(y).add(v).divideScalar(3)) >= Bu) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function E6(e, t, n) {
  const i = new ms().setFromQuaternion(new Wr().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const x5 = 2;
function y5(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new R(), new R(), new R()];
  for (const h of e) {
    h.updateMatrix();
    const m = h.geometry.getAttribute("position"), p = h.geometry.index, g = p ? p.count : m.count;
    for (let y = 0; y < g; y += 3) {
      let v = 0;
      for (let M = 0; M < 3; M++) {
        const w = l[M].fromBufferAttribute(m, p ? p.getX(y + M) : y + M).applyMatrix4(h.matrix).dot(r) - o;
        if (w > 0.02) return null;
        w > -0.02 && v++;
      }
      if (v === 3) for (const M of l) a.push(M.x, M.y, M.z);
    }
  }
  if (b5(a, r)) return null;
  const c = n.matrix.clone().invert(), d = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new R(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(d, h);
  const { piece: f } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: f?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: d
  };
}
function b5(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const d = new R(e[c], e[c + 1], e[c + 2]), f = d.dot(n) * s + d.dot(i) * o;
      a = Math.min(a, f), l = Math.max(l, f);
    }
    if (l - a < x5) return !0;
  }
  return !1;
}
function Wu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function w5(e, t, n) {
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
    const [g, y] = p.map(([M, w]) => ({ clientX: M * innerWidth, clientY: w * innerHeight }));
    if (m) {
      if (![g, y].every((M) => document.elementFromPoint(M.clientX, M.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const v = Wu(g, y);
    a && !m && l(a, v), a = v;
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
    const p = Wu(m[0], m[1]);
    s && h.type === "touchmove" && l(s, p), s = p;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = h, y = { x: m, y: p, span: g };
    h.type === "gesturechange" && o && !s && l(o, y), o = h.type === "gestureend" ? null : y;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class v5 extends pg {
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
const _u = 0.9, Uu = 2.4, k5 = 1.6, M5 = 1.5, Hu = 300, N5 = 1e3, Kn = [], S5 = [0, 0, 0, 0, 0, 0], Dp = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let it = null, yl = -1 / 0, Gu = 0, Lp = -1 / 0;
const bl = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Kn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, wl = () => performance.now() - Lp < N5 || !!document.querySelector("dialog[open], [aria-modal='true']");
function qu(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Lp = performance.now());
}
function D6({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Gu;
  Gu = t, e.some((s) => s) && (yl = performance.now());
  const r = bl();
  if (!r || wl()) {
    it = null;
    return;
  }
  it = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** M5 * n), steps: Dp, at: performance.now() } : null, it && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function L6(e, t = 1) {
  yl = performance.now();
  const n = bl();
  if (!n || wl()) return;
  const i = (s) => (it?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  it = { axes: S5, steps: r, at: performance.now() }, n.wake();
}
function T5(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Kn.length || window.addEventListener("keydown", qu, !0), Kn.push(i);
  const s = (o) => {
    performance.now() - yl > Hu || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!it && !r) return !1;
      const o = performance.now();
      if (it && (o - it.at > Hu || wl()) && (it = null), !it || !t.enabled || bl() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, d, f, , h], steps: m } = it;
      it = { ...it, steps: Dp };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * _u * a + m.right) * p,
        (d * _u * a + m.sink) * p,
        -(h * Uu * a + m.twist),
        f * Uu * a + m.tip,
        Math.exp(c * k5 * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Kn.splice(Kn.indexOf(i), 1), !Kn.length && (window.removeEventListener("keydown", qu, !0), it = null);
    }
  };
}
const nn = 8;
function A5(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(nn, Math.min(m, n.width - nn - t.width)), a = e.top - s - nn, l = n.height - e.bottom - s - nn, [c, d] = r ? [a, l] : [l, a], f = t.height > c && d > c ? !r : r, h = f ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...f ? { bottom: Math.max(nn, n.height - e.top + s) } : { top: Math.max(nn, e.bottom + s) },
    maxWidth: n.width - 2 * nn,
    maxHeight: Math.max(0, Math.min(h, n.height - 2 * nn))
  };
}
function Rp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, d = t.current?.getBoundingClientRect();
      if (!c || !d) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const f = getComputedStyle(c), [h, m] = [f.maxWidth, f.maxHeight].map((y) => parseFloat(y) || 1 / 0), p = A5(
        d,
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
const C5 = fe.out;
function Ao({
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
  const [p, g] = z(!1), [y, v] = z(""), M = V(null), w = V(null), N = V(null), T = at(), P = V(h);
  P.current = h, B(() => {
    P.current?.(p), p || v("");
  }, [p]);
  const C = y.trim().toLowerCase(), S = C ? t.filter((E) => typeof E.label == "string" && E.label.toLowerCase().includes(C)) : t;
  return Rp(w, N, p, { align: n, above: i, gap: r }), Qe(() => {
    const E = w.current, k = p && m ? E?.querySelector("[aria-checked=true]") : null;
    E && k && k.offsetTop + 3 * k.offsetHeight > E.clientHeight && (E.scrollTop = k.offsetTop - (E.clientHeight - k.offsetHeight) / 2);
  }, [p]), B(() => {
    if (!p) return;
    const E = (F) => {
      const W = F.target;
      !M.current?.contains(W) && !w.current?.contains(W) && g(!1);
    }, k = (F) => {
      F.key === "Escape" && (g(!1), N.current?.focus());
    };
    return document.addEventListener("pointerdown", E), document.addEventListener("keydown", k), () => {
      document.removeEventListener("pointerdown", E), document.removeEventListener("keydown", k);
    };
  }, [p]), /* @__PURE__ */ b("div", { ref: M, className: $("relative", s), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: N,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": T,
        disabled: d,
        onClick: (E) => {
          E.preventDefault(), E.stopPropagation(), g((k) => !k);
        },
        onKeyDown: (E) => {
          if ((E.key !== "Escape" || p) && E.stopPropagation(), E.key === "Escape" && g(!1), E.key === "Tab" && !E.shiftKey && p) {
            const k = Ku(w.current)[0];
            if (!k) return;
            E.preventDefault(), k.focus({ preventScroll: !0 });
          }
        },
        className: $(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          f ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ u(K, { name: "dots" })
      }
    ),
    Ip(
      /* @__PURE__ */ u(ze, { children: p ? /* @__PURE__ */ b(
        Vp,
        {
          id: T,
          ref: w,
          onKeyDown: (E) => {
            const k = Ku(w.current);
            if (E.key === "ArrowDown" || E.key === "ArrowUp") {
              E.preventDefault();
              const F = k.indexOf(document.activeElement);
              return k[(F + (E.key === "ArrowDown" ? 1 : -1) + k.length) % k.length]?.focus();
            }
            E.key === "Tab" && document.activeElement === (E.shiftKey ? k[0] : k[k.length - 1]) && (N.current?.focus({ preventScroll: !0 }), E.shiftKey ? E.preventDefault() : g(!1));
          },
          className: $(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            m ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            m ? /* @__PURE__ */ b("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(K, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: P5,
                  value: y,
                  onChange: (E) => v(E.target.value),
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
              na,
              {
                items: S,
                onPick: (E) => {
                  E.onSelect(), E.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ u(
              na,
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
function Fp() {
  const [e, t] = z(null), [n, i] = z(), r = V(null), s = at();
  Qe(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), B(() => {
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
  }, a = Ip(
    /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(
      Vp,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          na,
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
function na({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(q, { children: e.map((i, r) => /* @__PURE__ */ b(ha, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ b(q, { children: [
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
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(K, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(K, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Vp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = zy();
  return /* @__PURE__ */ u(
    Q.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: ee.tick, ease: C5 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function P5(e) {
  e?.focus({ preventScroll: !0 });
}
const Ku = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function Ip(e) {
  return typeof document < "u" ? Ud(e, document.body) : e;
}
const Ue = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Op = Object.keys(Ue);
function _n(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Ue[e].map((f, h) => f + a * n[h] + l * i[h]), d = Op.filter((f) => Ue[f].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: d, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const E5 = [
  _n("Front", "rotateY(0deg)", Ue.Right, Ue.Top),
  _n("Right", "rotateY(90deg)", Ue.Back, Ue.Top),
  _n("Back", "rotateY(180deg)", Ue.Left, Ue.Top),
  _n("Left", "rotateY(-90deg)", Ue.Front, Ue.Top),
  _n("Top", "rotateX(90deg)", Ue.Right, Ue.Back),
  _n("Bottom", "rotateX(-90deg)", Ue.Right, Ue.Front)
];
function D5(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function L5({ onSave: e, onClose: t }) {
  const [n, i] = z(""), [r, s] = z(!1), [o, a] = z(null);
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
            ref: R5,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ b("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(xe, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(xe, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const R5 = (e) => e?.focus({ preventScroll: !0 });
function F5({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = z(""), [c, d] = z(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ b(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: E5.map(({ name: h, rotation: m, cells: p }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: y, center: v }) => /* @__PURE__ */ u(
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
                children: v && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              g
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ b("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Ao,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(K, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && o ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  o(f.name);
                } }] : [],
                ...Op.map((h, m) => ({ label: h, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(Ue[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ u(L5, { onSave: s, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const $p = (e, t) => Math.min(e / 5, t / 110);
function V5(e, t, n) {
  const i = e.diameter / 2, r = $p(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new Se(
      new Zm(i - r / 2, i + r / 2, 96),
      new Ge({
        toneMapped: !1,
        color: 1517367,
        side: Fn,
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
function I5(e, t, n, i) {
  const r = e.filter(({ axis: s, center: o, depth: a, diameter: l }) => {
    const c = t.clone().sub(new R(...o)), d = Math.abs(c.getComponent(s)), f = c.setComponent(s, 0), h = l / 2, m = $p(h, i);
    return Math.abs(f.length() - h) > m ? !1 : Math.abs(n.getComponent(s)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= m && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const O5 = 5088255, ia = () => En() ? 7189503 : 2847945, ra = 9226495, Yu = 1.5, gn = Math.PI / 180, $5 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function z5({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Ki(t / 2, 24, 16);
  if (e === "cylinder") return new Jm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, d]) => new Nt(c, d));
    return new eg(l, 40).rotateX(Math.PI / 2);
  }
  return new Bd(t, n, i);
}
function zp(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function oa(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Me(), r = new Me(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Ge({ color: O5, opacity: n, ...s }), a = new an({ color: t ? ra : ia(), linewidth: Yu, ...s }), l = new an({ color: t ? ra : ia(), linewidth: Yu, ...s, opacity: 0.4 }), { motion: c } = e, d = new Me();
  if (c?.kind === "hinge") {
    const f = new Wr().setFromAxisAngle(new R(...$5[c.axis]), c.angle * gn), h = new R(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], m = new oi().makeRotationFromEuler(new ms(f.rotate[0] * gn, f.rotate[1] * gn, f.rotate[2] * gn, "XYZ")).multiply(new oi().makeRotationFromEuler(new ms(h[0] * gn, h[1] * gn, h[2] * gn))).setPosition(...f.at), p = z5(f).applyMatrix4(m), g = new Cn().fromEdgesGeometry(new ma(p, 25));
    for (const y of zp(f)) {
      const v = new Se(p, o), M = new St(g, a);
      if (v.position.copy(y), M.position.copy(y), v.renderOrder = 3, M.renderOrder = 4, r.add(v, M), c?.moves.includes(f.label)) {
        const w = new St(g, l);
        w.position.copy(y), w.renderOrder = 4, d.add(w);
      }
    }
  }
  return i.add(r, d), i;
}
function oo(e) {
  return e.updateWorldMatrix(!0, !0), new At().setFromObject(e.children[0]);
}
function B5(e) {
  e.traverse((t) => {
    t instanceof St && t.material.color.getHex() !== ra && t.material.color.setHex(ia());
  });
}
function j5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => zp(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const W5 = ["x", "y", "z"], _5 = 0.25;
function Bp(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function U5(e, t) {
  const n = [], i = new jd(), r = new R();
  for (const s of e.children) {
    if (!s.isMesh || Ze(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Vn().setAttribute("position", new cn(new Float32Array(n), 3)) : null;
}
function H5(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Bp(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: W5[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new Me().add(
    oa({ shapes: i, motion: null }, !1, _5),
    oa({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = U5(t, l);
    if (!d) continue;
    const f = new Se(d, new Ge({ color: 5088255, opacity: 0.45, side: Fn, ...a })), h = new St(
      new Cn().fromEdgesGeometry(new ma(d)),
      new an({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const m of [f, h]) m.position.setComponent(l.axis, c * l.travel);
    o.add(f, h);
  }
  return o;
}
const Xu = 2.25;
class G5 {
  constructor() {
    this.mask = new tg(1, 1, { samples: 4 }), this.flat = new Ge({ color: 16777215 }), this.pieces = new gs(), this.screen = new gs(), this.eye = new ng(-1, 1, 1, -1, 0, 1), this.ink = new Wd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new Nt() }, color: { value: new Ut() } },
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
    }), this.screen.add(new Se(new ho(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new Nt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Xu * t.getPixelRatio() / s.x, Xu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const q5 = 0.42, K5 = 1.75, Y5 = new R(0.4, -0.9, 2.9).normalize();
class X5 {
  constructor(t) {
    this.scene = t, this.lamp = new ig(16777215, K5), this.ground = new Se(
      new ho(1, 1),
      new rg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = q5, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = og, t.shadowMap.enabled = !0, t.shadowMap.type = sg, t.shadowMap.autoUpdate = !1;
    const n = new ag(t), i = new mg();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(Y5, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(En() ? 0 : 2046556), this.ground.material.opacity = En() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let so = null;
function Q5() {
  const e = so;
  if (so = null, e && !e.getContext().isContextLost()) return e;
  e && jp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new lg({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Z5(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), so ? jp(e) : so = e;
}
function jp(e) {
  e.forceContextLoss(), e.dispose();
}
const Qu = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, J5 = 0.07, e3 = 0.32, Zu = 2e-3;
function t3(e, t, n) {
  const i = new Ut(e), r = Np(i), s = new Se(
    new ho(1, 1),
    new Wd({
      side: Fn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Ut(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: cg,
      stencilFail: Do,
      stencilZFail: Do,
      stencilZPass: Do
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class n3 {
  constructor(t) {
    this.plane = t, this.group = new Me(), this.on = !1, this.away = new _d(), this.caps = [], this.drawn = [], this.frame = new St(new Cn(), new an({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Zs(o), [...n.get(Zs(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const f of Bk(c, this.plane)) this.follow(f, c, r);
        this.follow(new Se(c.geometry, new Ge({ color: o, opacity: J5, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof St);
        d && this.follow(new St(d.geometry, new an({ color: d.material.color, linewidth: 1, opacity: e3, ...i })), c, 3);
      }
      const l = t3(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Zu, Math.max(Zu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Qu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new Cn().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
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
    const l = s(a.p.clone().addScaledVector(Qu[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function i3({ ref: e, section: t, onSection: n, spot: i }) {
  const r = V(null), s = () => {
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
const Wp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function r3(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Wp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function _p(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Wp(n))), target: t.localToWorld(i) };
}
const Up = 1e6, Ju = 10, o3 = 42, s3 = 4e3, a3 = Math.PI / 12, ed = 1.8, l3 = 2, td = 0.9, c3 = 320, or = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Co(e, t) {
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
const nd = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, id = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function u3(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? nd(t) : [], a = e ? nd(e) : [];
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
    f = !1, id(o), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && s(d), id(o));
  };
}
const d3 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), f3 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function vl(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!vp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), kp(e.camera, n);
}
function Hp(e, t) {
  return !e.controls || !vp(e.camera.position, e.controls.target, t) ? !1 : kp(e.camera, t);
}
function xn(e, t) {
  e.plate && (e.scene.remove(e.plate), ke(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? p3(e) : null, i = e.floorGrid && n === null ? t ?? m3(e) : null;
  e.plateSize = i, n !== null && (e.plate = pk(n, e.pitch), e.plate.position.z = e.part ? h3(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = hk(i, e.pitch), e.keptClear && e.plate.add(mk(e.keptClear)), e.scene.add(e.plate));
}
function h3(e) {
  const t = new At();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function p3(e) {
  const { min: t, max: n } = e.part ? new At().setFromObject(e.part) : oo(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function m3(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new At().setFromObject(e.part) : oo(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function ss(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Tp(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, hi(e), sa(e);
}
function as(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? ro(e.part, e.previewing) : null;
  Kk(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  hi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = ro(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    wn(e, l), n.onSection?.(l);
  }
  e.render();
}
function zr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (ke(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = kl(e, i);
  o.length && e.trail.add(Hk(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], d = (i.marks ?? []).filter((f) => f.kind === l).sort((f, h) => Math.abs(f.at - c) - Math.abs(h.at - c))[0];
    d && e.trail.add(gl(d.where, a === "catch" ? "warn" : "fail", s * 1.2, $e));
  }
  e.render(!0);
}
function kl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, Qk(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Gp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), kl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const ao = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function rd(e, t) {
  !e.controls || !e.part || (e.leaving = ao(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...ao(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function od(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? ao(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? _p(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), lo(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const Ml = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new Me();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(Uk(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function qp(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (ke(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(Ml(e, i));
      const n = t?.gap;
      n && e.ruler.add(Gk([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, $e));
    }
    e.render(!0);
  }
}
function Kp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (ke(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(Ml(e, n));
    }
    e.render(!0);
  }
}
function bn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, ke(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(Ml(e, t, !0))), e.render(!0));
}
function sd(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, qp(e, null), Kp(e, null), bn(e, null), zr(e, void 0, !1);
}
const g3 = 1.1;
function Di(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function sa(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Di(e), e.explode) {
    const t = ro(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new hg()).radius / Math.sin(r) * g3, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Nl(e) {
  e.controls && (e.keptClear && e.plateSize ? yk(e.camera, e.controls, e.plateSize) : Ui(e.camera, e.controls, e.box));
}
function ad(e, t) {
  if (!e.part) return;
  Di(e), e.explode && Tp(e.part, 0), e.box = zk(e.part, !!e.keptClear), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? Hp(e, e.box) : t && vl(e, t, e.box)) || Nl(e), e.quiet = !1, e.framed = !0;
}
function ld(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Ui(e.camera, e.controls, new At(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function x3(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), hi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = oo(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = oo(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Hp(e, e.box) : t ? vl(e, t, e.box) : !1;
  o || Ui(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && lo(e, r);
}
function ls(e, t, n) {
  e.sketch = t ? oa(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), x3(e, n);
}
function vi(e, t) {
  e.change && (e.root.remove(e.change), ke(e.change)), e.change = t && e.part ? H5(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Bp(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), hi(e));
}
function y3(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function b3(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, y3(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Nl(e), e.quiet = !1), e.render();
  };
  if (i || or()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (ee.settle * 1e3));
    s(Co(l, fe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const cd = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function lo(e, t, n) {
  const i = e.controls;
  if (!i || or()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = cd(t.position, t.target), o = cd(r.position, r.target), a = Nn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (ee.arrive * 1e3)), f = Co(d, fe.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * f, m = Nn.lerp(s.tilt, o.tilt, f), p = new R(Math.cos(h) * Math.cos(m), Math.sin(h) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, Nn.lerp(s.away, o.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function cs(e, t, n, i) {
  if (i || or()) {
    if (!t) return;
    e.root.remove(t), ke(t);
    return;
  }
  const r = t ?? new Me();
  e.fading = {
    group: r,
    cancel: u3(t, n, {
      seconds: ee.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), ke(r), e.render();
      }
    })
  };
}
function kr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), ke(t.group));
}
function w3(e) {
  const t = e.controls;
  if (!t || or()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = ee.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, a3 * Co(l, fe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function aa(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), ke(e.purge), e.purge = null);
}
function v3(e) {
  if (!e.plate || !e.plateSize || or()) return !1;
  const [t, n] = e.plateSize, i = gk(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * Co(a / ed, fe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - ed - l3;
    if (r.opacity = c <= 0 ? td : td * (1 - Math.min(1, c / ee.settle)), e.render(), c < ee.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    aa(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function ud(e, t, n) {
  !t || n.current || (n.current = v3(e));
}
function k3(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function wn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(rr(e.part)));
    const n = ro(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: k3(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Up);
  e.render();
}
function us(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (ke(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...V5(r, e.plane, e.size));
    }
    e.render();
  }
}
function ki(e, t, n, i) {
  for (const o of e.marks.children) ke(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = jk(o.face, o.severity, e.plane, $e);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = dk, c.add(Wk(o.face, e.plane, $e))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = gl(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      $e
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = _k(o.line, o.at, s, e.plane, $e);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function dd(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function fd(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function hi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) ml(n.name) && (n.visible = t);
}
function hd(e, t, n) {
  Dk(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, hi(e);
}
function M3(e) {
  const t = new At();
  for (const n of e.children) {
    if (!n.isMesh || Ze(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const N3 = 10;
function Gi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function S3(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((F) => F !== o), l = t.min.toArray(), c = t.max.toArray(), d = (F) => {
    const W = e.localToWorld(new R(F[0], F[1], F[2])).project(i);
    return { x: (W.x + 1) / 2 * r, y: (1 - W.y) / 2 * s, z: W.z, world: e.localToWorld(new R(F[0], F[1], F[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const F of [l, c])
    for (const W of [l, c]) {
      const G = (_) => {
        const I = [0, 0, 0];
        return I[o] = _[o], I[a[0]] = F[a[0]], I[a[1]] = W[a[1]], I;
      }, ce = d(G(l)), j = d(G(c)), ne = d(G(l.map((_, I) => (_ + c[I]) / 2)));
      if (ne.z > 1) continue;
      const Y = n === "z" ? ne.x : W === l ? -ne.world.distanceTo(i.position) : -1 / 0;
      (!h || Y > h.score) && (h = { a: ce, b: j, mid: ne, score: Y, ends: [G(l), G(c)] });
    }
  if (!h) return null;
  const m = c[o] - l[o];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const y = Math.hypot(p, g);
  if (!m || y < 1) return null;
  p /= y, g /= y, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const v = h.ends[0].map((F, W) => (F + h.ends[1][W]) / 2), M = (F) => {
    const W = [...v];
    W[F] += Math.sign(v[F] - (l[F] + c[F]) / 2) * m * 0.1;
    const G = d(W);
    return { k: F, away: Math.hypot(G.x - h.mid.x, G.y - h.mid.y), right: G.x - h.mid.x };
  }, N = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(M).sort((F, W) => W.right - F.right)[0], T = Math.sign(v[N.k] - (l[N.k] + c[N.k]) / 2) * m * 0.1 * T3 / Math.max(N.away, 0.5), P = h.ends.map((F) => F.map((W, G) => G === N.k ? W + T : W)), C = [h.ends[0], P[0], P[1], h.ends[1]].map(d).map((F) => [F.x, F.y]);
  let S = h.mid.x - f.x, E = h.mid.y - f.y;
  const k = Math.hypot(S, E) || 1;
  return S /= k, E /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [S, E],
    dir: [p, g],
    pxPerMm: y / m,
    line: C
  };
}
const T3 = 40, Mr = 14, Yp = 800;
function pd(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const p of Sp(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / Yp))
      p.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, y) => Math.max(g, Math.min(p, y)), d = l.left + l.width - n.offsetWidth, f = r + Mr <= d ? r + Mr : i - Mr - n.offsetWidth >= l.left ? i - Mr - n.offsetWidth : d, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = Gi(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function A3(e) {
  const t = new At();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function C3(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Gi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const P3 = 4;
function E3(e, t, n, i) {
  const r = [], s = new R(), o = Math.ceil(t.reduce((f, h) => f + h.geometry.getAttribute("position").count, 0) / Yp);
  for (const f of t) {
    const h = f.geometry.getAttribute("position");
    for (let m = 0; m < h.count; m += o)
      f.localToWorld(s.fromBufferAttribute(h, m)).project(e.camera), r.push(new Nt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new fg().setFromPoints(r).getCenter(new Nt()), l = new Nt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const d = Math.max(...r.map((f) => f.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, d + i / 2 + P3));
}
function D3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], d = c && !e.explode && !e.hiding && e.loaded === e.generation ? Gp(e, c) : [], f = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = d[f];
    for (const k of [l.handle, l.tag]) k && (k.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: m, top: p, width: g, height: y } = e.free, v = (k, F, W, G) => Gi(e.covers, Math.max(m, Math.min(k, m + g - W)), Math.max(p, Math.min(F, p + y - G)), W, G), M = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? M, N = E3(e, kl(e, c).meshes, h, w);
    let [T, P] = v(N.x - M / 2, N.y - M / 2, M, M);
    r && Math.hypot(T + M / 2 - r[0], P + M / 2 - r[1]) < M / 2 + 12 && (T = r[0] - M - 14);
    for (let k = 0; k < 6 && s.some(([F, W]) => Math.hypot(F - T, W - P) < M); k++) T += 12;
    s.push([T, P]);
    const C = d[Math.max(0, f - 1)], S = d[Math.min(d.length - 1, f + 1)], E = Math.atan2(S.y - C.y, S.x - C.x);
    if (l.handle.style.transform = `translate(${T}px, ${P}px) rotate(${Math.abs(E) > Math.PI / 2 ? E + Math.PI : E}rad)`, l.tag) {
      const k = P - l.tag.offsetHeight - 8, F = v(T + M / 2 - l.tag.offsetWidth / 2, k < p ? P + M + 8 : k, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(F[0])}px, ${Math.round(F[1])}px)`;
    }
  }
}
const md = ({ scenery: e = !0, explode: t }) => e && !t;
function R6(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: d, settleKey: f, purge: h, explode: m, className: p } = e, g = md(e), [y, v] = z(!1), M = y || !!e.gridfinity, w = V(null), N = V(null), T = V(null), P = V(!1), C = V(null), S = V(null), E = V(null), k = V(e);
  k.current = e;
  const F = V(!1), W = V([]), G = V([]), ce = V([]), j = V(null), ne = V(null), Y = V(null), _ = V([]), [I, Z] = z(null), se = V([]), pe = De(() => j5(e.sketch), [e.sketch?.id]), lt = V(pe);
  lt.current = pe;
  const tt = e.anchors ?? [], Pe = e.sizes ?? [], qe = [...tt.map((x) => `${x.key}@${x.point.join(",")}`), ...Pe.map((x) => `${x.key}@${x.axis}`)].join("|");
  Qe(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), B(() => {
    T.current?.render();
  }, [qe]), B(() => {
    const x = N.current;
    if (!x) return;
    const D = new gs();
    D.background = new Ut(_i().stage);
    const L = new ug(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const X = new Me(), te = new Me(), [H, ie, oe, he] = [new Me(), new Me(), new Me(), new Me()];
    X.add(te, H, ie, oe, he), D.add(X);
    const ge = new _d(new R(0, 0, -1), Up), Ke = new n3(ge);
    D.add(Ke.group);
    const nt = new X5(D), A = {
      renderer: null,
      scene: D,
      camera: L,
      controls: null,
      plane: ge,
      studio: nt,
      cut: Ke,
      shade: !0,
      root: X,
      rims: new Me(),
      marks: te,
      ruler: H,
      picks: ie,
      hover: oe,
      over: "",
      measured: [],
      chosen: null,
      trail: he,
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
      pitch: Ju,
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
      box: new At(),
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
      A.renderer = Q5();
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const bt = A.renderer?.domElement ?? null;
    let je, dn;
    const en = () => {
      nt.furnish(A.renderer), A.render();
    };
    if (A.renderer && bt) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, bt.className = "block h-full w-full";
      const { renderer: ve } = A;
      nt.furnish(ve), bt.addEventListener("webglcontextrestored", en), x.appendChild(bt), A.controls = new v5(L, bt), je = w5(bt, A.controls, () => {
        C.current = S.current = null;
      }), dn = T5(x, A.controls, { wake: () => A.render(!0), whole: lr });
    }
    const xi = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const ve = dn.push(), be = A.controls.update() || ve;
      be || A.controls.stopMotion(), A.shade && (A.shade = !1, nt.cast(A.renderer, A3(A))), A.renderer.render(D, L);
      const Ye = k.current.piece;
      Ye && A.part && A.loaded === A.generation && (A.outline ??= new G5(), A.outline.draw(A.renderer, L, Sp(A.part, Ye.index), En() ? 15593974 : 1185825)), w.current && D5(w.current, L), A.place(), be && A.render(!0);
    };
    A.place = () => {
      const ve = x.getBoundingClientRect();
      A.covers = (k.current.covers ?? []).flatMap(({ current: wt }) => {
        const Xe = wt?.getBoundingClientRect();
        return Xe?.width ? [[Xe.left - ve.left, Xe.top - ve.top, Xe.bottom - ve.top]] : [];
      });
      const be = A.part?.children.find((wt) => wt.isMesh && !Ze(wt.name));
      let Ye = null;
      for (const [wt, Xe] of (k.current.anchors ?? []).entries()) {
        const ue = W.current[wt];
        if (!ue) continue;
        const We = Xe.asShown ? A.part : be, Ce = We ? We.localToWorld(new R(...Xe.point)).project(L) : null;
        if (!Ce || Ce.z > 1 || !Xe.asShown && (A.explode || A.previewing) || A.loaded !== A.generation) {
          ue.style.visibility = "hidden";
          continue;
        }
        const xt = (Ce.x + 1) / 2 * A.lastW, yt = A.free.left + A.free.width, Be = xt > yt - c3;
        ue.toggleAttribute("data-flip", Be), ue.style.visibility = "visible";
        const _e = (1 - Ce.y) / 2 * A.lastH;
        if (Xe.asShown && (Ye = [xt, _e]), Xe.keepVisible) {
          const tn = xt - (Be ? ue.offsetWidth : 0), fn = Math.max(A.free.left + 10, Math.min(tn, yt - ue.offsetWidth - 10)), zn = A.free.top + A.free.height, Bn = _e + ue.offsetHeight + 24 < zn, dr = tn === fn ? 0 : Bn ? 20 : -ue.offsetHeight - 10, fr = Math.max(A.free.top + 12, Math.min(_e + dr, zn - ue.offsetHeight - 10));
          ue.style.setProperty("--pin-x", `${tn - fn}px`), ue.style.setProperty("--pin-y", `${_e - fr}px`), ue.style.transform = `translate(${fn}px, ${fr}px)`;
        } else
          ue.style.transform = `translate(${xt}px, ${_e}px)${Be ? " translateX(-100%)" : ""}`;
      }
      for (const [wt, Xe] of (k.current.sizes ?? []).entries()) {
        const ue = G.current[wt], We = ce.current[wt];
        if (We && (We.style.visibility = "hidden"), !ue) continue;
        const Ce = !be || !A.localBox || A.explode ? null : S3(be, A.changeBox ?? A.localBox, Xe.axis, L, A.lastW, A.lastH);
        if (!Ce || Ce.edge[0] < 0 || Ce.edge[0] > A.lastW || Ce.edge[1] < 0 || Ce.edge[1] > A.lastH) {
          ue.style.visibility = "hidden";
          continue;
        }
        ue.style.visibility = "visible", ue.dataset.dx = String(Ce.dir[0]), ue.dataset.dy = String(Ce.dir[1]), ue.dataset.pxMm = String(Ce.pxPerMm);
        const [xt, yt] = Ce.out, Be = ue.offsetWidth / 2, _e = ue.offsetHeight / 2;
        if (Xe.line && We) {
          const [Lm, jn, Wn, Rm] = Ce.line, [Fm, Vm, Im] = We.querySelectorAll("line");
          for (const [hn, bi, $l] of [[Fm, Lm, jn], [Vm, jn, Wn], [Im, Wn, Rm]])
            hn.setAttribute("x1", String(bi[0])), hn.setAttribute("y1", String(bi[1])), hn.setAttribute("x2", String($l[0])), hn.setAttribute("y2", String($l[1]));
          We.querySelectorAll("circle").forEach((hn, bi) => {
            hn.setAttribute("cx", String([jn, Wn][bi][0])), hn.setAttribute("cy", String([jn, Wn][bi][1]));
          }), We.style.visibility = "visible";
          const { left: Vl, top: Il, width: Om, height: $m } = A.free, Ol = Gi(A.covers, Math.max(Vl + 4, Math.min((jn[0] + Wn[0]) / 2 - Be, Vl + Om - 2 * Be - 4)), Math.max(Il + 4, Math.min((jn[1] + Wn[1]) / 2 - _e, Il + $m - 2 * _e - 4)), 2 * Be, 2 * _e);
          ue.style.transform = `translate(${Ol[0]}px, ${Ol[1]}px)`;
          continue;
        }
        const tn = N3 + Math.min(xt ? Be / Math.abs(xt) : 1 / 0, yt ? _e / Math.abs(yt) : 1 / 0), fn = Ce.edge[0] + xt * tn - Be, zn = Ce.edge[1] + yt * tn - _e, { left: Bn, top: dr, width: fr, height: Dm } = A.free, Fl = Gi(A.covers, Math.max(Bn + 4, Math.min(fn, Bn + fr - 2 * Be - 4)), Math.max(dr + 4, Math.min(zn, dr + Dm - 2 * _e - 4)), 2 * Be, 2 * _e);
        ue.style.transform = `translate(${Fl[0]}px, ${Fl[1]}px)`;
      }
      pd(A, k.current.piece?.index, ne.current), C3(A, Y.current), D3(A, k.current.playback, _.current, Y.current, Ye);
      const gt = [];
      for (const [wt, Xe] of lt.current.entries()) {
        const ue = se.current[wt];
        if (!ue) continue;
        const We = A.sketch?.visible ? A.sketch.localToWorld(Xe.point.clone()).project(L) : null, [Ce, xt] = [ue.offsetWidth, ue.offsetHeight], yt = We ? (We.x + 1) / 2 * A.lastW - Ce / 2 : 0, Be = We ? (1 - We.y) / 2 * A.lastH - xt / 2 : 0, _e = !!We && We.z <= 1 && gt.every(([tn, fn, zn, Bn]) => yt > zn || yt + Ce < tn || Be > Bn || Be + xt < fn);
        ue.style.visibility = _e ? "visible" : "hidden", _e && (ue.style.transform = `translate(${yt}px, ${Be}px)`, gt.push([yt - 4, Be - 4, yt + Ce + 4, Be + xt + 4]));
      }
    }, A.render = (ve) => {
      ve || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(xi));
    };
    const On = (ve, be) => {
      const Ye = Math.floor(ve), gt = Math.floor(be);
      !Ye || !gt || Ye === A.lastW && gt === A.lastH || (A.lastW = Ye, A.lastH = gt, A.renderer?.setSize(Ye, gt, !1), yi(!0));
    }, yi = (ve) => {
      const be = k.current.free?.current?.getBoundingClientRect(), Ye = x.getBoundingClientRect(), gt = be?.width && be.height ? { left: be.left - Ye.left, top: be.top - Ye.top, width: be.width, height: be.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      be && (x.style.setProperty("--free-left", `${gt.left}px`), x.style.setProperty("--free-bottom", `${A.lastH - gt.top - gt.height}px`)), b3(A, gt, !!k.current.camera || A.touched || !!A.nudgeRaf || !!A.before, ve || !A.free.width);
    }, Ae = new ResizeObserver((ve) => {
      const be = ve[ve.length - 1].contentRect;
      On(be.width, be.height);
    });
    Ae.observe(x), On(x.clientWidth, x.clientHeight);
    const mt = k.current.free?.current, dt = mt ? new ResizeObserver(() => {
      x.clientWidth === A.lastW && x.clientHeight === A.lastH && yi(!1);
    }) : null;
    mt && dt?.observe(mt);
    const Pt = A.report = () => {
      A.camTimer = null, A.controls && k.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, Oe = () => {
      A.before && (A.before = null, k.current.onTurned?.());
    }, zt = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, Z(null), Oe(), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(Pt, 250));
    };
    A.controls?.addEventListener("change", zt);
    function lr(ve) {
      if (!A.controls || !(A.part || A.sketch)) return;
      const be = ao(A), Ye = be.position.clone().sub(be.target);
      A.controls.stopMotion(), A.quiet = !0, Di(A), ve && !A.keptClear ? Ui(A.camera, A.controls, A.box, Ye) : Nl(A), sa(A), A.quiet = !1, A.touched = !0, Z(null), Oe(), lo(A, be, A.report);
    }
    const $n = () => {
      A.hand = !0, A.nudgeRaf && (cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1, Oe());
    }, cr = () => {
      A.hand = !!A.controls?.hasPointer() || !!dn?.holds();
    };
    A.controls?.addEventListener("start", $n), A.controls?.addEventListener("end", cr);
    const ur = new MutationObserver(() => {
      D.background = new Ut(_i().stage), A.plate && xn(A, A.plateSize), A.sketch && B5(A.sketch), zr(A, A.previewing || k.current.trail ? k.current.playback : void 0, k.current.trail), nt.tint(), A.render();
    });
    return ur.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      ur.disconnect(), Ae.disconnect(), dt?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), Pt()), A.generation++, A.targetGeneration++;
      for (const ve of [A.rims, A.ruler, A.picks, A.hover, A.trail]) ke(ve);
      A.controls?.removeEventListener("change", zt), A.controls?.removeEventListener("start", $n), A.controls?.removeEventListener("end", cr), je?.(), dn?.leave(), A.controls?.dispose(), Ke.dispose(), nt.dispose(), aa(A);
      for (const ve of te.children) ke(ve);
      kr(A), A.part && ke(A.part), A.sketch && ke(A.sketch), A.change && ke(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && ke(A.plate), bt?.removeEventListener("webglcontextrestored", en), A.renderer && Z5(A.renderer), delete x.__nurbViewer, T.current = null;
    };
  }, []), B(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const D = ++x.generation;
    kr(x);
    const L = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), ke(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      sd(x), L(), vi(x, null), Jt(x, null), x.pieces = 0, k.current.onPieces?.([]), xn(x, k.current.bed), ld(x), x.cut.detach(), ki(x, [], null, null), wn(x, k.current.section);
      return;
    }
    const X = new zl();
    (e.comparison ? X.parseAsync(Uint8Array.from(atob(e.comparison.glb), (H) => H.charCodeAt(0)).buffer, "") : X.loadAsync(t)).then((H) => {
      if (D !== x.generation) {
        ke(H.scene);
        return;
      }
      const ie = Ak(H.scene, x.plane, $e);
      if (x.loaded = D, x.loadedUrl = t ?? void 0, !ie.children.length) {
        L(), ke(ie), x.cut.detach(), ki(x, [], null, null), wn(x, k.current.section);
        return;
      }
      sd(x);
      const oe = x.part;
      oe && x.ghost && oe.remove(x.ghost), x.ghost && ie.add(x.ghost), fd(ie, md(k.current)), k.current.comparison && dd(ie, k.current.comparison.layer), x.hardware = k.current.hardware ?? !0, k.current.seeThrough && Du(ie, !0), x.root.add(ie, x.rims), x.part = ie, x.localBox = M3(ie), vi(x, null), Jt(x, null);
      const he = Ek(ie);
      x.pieces = he.length, hd(x, ie, k.current.hiddenPieces ?? []), ad(x, k.current.camera), ss(x, k.current.explode ?? 0, k.current.up), x.posed = "", as(x, k.current.playback, { ...k.current, section: null }), zr(x, k.current.playback, k.current.trail), k.current.onPieces?.(he), xn(x, k.current.bed), ud(x, k.current.purge, F), E.current = k.current.camera ?? null, vi(x, k.current.change), x.cut.detach(), wn(x, k.current.section), us(x, k.current), ki(x, k.current.findings ?? [], k.current.highlight, k.current.sharpEdges);
      const ge = x.sketch;
      ls(x, k.current.sketch, null);
      const Ke = oe && ge ? new Me().add(oe, ge) : oe ?? ge;
      Ke && (x.root.add(Ke), cs(x, Ke, ie, !!k.current.instantSwap)), k.current.follow && (rd(x, !0), od(x, k.current.follow, k.current.onTurned)), x.render();
    }).catch((H) => {
      if (D !== x.generation) return;
      vi(x, k.current.change), k.current.comparison?.failed();
      const ie = x.sketch;
      ls(x, k.current.sketch, null), cs(x, ie, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, H);
    });
  }, [t, e.comparison?.glb]), B(() => {
    const x = T.current;
    !x || !e.comparison || (dd(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), B(() => {
    const x = T.current;
    if (!x) return;
    const { sketch: D } = k.current;
    if (t && x.loaded !== x.generation || !D && !x.sketch) return;
    kr(x);
    const L = x.sketch;
    ls(x, D, k.current.camera), x.part || xn(x, k.current.bed), cs(x, L, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const It = JSON.stringify(e.change ?? null);
  B(() => {
    const x = T.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (vi(x, e.change), x.render());
  }, [It]);
  const Ee = (i ?? [0, 0, 0]).join(",");
  B(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const D = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new zl().loadAsync(n).then((L) => {
      if (D !== x.targetGeneration) {
        ke(L.scene);
        return;
      }
      const X = f3(L.scene);
      if (!X) return;
      X.attributes.normal || X.computeVertexNormals();
      const te = new Se(
        X,
        new zd({
          color: $e.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Fn,
          clippingPlanes: [x.plane]
        })
      );
      te.name = "target";
      const H = Ee.split(",").map(Number);
      te.position.set(H[0], H[1], H[2]), x.ghost = te, x.part?.add(te), x.render();
    }).catch(() => {
    });
  }, [n, Ee]), Qe(() => {
    const x = T.current;
    x && us(x, k.current);
  }, [t, e.holes, e.activeSize]), Qe(() => {
    C.current = S.current = null, N.current && (N.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Qt = e.follow?.id;
  Qe(() => {
    const x = T.current;
    x && rd(x, !!Qt);
  }, [Qt]);
  const Zt = V(e.posedBy);
  Qe(() => {
    const x = T.current;
    if (!x) return;
    const D = x.loadedUrl === t ? e.playback : void 0, L = Zt.current !== e.posedBy;
    L && !Zt.current && (x.recut = x.cut.keep()), L && !e.posedBy && (x.recut?.(), x.recut = null), Zt.current = e.posedBy, as(x, D, L ? { ...k.current, section: null } : k.current), zr(x, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Qe(() => {
    const x = T.current;
    x && qp(x, e.measurement);
  }, [e.measurement]), Qe(() => {
    const x = T.current;
    x && Kp(x, e.selected);
  }, [e.selected]), B(() => {
    const x = T.current;
    x && !e.measuring && bn(x, null);
  }, [e.measuring]), B(() => {
    const x = T.current;
    !x || x.loaded !== x.generation || ki(x, r ?? [], s, o);
  }, [r, s, o]), B(() => {
    const x = T.current;
    x && (fd(x.part, g), x.render());
  }, [g]), B(() => T.current?.render(!0), [e.motionHandles]), B(() => {
    const x = T.current;
    x && (x.hardware = e.hardware ?? !0, hi(x), x.render());
  }, [e.hardware]), B(() => {
    const x = T.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.openFloor = !!e.openFloor, x.keptClear = e.keptClear, x.floorGrid || aa(x), xn(x, a), ld(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const Ot = !!e.seeThrough;
  B(() => {
    const x = T.current;
    x?.part && (kr(x), Du(x.part, Ot), x.render());
  }, [Ot]);
  const ct = V(f);
  B(() => {
    const x = T.current, D = ct.current;
    ct.current = f, !(!x || f === void 0 || f === D || x.before) && w3(x);
  }, [f]), B(() => {
    const x = T.current;
    x && ud(x, h, F);
  }, [h, a?.[0], a?.[1]]), B(() => {
    let x = null;
    const D = () => {
      v(!0), x && clearTimeout(x), x = setTimeout(() => v(!1), s3);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), x && clearTimeout(x);
    };
  }, []), B(() => {
    const x = T.current;
    x && (x.pitch = M ? o3 : Ju, xn(x, k.current.bed), x.render());
  }, [M]);
  const $t = (l ?? [0, 0, 1]).join(",");
  B(() => {
    const x = T.current;
    if (!x) return;
    const D = new R(...$t.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(D, new R(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (ad(x, k.current.camera), ss(x, x.explode, k.current.up), xn(x, k.current.bed), wn(x, k.current.section), us(x, k.current), ki(x, k.current.findings ?? [], k.current.highlight, k.current.sharpEdges)), x.render();
  }, [$t]), B(() => {
    const x = T.current;
    if (x) {
      x.measured.length && x.explode !== (m ?? 0) && k.current.onMeasure?.(null), ss(x, m ?? 0, k.current.up), !m && x.loadedUrl === t && as(x, k.current.playback, { ...k.current, section: null });
      for (const D of x.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), B(() => {
    const x = T.current;
    x && wn(x, c);
  }, [c]);
  const O = (e.hiddenPieces ?? []).join(",");
  B(() => {
    const x = T.current;
    x?.part && (hd(x, x.part, k.current.hiddenPieces ?? []), wn(x, k.current.section));
  }, [O]), B(() => {
    const x = T.current;
    x && od(x, k.current.follow, k.current.onTurned);
  }, [Qt]), Qe(() => {
    const x = T.current;
    x && (pd(x, e.piece?.index, ne.current), x.render());
  }, [e.piece]);
  const J = !!e.onPick || !!e.measuring;
  B(() => {
    const x = T.current;
    x && J && Jt(x, null);
  }, [J]), B(() => {
    const x = T.current;
    if (!x || !(x.part || x.sketch) || !d || d3(d, E.current) || (E.current = d, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const D = vl(x, d, x.box);
    x.quiet = !1, D && x.render();
  }, [d]);
  function ae(x) {
    const D = T.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Di(D), x === "home")
        Ui(D.camera, D.controls, D.box);
      else {
        const L = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(L).add(D.controls.target), D.controls.update();
      }
      sa(D);
    }
  }
  function Te(x) {
    const D = T.current;
    if (!D?.controls || !D.part) return;
    const L = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Di(D);
    const { position: X, target: te } = _p(x, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(X), D.controls.target.copy(te), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, k.current.onTurned?.()), lo(D, L, () => {
      Z(x.name), D.report();
    }), D.render(!0);
  }
  function ye() {
    const x = T.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, k.current.onTurned?.());
  }
  const ut = (x, D) => {
    const L = N.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const X = new dg();
    return X.setFromCamera(
      new Nt((x.clientX - L.left) / L.width * 2 - 1, -((x.clientY - L.top) / L.height) * 2 + 1),
      D.camera
    ), X;
  };
  function ar(x, D, L, X = !1, te = L) {
    const H = (x.part?.children ?? []).filter((A) => A.isMesh && A.visible), ie = (A) => !x.cut.on || x.plane.distanceToPoint(A.point) >= 0, oe = D.intersectObjects(H.filter((A) => !Ze(A.name)), !1).find(ie), he = te ? D.intersectObjects(H.filter((A) => A.name === "context"), !1).find(ie) : void 0, ge = he && (!oe || he.distance < oe.distance) ? he : oe, Ke = (A) => 2 * Math.tan(Nn.degToRad(x.camera.fov / 2)) * A / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const A = r5(D.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), H.filter((je) => !Ze(je.name)));
      if (A && (!ge || ge.distance > A.far && A.found.feature.across < Ke(A.far) * 40)) return A.found;
    }
    if (!ge?.face || ge.faceIndex == null) return null;
    const nt = Ke(x.camera.position.distanceTo(ge.point));
    return Hi(ge.object, ge.faceIndex, ge.object.worldToLocal(ge.point.clone()), ge.face.normal, L ? nt * (X ? 14 : 7) : 0, ge === oe ? "part" : "object");
  }
  function Dl(x, D, L) {
    const X = L ?? ar(x, D, !1, !1, !0);
    if (!X) return null;
    const te = X.feature.on === "object" || ["spot", "curved"].includes(X.feature.kind), H = te ? i5(X) : X, ie = te ? [H] : o5(H, x.part.children.filter((he) => he.isMesh && !Ze(he.name))), oe = `${H.mesh.uuid}:${H.shape.slice(0, 9).join()}`;
    return x.chosen = { id: oe, found: ie }, { ...H.feature, id: oe, count: ie.length };
  }
  function Em(x, D, L) {
    if (ar(x, D, !1)?.feature.kind === "hole") return null;
    const X = (x.part?.children ?? []).filter((oe) => oe.isMesh && oe.visible && !Ze(oe.name)), te = (x.part?.children ?? []).filter((oe) => oe.isMesh && oe.visible && oe.name === "context"), H = D.intersectObjects([...X, ...te], !1).find((oe) => !x.cut.on || x.plane.distanceToPoint(oe.point) >= 0);
    if (!H?.face || H.faceIndex == null || H.object.name === "context") return null;
    const ie = 2 * Math.tan(Nn.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(H.point) / (x.free.height || x.lastH || 1);
    return g5(X, H.object, H.faceIndex, H.object.worldToLocal(H.point.clone()), H.face.normal, ie * (L ? 14 : 7));
  }
  function Ll(x, D) {
    const L = (x.part?.children ?? []).filter((H) => H.isMesh && H.visible && !Ze(H.name)), X = D.intersectObjects(L, !1)[0];
    if (!X?.face) return;
    const te = X.object.userData.piece?.index;
    return y5(L.filter((H) => H.userData.piece?.index === te), {
      mesh: X.object,
      point: X.object.worldToLocal(X.point.clone()),
      normal: X.face.normal
    });
  }
  function Rl(x, D) {
    const L = k.current.playback;
    if (!L || !D || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const X = D.intersectObjects(x.part.children.filter((ie) => ie.visible && ie.isMesh), !1).find((ie) => !x.cut.on || x.plane.distanceToPoint(ie.point) >= 0), te = X?.object.userData.piece;
    if (!X || !te) return;
    const H = L.tracks.findIndex((ie) => ie.pieces.includes(te.index));
    if (H >= 0) return { index: H, piece: te, point: X.point };
  }
  const Jt = (x, D, L, X = "") => {
    const te = j.current, H = N.current?.getBoundingClientRect();
    if (te && H && D && L) {
      te.textContent = re(D) + X;
      const ie = Math.min(L.clientX - H.left + 14, H.width - te.offsetWidth - 8), oe = Math.min(L.clientY - H.top + 14, H.height - te.offsetHeight - 8);
      te.style.transform = `translate(${ie}px, ${oe}px)`, te.style.visibility = "visible";
    } else te && (te.style.visibility = "hidden");
    N.current && (N.current.style.cursor = D ? "pointer" : ""), !(D === x.lit || !x.part) && (x.lit = D, $k(x.part, D), x.render(!0));
  };
  return /* @__PURE__ */ b(
    "div",
    {
      ref: N,
      className: $("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onMouseDown: (x) => {
        P.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        P.current = !1;
        const D = T.current, L = k.current.playback;
        if (C.current = null, S.current = x.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !S.current || !L || !D?.part || x.target !== D.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const X = Rl(D, ut(x, D));
        if (!X) return;
        D.controls?.stopMotion();
        const te = L.tracks[X.index], { width: H, height: ie } = x.currentTarget.getBoundingClientRect();
        C.current = {
          id: x.pointerId,
          origin: new Nt(x.clientX, x.clientY),
          index: X.index,
          active: !1,
          start: te === L.track ? L.frame : te.positions.indexOf(te.at),
          path: Xk(te, X.piece.index, X.point, D.part, D.camera, H, ie)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = S.current = null;
      },
      onPointerMove: (x) => {
        const D = T.current, L = C.current, { onPiece: X, onPick: te, playback: H } = k.current;
        if (L && H && L.id === x.pointerId) {
          const he = new Nt(x.clientX, x.clientY).sub(L.origin);
          if (!L.active) {
            if (he.length() <= 5) return x.stopPropagation();
            if (S.current = null, D && Jt(D, null), Math.abs(he.cross(L.path)) > Math.abs(he.dot(L.path))) {
              C.current = null;
              return;
            }
            L.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const ge = H.tracks[L.index], Ke = ge.positions.length - 1, nt = Math.round(he.dot(L.path) / L.path.lengthSq() * Ke);
          ye(), H.seek(ge, Math.max(0, Math.min(Ke, L.start + nt)), !0);
          return;
        }
        if (k.current.onSide) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const he = ut(x, D);
          return bn(D, he && Ll(D, he) || null);
        }
        if (k.current.measuring) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const he = ut(x, D);
          return bn(D, he && ar(D, he, !0));
        }
        if (!D?.part || !D.pieces || !X && !H || te || x.buttons) return;
        const ie = ut(x, D), oe = Rl(D, ie);
        oe ? (Jt(D, oe.piece.part || null, x, " · Drag to move"), x.currentTarget.style.cursor = "grab") : Jt(D, ie && X && Ru(D.part, ie, D.plane, D.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = T.current;
        x && (Jt(x, null), bn(x, null));
      },
      onPointerUp: (x) => {
        C.current && (x.currentTarget.style.cursor = ""), C.current = null;
        const D = S.current;
        S.current = null;
        const L = T.current, { onHighlight: X, onPick: te, onPiece: H, holes: ie, faces: oe, onFeature: he, measuring: ge, onMeasure: Ke, onSelect: nt, onSide: A, onHand: bt } = k.current;
        if (!D || !L || !X && !te && !H && !he && !ge && !nt && !A || Math.hypot(x.clientX - D[0], x.clientY - D[1]) > 5) return;
        const je = ut(x, L);
        if (!je) return;
        if (A) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const Ae = Ll(L, je);
          return Ae === void 0 ? void 0 : (bn(L, null), A(Ae && { normal: Ae.feature.normal, piece: Ae.feature.piece }));
        }
        if (ge) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const Ae = ar(L, je, !0, x.pointerType === "touch");
          if (!Ae) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Ae] : [Ae], bn(L, null), Ke?.(d5(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (te) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const Ae = (L.part?.children ?? []).filter((Oe) => Oe.isMesh && Oe.visible), mt = (Oe) => !L.cut.on || L.plane.distanceToPoint(Oe.point) >= 0, dt = je.intersectObjects(Ae.filter((Oe) => !Ze(Oe.name)), !1).find(mt), Pt = dt ?? je.intersectObjects(Ae.filter((Oe) => Oe.name === "context"), !1).find(mt);
          if (Pt?.face) {
            const Oe = Pt.object.worldToLocal(Pt.point.clone()), zt = Pt.face.normal;
            te({ point: [Oe.x, Oe.y, Oe.z], normal: [zt.x, zt.y, zt.z], on: dt ? "part" : "object" });
          }
          return;
        }
        const dn = L.marks.visible ? je.intersectObjects(L.glows, !1).find((Ae) => !L.cut.on || L.plane.distanceToPoint(Ae.point) >= 0) : void 0, en = x.shiftKey;
        if (dn && !en) {
          X?.(dn.object.userData.finding);
          return;
        }
        const xi = H && L.part ? Ru(L.part, je, L.plane, L.cut.on) : null, On = bt && x.button === 0 && L.loaded === L.generation ? Em(L, je, x.pointerType === "touch") : null;
        bt?.(!en && On?.spot || null, xi);
        const yi = On?.spot.kind === "round" ? On.found : void 0;
        if (xi && H && !en) {
          Jt(L, null), H(xi, L.loaded === L.generation ? Dl(L, je, yi) : null);
          return;
        }
        if (H?.(null), nt && x.button === 0 && L.loaded === L.generation) {
          const Ae = Dl(L, je, yi);
          (Ae || !en) && nt(Ae, en);
        }
        if (he && (ie?.length || oe?.length) && L.part && L.loadedUrl === t && L.loaded === L.generation && !L.explode && x.button === 0) {
          const Ae = L.part.children.filter((dt) => dt.isMesh && dt.visible), mt = je.intersectObjects(Ae, !1).find((dt) => !L.cut.on || L.plane.distanceToPoint(dt.point) >= 0);
          if (mt?.face && !Ze(mt.object.name)) {
            const dt = mt.object.worldToLocal(mt.point.clone()), Pt = mt.face.normal, Oe = I5(ie ?? [], dt, Pt, L.size), zt = oe?.filter(({ axis: $n, center: cr, sign: ur }) => ur * Pt.getComponent($n) > 0.999 && Math.abs(dt.getComponent($n) - cr[$n]) < 1e-3), lr = Oe ?? (zt?.length === 1 ? zt[0] : null);
            if (lr) {
              P.current = x.pointerType === "touch", he(lr);
              return;
            }
          }
        }
        he?.(null), X?.(null);
      },
      children: [
        tt.map((x, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              W.current[D] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        Pe.some((x) => x.line) ? /* @__PURE__ */ u("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Pe.map((x, D) => /* @__PURE__ */ b("g", { ref: (L) => {
          ce.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ u("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ u("line", {}),
          /* @__PURE__ */ u("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ u("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ u("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, x.key)) }) : null,
        Pe.map((x, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              G.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => {
              P.current = !1, L.stopPropagation();
            },
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => N.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: ne,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        pe.map(({ text: x }, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              se.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((x, D) => /* @__PURE__ */ u(
          e5,
          {
            ref: (L) => {
              _.current[D] = L;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => T.current ? Gp(T.current, x) : [],
            onSeek: (L) => {
              ye(), k.current.playback?.seek(x, L, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ u(
          i3,
          {
            ref: Y,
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
            ref: j,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ b(
          "div",
          {
            className: $("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              M && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ b("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                F5,
                {
                  cube: w,
                  snap: ae,
                  views: e.views,
                  at: I,
                  onView: Te,
                  onSave: e.onSaveView && t ? async (x) => {
                    const D = T.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(r3(x, D.part, D.camera, D.controls.target)), Z(x));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (x) => {
                    await e.onRemoveView?.(x), Z(null);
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
const L3 = fe.out, R3 = { duration: ee.settle, ease: L3 }, F3 = { duration: 0 };
function V3({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = z("idle"), r = V("idle"), s = V(0), o = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = Ne(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), d = Ne(() => {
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
  return B(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function I3({ still: e }) {
  return /* @__PURE__ */ b(
    Q.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: ee.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function gd({ d: e, extra: t }) {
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
function O3({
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
  const c = me(), { status: d, run: f, pending: h } = V3({ action: r, resetAfter: s }), m = c ? F3 : R3, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(I3, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(gd, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(gd, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((y) => y.key === d) ?? p[0];
  return /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u(
      xe,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (Pn("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ b(
          Q.span,
          {
            initial: !1,
            animate: y.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
const $3 = 9, ds = /* @__PURE__ */ new Set();
function Xp(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Qp(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Xp(e) };
}
function z3({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [s, o] = z(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return B(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ u("span", { ref: r, className: n, style: s ? Qp(e, t) : void 0, children: i });
}
function B3(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || ds.has(t.name) || (ds.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Xp(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => ds.delete(t.name)));
}
function j3({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s
}) {
  const [o, a] = z(!1), [l, c] = z(null), [d, f] = z(""), h = V(null), m = V(null), p = De(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), g = De(() => [...new Set(p.map((S) => S.kind))], [p]), y = p.length >= $3 && g.length > 1, v = d.trim().toLowerCase(), M = p.filter((S) => (!y || !l || S.kind === l) && (!v || S.name.toLowerCase().includes(v))), w = n.find((S) => S.name === i), N = n.length > 0 && !w;
  B(() => B3(p), [p]), B(() => {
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
    const E = [...m.current?.querySelectorAll('[role="option"]') ?? []], k = E.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const F = S.key === "ArrowDown" ? Math.min(k + 1, E.length - 1) : Math.max(k - 1, 0);
      E[F]?.focus();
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
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Qp(N ? "Standard" : i, w), children: T(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: N ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(K, { name: o ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    o ? /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      y ? /* @__PURE__ */ u(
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
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((S) => /* @__PURE__ */ u(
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
        M.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        M.map((S, E) => {
          const k = S.name === i, F = S.kind === "installed" && M[E - 1]?.kind !== "installed" && E > 0;
          return /* @__PURE__ */ b("div", { role: "presentation", className: "flex flex-col", children: [
            F ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ b(
              "div",
              {
                role: "option",
                "aria-selected": k,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(S),
                onKeyDown: (W) => {
                  (W.key === "Enter" || W.key === " ") && (W.preventDefault(), P(S));
                },
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  k ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(z3, { name: S.name, font: S, className: $("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: T(S.name) }),
                    /* @__PURE__ */ u("span", { className: $("text-xs leading-4", k ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: k ? /* @__PURE__ */ u(K, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const Zp = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", Sl = 12;
function W3(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Zp.includes(i)) ? null : sr(n).every((i) => U3(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const _3 = (e) => e.map((t) => t.join("")).join("/");
function sr(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function U3(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Jp(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = sr(e);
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
function H3(e, t) {
  return sr(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function G3(e, t) {
  const n = Jp(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function Tl(e, t) {
  const n = new Set(e.flat()), i = [...Zp].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function q3(e, t) {
  const n = sr(e).find((s) => s.name === t);
  if (!n) return e;
  const i = Tl(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function K3(e, t) {
  const n = e[0].length;
  if (t < 1 || t > Sl) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = Tl(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Y3(e, t) {
  const n = e.length;
  if (t < 1 || t > Sl) return null;
  if (t <= n) return e.slice(0, t);
  const i = Tl(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const X3 = 256, Q3 = 220, Et = 4;
function Z3({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: s,
  onValue: o
}) {
  const a = De(() => W3(t), [t]), [l, c] = z(null), d = V(null), f = V(null);
  if (B(() => c(null), [t]), !a)
    return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: re(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], y = Math.min(X3 / p, Q3 / g), v = Math.round(p * y), M = Math.round(g * y), w = (v - Et) / h, N = (M - Et) / m, T = sr(a), P = l ? Jp(a, l) : null, C = P ? H3(a, P) : [], S = C.length > 1, E = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, k = (I) => C.some((Z) => Z.name === I), F = (I) => {
    const Z = s?.[I];
    return Z ? `${Math.round(Z[0])} × ${Math.round(Z[1])}` : null;
  }, W = C.length === 1 ? F(C[0].name) : null, G = (I) => {
    if (!I) return;
    c(null);
    const Z = _3(I);
    Z !== t && o(Z);
  }, ce = (I) => {
    const Z = f.current.getBoundingClientRect(), se = Math.min(h - 1, Math.max(0, Math.floor((I.clientX - Z.left - Et / 2) / w))), pe = Math.min(m - 1, Math.max(0, Math.floor((I.clientY - Z.top - Et / 2) / N)));
    return { col: se, row: pe };
  }, j = (I) => {
    if (I.button !== 0) return;
    const Z = ce(I), se = I.shiftKey && l ? { col: l.c0, row: l.r0 } : Z;
    d.current = se, c({ c0: se.col, r0: se.row, c1: Z.col, r1: Z.row }), I.currentTarget.setPointerCapture?.(I.pointerId);
  }, ne = (I) => {
    if (!d.current || !I.buttons) return;
    const Z = ce(I);
    c({ c0: d.current.col, r0: d.current.row, c1: Z.col, r1: Z.row });
  }, Y = () => {
    d.current = null;
  }, _ = (I, Z, se) => /* @__PURE__ */ b("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${I}`,
        disabled: Z <= 1,
        onClick: () => G(se(Z - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ b("span", { className: "tabular-nums", children: [
      Z,
      " ",
      I
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${I}`,
        disabled: Z >= Sl,
        onClick: () => G(se(Z + 1)),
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
          onPointerMove: ne,
          onPointerUp: Y,
          onPointerCancel: Y,
          onKeyDown: (I) => {
            I.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: v + 3, height: M + 3 },
          children: T.map((I) => {
            const Z = I.cols * w - Et, se = I.rows * N - Et, pe = F(I.name), lt = pe && Z >= pe.length * 6 + 8 && se >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": k(I.name),
                "aria-label": pe ? `Compartment ${pe} mm` : `Compartment ${I.cols} by ${I.rows} ${I.cols * I.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (tt) => {
                  if (tt.key !== "Enter" && tt.key !== " ") return;
                  tt.preventDefault();
                  const Pe = { c0: I.col, r0: I.row, c1: I.col + I.cols - 1, r1: I.row + I.rows - 1 };
                  c(tt.shiftKey && l ? { c0: Math.min(l.c0, Pe.c0), r0: Math.min(l.r0, Pe.r0), c1: Math.max(l.c1, Pe.c1), r1: Math.max(l.r1, Pe.r1) } : Pe);
                },
                className: $(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  k(I.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Et / 2 + I.col * w + Et / 2,
                  top: Et / 2 + I.row * N + Et / 2,
                  width: Z,
                  height: se
                },
                children: lt ? pe : null
              },
              I.name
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
          onClick: () => P && G(G3(a, P)),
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
          onClick: () => E && G(q3(a, E.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            E ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ b("div", { className: "flex gap-1.5", children: [
      _("across", h, (I) => K3(a, I)),
      _("deep", m, (I) => Y3(a, I))
    ] }),
    W ? /* @__PURE__ */ b("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      W,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const em = fe.out, tm = 2.5, Nr = 20, J3 = 10;
function e4({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = z(0), [s, o] = z("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), m = V(e);
  m.current = e;
  const p = Ne((w) => {
    a.current = w, o(w);
  }, []), g = Ne(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), y = Ne(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = w ?? null, l.current = !0, p("holding"), Pn("press"), f.current)) return;
      d.current = performance.now();
      const N = (T) => {
        const P = Math.max(0, Math.min(64, T - d.current));
        if (d.current = T, c.current += l.current ? P : -P * tm, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Nr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const C = Math.min(Nr, Math.floor(c.current / t * Nr));
        r((S) => S === C ? S : C), f.current = requestAnimationFrame(N);
      };
      f.current = requestAnimationFrame(N);
    },
    [n, t, p]
  ), v = Ne(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return B(() => {
    const w = () => v(), N = () => {
      document.hidden && v();
    };
    return window.addEventListener("blur", w), document.addEventListener("visibilitychange", N), () => {
      window.removeEventListener("blur", w), document.removeEventListener("visibilitychange", N), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [v]), { bind: {
    onPointerDown: (w) => {
      w.pointerType === "mouse" && w.button !== 0 || (w.currentTarget.setPointerCapture?.(w.pointerId), y({ x: w.clientX, y: w.clientY }));
    },
    onPointerMove: (w) => {
      const N = h.current;
      a.current !== "holding" || !N || Math.hypot(w.clientX - N.x, w.clientY - N.y) > J3 && v();
    },
    onPointerUp: v,
    onPointerCancel: v,
    onPointerLeave: v,
    onKeyDown: (w) => {
      if (w.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (w.preventDefault(), g());
        return;
      }
      w.repeat || (w.key === " " || w.key === "Enter") && (w.preventDefault(), y());
    },
    onKeyUp: (w) => {
      (w.key === " " || w.key === "Enter") && v();
    },
    onBlur: v,
    onClick: (w) => w.preventDefault(),
    onContextMenu: (w) => w.preventDefault()
  }, phase: s, progress: i / Nr, reset: g };
}
function t4({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = e4({ onConfirm: i, holdMs: n, disabled: s }), d = me(), f = at(), h = l === "committed", m = Math.round(n / 100) / 10, p = eo(0), g = Or(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return B(() => {
    if (!h) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [h, c]), B(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const M = ri(p, 1, { duration: ee.tick, ease: "linear" });
      return () => M.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const M = ri(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => M.stop();
    }
    const v = ri(p, 0, { duration: n * y / tm / 1e3, ease: em });
    return () => v.stop();
  }, [l, n, d, p]), /* @__PURE__ */ b(
    xe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(xd, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          Q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(xd, { committed: h, label: e, confirmLabel: t })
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
function xd({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: ee.settle, ease: em };
  return /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      Q.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ b(
      Q.span,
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
const n4 = fe.out;
function i4({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = V(null), a = V(null);
  return B(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ b(
    Q.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: ee.settle, ease: n4 },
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
          /* @__PURE__ */ u(xe, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(t4, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(xe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function F6({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [s, o] = z(null);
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
  return /* @__PURE__ */ b(q, { children: [
    s ? /* @__PURE__ */ u(
      i4,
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
      Ao,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ b(q, { children: [
          /* @__PURE__ */ u("span", { className: $("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(K, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function r4({ variants: e, onSave: t, onDone: n }) {
  const i = V(null), [r, s] = z(""), [o, a] = z(!1), [l, c] = z(null), d = r.trim(), f = e.some((m) => m.name === d);
  B(() => {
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
function o4(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -im(e));
  return { lo: co(Math.floor(n / r) * r, r), hi: co(Math.ceil(i / r) * r, r), step: r };
}
function s4(e, t) {
  const n = o4(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Al(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const la = 25.4;
function Br(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? Al(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : la);
}
function pi(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < la, s = i === "int" ? 1 : (t === "mm" ? 1 : la / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? al(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Br(l, t) === Br(a(c), t),
    read: (l) => {
      const c = o(Br(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function a4(e, t) {
  const n = pi(e);
  if (n) return n.read(t);
  const i = Al(t);
  return Number.isFinite(i) || mi(e) || Cl(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Br(t, "mm").toFixed(6);
}
function nm(e, t) {
  const n = e && pi(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function im(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function co(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const l4 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function qi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : l4.has(e.kind);
}
const ca = 200;
function c4(e, t) {
  const n = {};
  for (const i of e) {
    if (!qi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function V6(e, t, n, i) {
  const r = e.filter(qi), s = n.filter((o) => r.every((a) => (t[a.name] ?? a.default) === (o.values[a.name] ?? a.default)));
  return s.find((o) => o.name === i) ?? s[0] ?? null;
}
const yd = "More";
function u4(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(yd, [...t.get(yd) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const d4 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, mi = (e) => e.kind === "int" && !d4.test(e.name);
function f4(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? mi(i) : i.kind !== "float"), n = e.filter(qi);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function h4(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !mi(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function rm(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function p4(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const m4 = /* @__PURE__ */ new Set(["str", "bool", "int", "float"]);
function fs(e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of e) {
    if (Array.isArray(s) || !m4.has(s.kind)) continue;
    const [, o, a] = /^(\D*[^\d_])_?(\d+)$/.exec(om(s)) ?? [];
    if (!o) continue;
    const l = [o, s.kind, mi(s), Cl(s)].join(), c = t.get(l) ?? { label: re(o), items: [] };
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
const g4 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, x4 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, y4 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Cl(e) {
  const t = pi(e);
  return t ? t.unit : y4.test(e.name) || e.name.endsWith("_mm") ? "mm" : g4.test(e.name) ? "°" : x4.test(e.name) ? "" : "mm";
}
const om = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, sm = (e) => re(om(e)), b4 = fe.out, bd = 4, w4 = 60;
function v4(e, t) {
  return `${_h(e, t)} ${t ?? "mm"}`;
}
function k4(e, t, n) {
  return String(t ? Math.round(e) : co(e, n));
}
function M4(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function N4({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function S4({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const s = me(), o = at();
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
          /* @__PURE__ */ u("span", { className: $("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(K, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(ze, { initial: !1, children: t ? /* @__PURE__ */ u(
      Q.div,
      {
        id: o,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches("input[aria-describedby]") && document.getElementById(o)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: s ? 0 : ee.settle, ease: b4 },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function gi({ param: e, onReset: t }) {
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
function am({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const o = i ? pi(i) : null, a = () => o ? o.text(e) : k4(e, t, n), [l, c] = z(a), d = V(!1);
  if (!d.current) {
    const w = a();
    w !== l && c(w);
  }
  const f = (w) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, w)), h = () => {
    if (d.current = !1, o?.same(l, e)) return c(a());
    const w = i ? a4(i, l) : Al(l), N = f(t ? Math.round(w) : w);
    if (!Number.isFinite(w) || N === e) {
      c(a());
      return;
    }
    s(N);
  }, m = (w, N, T) => {
    const P = f(Math.max(Math.min(r, e), t ? Math.round(w + N * T) : o ? o.snap(w + N * T) : co(w + N * T, T)));
    return P !== e && s(P), P;
  }, p = V(null), g = V(0), y = (w) => {
    w.button === 0 && (p.current = { x: w.clientX, from: e, step: n, scrubbing: !1 });
  }, v = (w) => {
    const N = p.current;
    if (!N) return;
    const T = w.clientX - N.x;
    if (!N.scrubbing) {
      if (Math.abs(T) < bd) return;
      N.scrubbing = !0, w.currentTarget.setPointerCapture?.(w.pointerId);
    }
    const P = e, C = Math.round(T / bd);
    if (o && C === 0) {
      P !== N.from && s(N.from);
      return;
    }
    if (m(N.from, C, N.step) === P) return;
    const E = Date.now();
    E - g.current >= w4 && (g.current = E, Pn("tick"));
  }, M = (w) => {
    const N = p.current;
    p.current = null, N?.scrubbing && w.currentTarget.hasPointerCapture?.(w.pointerId) && w.currentTarget.releasePointerCapture(w.pointerId);
  };
  return {
    value: l,
    onChange: (w) => {
      d.current = !0, c(w.target.value);
    },
    onBlur: h,
    onPointerDown: y,
    onPointerMove: v,
    onPointerUp: M,
    onPointerCancel: M,
    onKeyDown: (w) => {
      if (w.key === "Enter" && h(), w.key === "Escape") {
        const N = p.current;
        p.current = null, d.current = !1, N?.scrubbing ? s(N.from) : c(a());
      }
      (w.key === "ArrowUp" || w.key === "ArrowDown") && (w.preventDefault(), m(e, (w.key === "ArrowUp" ? 1 : -1) * (w.shiftKey ? 10 : 1), n));
    }
  };
}
function lm({ param: e, onValue: t }) {
  return /* @__PURE__ */ b(
    "button",
    {
      type: "button",
      title: `Back to ${nm(e, e.default) ?? e.default}`,
      "aria-label": `Reset ${e.name} to default`,
      onClick: () => t(e.default),
      className: "text-caption shrink-0 rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: [
        "was ",
        pi(e)?.text(e.default) ?? e.default
      ]
    }
  );
}
const ua = "mono-value shrink-0 font-normal text-muted", cm = (e) => $("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft"), um = (e, t) => ({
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
function dm({ id: e, param: t, value: n, dirty: i, unit: r = Cl(t), invalid: s, holeCount: o, number: a, className: l, onValue: c }) {
  const d = t.kind === "int", f = d ? 1 : pi(t)?.step ?? Math.min(s4(t, d).step, 10 ** -im(n)), h = am({ value: n, int: d, step: f, param: t, floor: t.default > 0 ? 0 : void 0, onValue: c }), m = o ? `${e}-holes` : void 0;
  return /* @__PURE__ */ b("span", { className: $("flex items-center gap-1 rounded-[4px] border px-[7px] focus-within:border-accent", s ? "border-fail" : a && i ? "border-accent/60" : "border-line", l), children: [
    m ? /* @__PURE__ */ b("span", { className: "sr-only", id: m, children: [
      "Sizes ",
      o === 1 ? "one through hole" : `${o} through holes`,
      "."
    ] }) : null,
    a ? /* @__PURE__ */ u("label", { htmlFor: e, className: ua, children: a }) : null,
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
function T4(e) {
  const { id: t, param: n, dirty: i, invalid: r, onSizeHighlight: s, onValue: o } = e;
  return /* @__PURE__ */ b("div", { className: "flex h-[30px] items-center gap-2 px-3.5", ...um(n.name, s), children: [
    /* @__PURE__ */ u("label", { htmlFor: t, title: n.description, className: $(cm(i), r && "text-fail!"), children: sm(n) }),
    i ? /* @__PURE__ */ u(lm, { param: n, onValue: o }) : null,
    /* @__PURE__ */ u(dm, { ...e, className: "h-6 w-[76px] shrink-0" })
  ] });
}
function uo({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const s = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), o = t.max ?? 1 / 0, a = am({ value: n, int: !0, step: 1, param: t, floor: s, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${re(rm(t.name)).toLowerCase()}`,
      title: c < 0 ? "One less" : "One more",
      disabled: c < 0 ? n <= s : n >= o,
      onClick: () => r(n + c),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ u(K, { name: c < 0 ? "minus" : "plus" })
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
function A4({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ b("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: cm(i), children: re(rm(t.name)) }),
    i ? /* @__PURE__ */ u(lm, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(uo, { id: e, param: t, value: n, onValue: r })
  ] });
}
function C4({ label: e, open: t, onOpen: n }) {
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
        /* @__PURE__ */ u(K, { name: t ? "chevron-up" : "chevron-down", className: "text-ink-soft" })
      ]
    }
  );
}
function P4({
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
    i ? /* @__PURE__ */ u(gi, { param: t, onReset: () => r(t.default) }) : null,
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
function E4({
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
        i ? /* @__PURE__ */ u(gi, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > ca * 0.8 ? /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        ca
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      fm,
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
function fm({ id: e, value: t, label: n, className: i, onValue: r }) {
  const s = V(t);
  return /* @__PURE__ */ u(
    "input",
    {
      id: e,
      type: "text",
      value: t,
      "aria-label": n,
      maxLength: ca,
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
function D4({ run: e, prefix: t, values: n, dirty: i, holes: r, onSizeHighlight: s, onValue: o, onReset: a }) {
  const { label: l, items: c } = e, d = c.filter(({ param: p }) => p.name in i).map(({ param: p }) => p), [{ param: f }] = c, h = f.kind === "bool", m = f.kind === "str" && c.some(({ param: p }) => String(p.default).length > 8);
  return /* @__PURE__ */ b("div", { role: "group", "aria-label": l, className: $("flex px-3.5 py-1", h ? "flex-wrap items-center justify-between gap-x-3 gap-y-1.5" : "flex-col gap-1.5"), children: [
    /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", d.length ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: l }),
      d.length ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: `Back to default: ${d.map((p) => sm(p).toLowerCase()).join(", ")}`,
          "aria-label": `Reset ${l.toLowerCase()} to default`,
          onClick: () => a(d),
          className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ) : null
    ] }),
    /* @__PURE__ */ u("div", { className: h ? "flex flex-wrap gap-1" : $("grid gap-1.5", m ? "grid-cols-1" : "grid-cols-2"), children: c.map(({ number: p, param: g }) => {
      const y = t + g.name, v = n[g.name] ?? g.default, M = g.name in i;
      if (h)
        return /* @__PURE__ */ u(
          "button",
          {
            id: y,
            type: "button",
            role: "switch",
            "aria-checked": v,
            "aria-label": re(g.name),
            title: `${re(g.name)}: ${v ? "on" : "off"}${g.description ? `
${g.description}` : ""}`,
            onClick: () => o(g.name, !v),
            className: $(
              "mono-value h-6 min-w-[26px] rounded-[4px] border px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              v ? "border-ink bg-ink text-ground" : "border-line font-normal text-muted hover:text-ink"
            ),
            children: p
          },
          y
        );
      if (g.kind === "str")
        return /* @__PURE__ */ b("span", { title: g.description, className: $("flex h-7 min-w-0 items-center gap-1.5 rounded-[4px] border px-[7px] focus-within:border-accent", M ? "border-accent/60" : "border-line"), children: [
          /* @__PURE__ */ u("label", { htmlFor: y, className: ua, children: p }),
          /* @__PURE__ */ u(fm, { id: y, label: re(g.name), value: String(v), onValue: (N) => o(g.name, N), className: "min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" })
        ] }, y);
      if (mi(g))
        return /* @__PURE__ */ b("span", { title: g.description, className: "flex min-w-0 items-center justify-between gap-1", children: [
          /* @__PURE__ */ u("label", { htmlFor: y, className: ua, children: p }),
          /* @__PURE__ */ u(uo, { narrow: !0, id: y, param: g, value: v, onValue: (N) => o(g.name, N) })
        ] }, y);
      const w = r?.filter((N) => N.param === g.name).length;
      return /* @__PURE__ */ u("span", { title: g.description, className: "flex min-w-0", ...um(g.name, w ? s : void 0), children: /* @__PURE__ */ u(dm, { id: y, param: g, number: p, value: v, dirty: M, holeCount: w, onValue: (N) => o(g.name, N), className: "h-7 min-w-0 flex-1" }) }, y);
    }) })
  ] });
}
function L4({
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
      i ? /* @__PURE__ */ u(gi, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(j3, { id: e, options: a, fonts: s ?? [], value: n, sample: o, onValue: r }) : c ? /* @__PURE__ */ u(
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
const wd = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function R4({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = n.toLowerCase(), o = wd.some((a) => a.hex === s);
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
        i ? /* @__PURE__ */ u(gi, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: s })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      wd.map((a) => /* @__PURE__ */ u(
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
function F4({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: s
}) {
  const [o, a] = z(!1), [l, c] = z(null), d = r?.kept ?? [], f = V(s);
  f.current = s;
  const h = V(!0);
  B(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const m = async (g) => {
    const y = g.target.files?.[0];
    if (g.target.value = "", !(!y || !r)) {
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
        i ? /* @__PURE__ */ u(gi, { param: t, onReset: () => s(t.default) }) : null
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
            /* @__PURE__ */ u(K, { name: "plus" }),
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
const V4 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function I6({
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
  note: y,
  artwork: v,
  variants: M = [],
  onSaveVariant: w,
  fonts: N
}) {
  const T = V(h);
  T.current = h;
  const P = De(() => i.filter(qi), [i]), C = De(() => i.filter((O) => !qi(O)), [i]), { choices: S, rest: E } = De(() => f4(P), [P]), k = De(() => {
    const O = (J) => J.kind === "layout" || J.kind === "artwork" || J.kind === "str";
    return fs(p4([...S.filter(O), ...S.filter((J) => !O(J))]));
  }, [S]), { lead: F, folds: W } = De(() => u4(E), [E]), [G, ce] = z({}), j = (O) => G[O] ?? S.length === 0, ne = P.find((O) => O.kind === "str" && O.name === "text") ?? P.find((O) => O.kind === "str"), Y = ne ? String(d[ne.name] ?? ne.default) : "", _ = De(() => c4(i, d), [i, d]), I = Object.keys(_).length, Z = !S.some((O) => O.name in _) && E.every((O) => !(O.name in _) || O.kind === "int" || O.kind === "float"), [se, pe] = z(!1), lt = se ? null : y, tt = V(null), Pe = Ne((O) => {
    if (O)
      return () => {
        O.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && tt.current?.textContent && tt.current.focus();
        });
      };
  }, []);
  se && I === 0 && pe(!1);
  const qe = at(), It = V(void 0);
  Qe(() => {
    if (!t || It.current === t) return;
    const O = W.find((ae) => ae.params.some((Te) => Te.name === t.param));
    if (O && !j(O.name)) {
      ce((ae) => ({ ...ae, [O.name]: !0 }));
      return;
    }
    It.current = t;
    const J = document.getElementById(qe + t.param);
    J?.focus({ preventScroll: !0 }), J?.scrollIntoView?.({ block: "nearest" });
  }, [t, W, G, qe]);
  const Ee = (O, J) => {
    f({ ...d, [O]: J });
  }, Qt = p?.size_mm ? [p.size_mm[0], p.size_mm[1]] : null, Zt = (O, J) => {
    const ae = String(d[O.name] ?? O.default);
    return /* @__PURE__ */ u(
      Z3,
      {
        param: O,
        value: ae,
        dirty: J,
        footprint: Qt,
        sizes: p?.compartments?.find((Te) => Te.layout === ae)?.cells ?? null,
        reset: J ? /* @__PURE__ */ u(gi, { param: O, onReset: () => Ee(O.name, O.default) }) : null,
        onValue: (Te) => Ee(O.name, Te)
      },
      O.name
    );
  }, Ot = (O) => d[O.name] ?? O.default, ct = (O) => {
    const J = { id: `${qe}${O.name}`, param: O, dirty: O.name in _ }, ae = d[O.name] ?? O.default;
    if (O.kind === "bool") return /* @__PURE__ */ u(P4, { ...J, value: ae, onValue: (ye) => Ee(O.name, ye) }, O.name);
    if (mi(O)) return /* @__PURE__ */ u(A4, { ...J, value: Ot(O), onValue: (ye) => Ee(O.name, ye) }, O.name);
    if (O.kind === "int" || O.kind === "float") {
      const ye = e?.filter((ut) => ut.param === O.name).length;
      return /* @__PURE__ */ u(
        T4,
        {
          ...J,
          holeCount: ye,
          onSizeHighlight: ye ? n : void 0,
          value: ae,
          onValue: (ut) => Ee(O.name, ut)
        },
        O.name
      );
    }
    if (O.kind === "choice")
      return /* @__PURE__ */ u(L4, { ...J, value: String(ae), onValue: (ye) => Ee(O.name, ye), fonts: N, sample: Y }, O.name);
    if (O.kind === "artwork")
      return /* @__PURE__ */ u(F4, { ...J, value: String(ae), source: v, onValue: (ye) => Ee(O.name, ye) }, O.name);
    if (O.kind === "layout") return Zt(O, J.dirty);
    const Te = O.kind === "str" ? E4 : R4;
    return /* @__PURE__ */ u(Te, { ...J, value: String(ae), onValue: (ye) => Ee(O.name, ye) }, O.name);
  }, $t = (O) => {
    if ("items" in O)
      return /* @__PURE__ */ u(
        D4,
        {
          run: O,
          prefix: qe,
          values: d,
          dirty: _,
          holes: e,
          onSizeHighlight: n,
          onValue: Ee,
          onReset: (J) => f({ ...d, ...Object.fromEntries(J.map((ae) => [ae.name, ae.default])) })
        },
        O.items[0].param.name
      );
    if (Array.isArray(O)) {
      const [J, ae] = O, Te = J.name in _ || ae.name in _, ye = re(J.name.slice(0, -2));
      return /* @__PURE__ */ b("div", { role: "group", "aria-label": ye, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [J.description, ae.description].filter(Boolean).join(`
`), className: $("text-label min-w-0 truncate", Te ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: ye }),
        Te ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${J.default} × ${ae.default}`,
            "aria-label": `Reset ${ye.toLowerCase()} to default`,
            onClick: () => f({ ...d, [J.name]: J.default, [ae.name]: ae.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(uo, { narrow: !0, id: qe + J.name, param: J, value: Ot(J), onValue: (ut) => Ee(J.name, ut) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(uo, { narrow: !0, id: qe + ae.name, param: ae, value: Ot(ae), onValue: (ut) => Ee(ae.name, ut) })
      ] }, J.name);
    }
    return ct(O);
  };
  return P.length === 0 && !a && !c ? null : /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    /* @__PURE__ */ b(
      "div",
      {
        hidden: r,
        className: r ? void 0 : "flex flex-col",
        onPointerDown: (O) => {
          const J = O.target;
          if (!h || O.button || !(J instanceof HTMLInputElement) || J.type !== "range" && !["numeric", "decimal"].includes(J.inputMode)) return;
          h(!0);
          const ae = ["pointerup", "pointercancel", "blur"], Te = () => {
            for (const ye of ae) window.removeEventListener(ye, Te);
            T.current?.(!1);
          };
          for (const ye of ae) window.addEventListener(ye, Te);
        },
        children: [
          g ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
            /* @__PURE__ */ b("p", { className: "text-label flex items-center gap-2 text-fail", children: [
              /* @__PURE__ */ u(K, { name: "warning" }),
              "Build failed at these values"
            ] }),
            /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: g }),
            /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
          ] }) : null,
          l,
          k.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: k.map($t) }) : null,
          /* @__PURE__ */ b("div", { className: "flex flex-col not-first:border-t not-first:border-line-soft has-[>[data-rest]:empty]:hidden", children: [
            a ? /* @__PURE__ */ u(C4, { label: E.length > 0 ? h4(E) : "More", open: o, onOpen: a }) : null,
            /* @__PURE__ */ b("div", { "data-rest": !0, hidden: !o, className: o ? "flex flex-col empty:hidden" : void 0, children: [
              C.length > 0 ? /* @__PURE__ */ b(q, { children: [
                /* @__PURE__ */ u(N4, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: C.map((O) => /* @__PURE__ */ b("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: O.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(K, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: re(O.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: nm(O, d[O.name] ?? O.default) ?? String(d[O.name] ?? O.default) })
                ] }, O.name)) })
              ] }) : null,
              F.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: fs(F).map($t) }) : null,
              W.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: W.map((O) => /* @__PURE__ */ u(
                S4,
                {
                  fold: O,
                  open: j(O.name),
                  changed: O.params.some((J) => J.name in _),
                  onToggle: () => ce((J) => ({ ...J, [O.name]: !j(O.name) })),
                  children: fs(O.params).map($t)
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
        ref: tt,
        tabIndex: -1,
        role: "status",
        className: lt ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: lt
      }
    ),
    I > 0 && se && w ? /* @__PURE__ */ u("div", { ref: Pe, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      r4,
      {
        variants: M,
        onSave: w,
        onDone: () => pe(!1)
      }
    ) }) : I > 0 && !(r && s) ? /* @__PURE__ */ b("div", { ref: Pe, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ b("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate text-ink-soft", children: s ? "Saved variant" : `${I} unsaved ${Z ? "size" : "change"}${I === 1 ? "" : "s"}` }),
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
          O3,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => m(_)
          }
        ) }),
        w && !s ? /* @__PURE__ */ u(
          xe,
          {
            title: "Keep these values under a name, and switch between them at the top of Part settings.",
            onClick: () => pe(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null
  ] });
}
function O6({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ u("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ b("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(vd, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ u(vd, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ u("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ b("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${V4[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ u(xe, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ b("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        M4(e.meshes)
      ] })
    ) : null
  ] });
}
function vd({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ b("span", { className: $("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: v4(t, n) })
  ] });
}
const hm = pa(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = V(null);
  return $d(l, () => c.current), Rp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Ud(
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
}), pm = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], mm = "nurb.exportFormat";
function I4() {
  try {
    const e = localStorage.getItem(mm);
    if (pm.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function $6({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = z(I4), [c, d] = z(!1), [f, h] = z(null), [m, p] = z(null), g = V(null), y = V(null), v = V(null), M = V(null), w = V(0);
  $d(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => v.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const N = V({ partId: t, revision: r, runId: s });
  B(() => {
    const S = N.current;
    S.partId === t && Object.is(S.revision, r) && Object.is(S.runId, s) || (N.current = { partId: t, revision: r, runId: s }, w.current += 1, h(null), p(null));
  }, [t, r, s]), B(() => {
    if (!c) return;
    const S = (k) => {
      const F = k.target;
      g.current?.contains(F) || M.current?.contains(F) || d(!1);
    }, E = (k) => {
      if (k.key === "Escape") {
        d(!1), y.current?.focus();
        return;
      }
      if (k.key !== "ArrowDown" && k.key !== "ArrowUp") return;
      const F = Array.from(v.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (F.length === 0) return;
      k.preventDefault();
      const W = k.key === "ArrowDown" ? 1 : -1, G = F.indexOf(document.activeElement), ce = G === -1 ? W === 1 ? 0 : F.length - 1 : (G + W + F.length) % F.length;
      F[ce].focus();
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", E), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", E);
    };
  }, [c]);
  const T = async (S, E) => {
    const k = ++w.current;
    h(S), p(null);
    try {
      await E(), k === w.current && d(!1);
    } catch (F) {
      if (k !== w.current) return;
      p(F instanceof Error ? F.message : "The download did not finish."), d(!0);
    } finally {
      k === w.current && h(null);
    }
  }, P = (S) => T(S, () => n(S)), C = (S) => {
    l(S);
    try {
      localStorage.setItem(mm, S);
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
            o ? null : /* @__PURE__ */ u(K, { name: "download" }),
            f ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: y,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((S) => !S),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ u(K, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ b(
      hm,
      {
        ref: M,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: zi(r) }) : null
          ] }),
          m ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ b(
            "div",
            {
              ref: v,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                pm.map((S) => {
                  const E = f === S.format, k = !o && a === S.format;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": k || void 0,
                      onClick: () => C(S.format),
                      className: $(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        k && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ b("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: S.format.toUpperCase() }),
                          k ? /* @__PURE__ */ u(K, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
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
function z6({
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
  const c = V(null);
  return B(() => {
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
    hm,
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
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(K, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(K, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function gm({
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
const kd = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Un = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Sr = "text-caption text-muted";
function B6({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = z("catalog"), [c, d] = z(""), [f, h] = z(null), [m, p] = z(""), [g, y] = z("256"), [v, M] = z("256"), [w, N] = z("256"), [T, P] = z(""), [C, S] = z(""), [E, k] = z(null);
  B(() => {
    const j = (ne) => {
      ne.key === "Escape" && o();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [o]);
  const F = De(() => {
    const j = c.trim().toLowerCase(), ne = j ? e.filter(
      (I) => I.label.toLowerCase().includes(j) || I.brand.toLowerCase().includes(j) || kd(I.bed).toLowerCase().includes(j)
    ) : e, Y = [], _ = /* @__PURE__ */ new Map();
    for (const I of ne)
      _.has(I.brand) || (_.set(I.brand, []), Y.push(I.brand)), _.get(I.brand).push(I);
    return Y.map((I) => ({ brand: I, rows: _.get(I) }));
  }, [e, c]), W = (j) => {
    j && !m.trim() && p(j.trim()), k(null), l("custom");
  }, G = () => {
    if (!s) return;
    const j = m.trim();
    if (!j) {
      k("Give this printer a name.");
      return;
    }
    const ne = [Number(g), Number(v), Number(w)];
    if (ne.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      k("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    k(null), s({
      label: j,
      bed: [ne[0], ne[1], ne[2]],
      ...T.trim() ? { slicer: T.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, ce = E || i;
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
              gm,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(So, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ u(
                  Xs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (j) => {
                      k(null), l(j);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ b("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(K, { name: "search" }) }),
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
            a === "catalog" ? /* @__PURE__ */ b(q, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: F.length === 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ b(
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
              ] }) : F.map((j) => /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: j.brand }),
                j.rows.map((ne) => {
                  const Y = f === ne.name;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Y,
                      onClick: () => h(ne.name),
                      className: $(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Y ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Y ? /* @__PURE__ */ u(K, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ne.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: kd(ne.bed) })
                      ]
                    },
                    ne.name
                  );
                })
              ] }, j.brand)) }),
              ce ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ce }) : null,
              /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ b("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => W(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(xe, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ u(
                  xe,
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
                  j.preventDefault(), G();
                },
                children: [
                  /* @__PURE__ */ b("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Sr, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Un,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (j) => p(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Sr, children: "Build volume (mm)" }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Un} font-mono tabular-nums`,
                              value: g,
                              onChange: (j) => y(j.target.value)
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
                              className: `${Un} font-mono tabular-nums`,
                              value: v,
                              onChange: (j) => M(j.target.value)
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
                              className: `${Un} font-mono tabular-nums`,
                              value: w,
                              onChange: (j) => N(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Sr, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "slicer-app",
                          className: Un,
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
                      /* @__PURE__ */ u("span", { className: Sr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Un,
                          placeholder: "e.g. Voron 2.4 300",
                          value: T,
                          onChange: (j) => P(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ce ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ce }) : null,
                  /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(xe, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ u(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const O4 = "" + new URL("nurb-lockup.svg", import.meta.url).href, $4 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, z4 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, B4 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, j4 = "" + new URL("favicon.svg", import.meta.url).href, W4 = "" + new URL("auth-plane.svg", import.meta.url).href, _4 = "" + new URL("ghost-bracket.svg", import.meta.url).href, U4 = "" + new URL("404-squiggle.svg", import.meta.url).href, Pl = { lockup: O4, mark: $4, markOutline: z4, markSmall: B4, favicon: j4, authPlane: W4, ghostBracket: _4, squiggle: U4 }, El = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Mi = 240, Tr = 148;
function rn(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function xm({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((k) => k / s), c = [
    rn(0, 0, 0),
    rn(o, 0, 0),
    rn(o, a, 0),
    rn(0, a, 0),
    rn(0, 0, l),
    rn(o, 0, l),
    rn(o, a, l),
    rn(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), g = Math.max(...f), y = Math.min((Mi - 60) / (m - h), (Tr - 40) / (g - p)), v = Mi / 2 - (h + m) / 2 * y, M = Tr / 2 - (p + g) / 2 * y, w = (k) => `${(c[k][0] * y + v).toFixed(1)},${(c[k][1] * y + M).toFixed(1)}`, N = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, T = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, P = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, C = Mi / 2, S = Math.max(...c.map((k) => k[1])) * y + M + 6, E = (m - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Mi} ${Tr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ b("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: N }),
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ b("svg", { viewBox: `0 0 ${Mi} ${Tr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ b("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: N, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const H4 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', G4 = H4.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function j6({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: G4 }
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
const q4 = fe.out, K4 = { duration: 0 }, Y4 = typeof window > "u" ? B : Qe;
function X4({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, s] = z({ status: "loading", instant: !1 }), o = V(t);
  o.current = t;
  const a = V(n);
  return a.current = n, Y4(() => {
    const l = i.current, c = (p, g) => s((y) => y.status === p && y.instant === g ? y : { status: p, instant: g });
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
function Q4({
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
  const f = me() === !0, { ref: h, status: m, instant: p } = X4({ src: e, onReady: l, onError: c }), g = m === "ready", y = f || p, v = y ? K4 : { duration: ee.arrive, ease: q4 };
  return /* @__PURE__ */ b(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: $("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          Q.img,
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
            transition: v
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(K, { name: "image" }) }) : null
      ]
    }
  );
}
const Md = 3e4;
function Z4(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = z(() => Date.now());
  return B(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Md - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Md : !1;
}
function W6({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = _h(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Wh(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Z4(c, e.buildingSince), h = Fp(), m = Kd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                Q4,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(xm, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Ao,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(J4, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(K, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ u(K, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(K, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ b("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (d ? "" : zi(e.revision)) })
        ] })
      ]
    }
  );
}
function J4({ name: e, onDone: t }) {
  const [n, i] = z(e), r = V(!1), s = (o) => {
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
function _6({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Fp(), r = Kd(), s = Wh(e.builtAt), o = e.pictures.slice(0, 4);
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
          children: o.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(K, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(xm, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Ao,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(K, { name: "folder" }) }),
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
function U6({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ b("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: El(Pl.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ u(xe, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ u(xe, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function H6({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ b("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: El(Pl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const eM = 300, ym = "nurb.odd-drawer", Nd = 40, bm = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function tM() {
  try {
    return localStorage.getItem(ym) !== bm();
  } catch {
    return !1;
  }
}
function G6({ query: e, onAsk: t }) {
  const [n, i] = z(null), [r] = z(tM), s = n !== null;
  B(() => {
    const l = setTimeout(() => i(e.trim()), eM);
    return () => clearTimeout(l);
  }, [e]), B(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(ym, bm());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > Nd ? `${o.slice(0, Nd).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ u(nM, {}) : null,
    /* @__PURE__ */ b("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ u("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ u(xe, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ b("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const sn = "#2B3748", wm = "#CBD3DE", Ar = "#8E6D3C", Sd = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Cr({ shaft: e, head: [t, n], slot: i, color: r = wm }) {
  return /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u("path", { d: e, stroke: sn, strokeWidth: "4.8" }),
    /* @__PURE__ */ u("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ u("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: sn }),
    i ? /* @__PURE__ */ u("path", { d: i, stroke: sn, strokeWidth: "0.9" }) : null
  ] });
}
function nM() {
  return /* @__PURE__ */ b("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ u("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ b("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ u("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Ar }),
      /* @__PURE__ */ u("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ u("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ u("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ u("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ u(Cr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ u(Cr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ u("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: sn, strokeWidth: "4.8" }),
    /* @__PURE__ */ u("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ u("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: wm, stroke: sn }),
    /* @__PURE__ */ u("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Ar, stroke: sn }),
    /* @__PURE__ */ u("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: sn }),
    /* @__PURE__ */ u("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Ar, stroke: sn }),
    /* @__PURE__ */ u("path", { d: Sd, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ u("path", { d: Sd, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ u("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ u("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Ar, stroke: "#6E5216" }),
    /* @__PURE__ */ u(Cr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ u("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ u(Cr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
    /* @__PURE__ */ b("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ u("polygon", { points: "16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6", fill: "#E9CA94" }),
      /* @__PURE__ */ u("polygon", { points: "180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9", fill: "#E9CA94" }),
      /* @__PURE__ */ u("polygon", { points: "12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6", fill: "#D5AC6C" }),
      /* @__PURE__ */ u("polygon", { points: "184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7", fill: "#B28B4E" })
    ] }),
    /* @__PURE__ */ b("g", { stroke: "#A32409", strokeWidth: "1.1", children: [
      /* @__PURE__ */ u("polygon", { points: "49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9", fill: "#FF7050" }),
      /* @__PURE__ */ u("polygon", { points: "43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9", fill: "#F0421F" }),
      /* @__PURE__ */ u("polygon", { points: "73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5", fill: "#C42D12" })
    ] })
  ] });
}
function q6({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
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
function iM({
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
function K6({ children: e, className: t }) {
  return /* @__PURE__ */ u(iM, { className: $("items-center justify-center", t), children: e });
}
const Td = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, vm = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function km(e, t) {
  return vm.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const Y6 = (e, t) => vm.has(e.kind) && km(e, t), rM = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function X6({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !km(s, t);
      return /* @__PURE__ */ b("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? rM(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${Td.oring}` } : { backgroundColor: Td[s.kind] ?? "#5A5E66" }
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
function Q6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function Z6({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ b(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ b(q, { children: [
          /* @__PURE__ */ u("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function J6() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function oM({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function eN({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(oM, { className: n, children: /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function tN({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
const sM = Rn(null);
function nN({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ve(sM);
  return /* @__PURE__ */ b("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      gm,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ u(So, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function aM({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function lM({ rows: e }) {
  return /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u(aM, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(K, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: re(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
const cM = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function iN({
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
  onFold: y
}) {
  const v = !!a && !l, M = g && !t, w = i ? /* @__PURE__ */ b("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, N = /* @__PURE__ */ b(q, { children: [
    r?.length ? /* @__PURE__ */ u(lM, { rows: r }) : null,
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
            hidden: e || v,
            className: e || v ? void 0 : $("panel flex min-h-0 flex-col overflow-hidden", M ? "max-w-full shrink-0" : "w-full"),
            children: [
              /* @__PURE__ */ b(
                "button",
                {
                  type: "button",
                  "aria-expanded": !g,
                  title: g ? "Show what can be changed on this part" : "Fold the settings away",
                  onClick: () => y?.(!g),
                  className: "chrome flex h-10 w-full shrink-0 items-center gap-2.5 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u("span", { className: $("text-label shrink-0 font-semibold", g ? "text-ink-soft" : "text-ink"), children: "Part settings" }),
                    g && n ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: n }) : null,
                    /* @__PURE__ */ u(K, { name: g ? "chevron-down" : "chevron-up", className: "ml-auto text-ink-soft" })
                  ]
                }
              ),
              /* @__PURE__ */ u("div", { className: M ? void 0 : "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto border-t border-line-soft", style: M ? void 0 : cM, children: o({ top: w, details: N }) })
            ]
          }
        ),
        /* @__PURE__ */ b("section", { ref: h, "aria-label": "Print", className: `panel mt-auto max-h-[70%] w-full shrink-0 flex-col overflow-hidden ${f || g && c ? "flex" : "hidden"}`, children: [
          /* @__PURE__ */ b("div", { className: "min-h-0 overflow-y-auto", children: [
            g && c ? /* @__PURE__ */ b("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(K, { name: "warning", className: "text-fail" }),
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
          f ? /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: f }) : null
        ] })
      ]
    }
  );
}
const uM = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, dM = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function rN({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: s }) {
  const o = uM[n];
  return /* @__PURE__ */ b("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          o ? /* @__PURE__ */ u("span", { className: $("shrink-0", dM[n]), children: /* @__PURE__ */ u(K, { name: o }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: $("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(K, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: s })
  ] });
}
function oN({ asked: e, kept: t, placed: n, shown: i, unprinted: r, onToggle: s }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: s,
      className: $(
        "flex w-full items-start gap-2 border-t border-line-soft px-3.5 py-[9px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ b("span", { className: "text-label font-normal text-ink-soft", children: [
            o,
            " sharp ",
            o === 1 ? "edge" : "edges"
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
          o === 1 ? "This one had" : `These ${o} had`,
          " no room for it, so",
          " ",
          o === 1 ? `it ${r ? "stays" : "prints"}` : `they ${r ? "stay" : "print"}`,
          " sharp.",
          n < o ? ` ${o - n} of them moved with the part afterwards, so the view can't mark ${o - n === 1 ? "it" : "them"}.` : null
        ] }) : null
      ] })
    }
  );
}
const Mm = fe.out, hs = 3;
function Ad(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function fM({ from: e, to: t }) {
  const [n, i] = [Ad(e), Ad(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function sN({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: s,
  onAsk: o
}) {
  const a = me();
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ b(
    Q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : ee.settle, ease: Mm },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(K, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${zi(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ b("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            zi(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ b("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, hs).map((l) => /* @__PURE__ */ b("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: re(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: fM(l) })
            ] }, l.name)),
            r.length > hs ? /* @__PURE__ */ b("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - hs,
              " more"
            ] }) : null
          ] }) : null,
          r.length && s || o ? /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && s ? /* @__PURE__ */ u(xe, { variant: "ink", onClick: s, children: "Undo" }) : null,
            o ? /* @__PURE__ */ u(xe, { title: "Writes the request in the chat for you to send", onClick: o, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function aN({
  problems: e,
  unprinted: t,
  highlight: n,
  onHighlight: i,
  onAsk: r
}) {
  const s = me(), o = n != null ? e[n]?.message : void 0;
  return /* @__PURE__ */ u(ze, { children: e.length > 0 ? /* @__PURE__ */ b(
    Q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: s ? 0 : ee.settle, ease: Mm },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(K, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: t ? "Fix before you make it" : "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((a, l) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((c) => c.message === a.message) !== l ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": a.message === o,
                disabled: !i,
                onClick: () => i?.(a.message === o ? null : l),
                className: $(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  a.message === o && "bg-fail/8"
                ),
                children: a.message.charAt(0).toUpperCase() + a.message.slice(1)
              }
            ) }, `${a.rule}:${a.message}`)
          )) }),
          r ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(xe, { title: "Writes the request in the chat for you to send", onClick: r, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function lN({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const Cd = fe.out;
function cN({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(hM, { expected: t ?? null, label: n }, "building") : null });
}
function uN({ children: e, hint: t }) {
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
function hM({ expected: e, label: t }) {
  const n = me(), [i] = z(() => performance.now()), [r, s] = z(0), [o, a] = z(!1);
  return B(() => {
    const l = setInterval(() => s((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ b(
    Q.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: ee.settle, ease: Cd, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: ee.settle, ease: Cd },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: di(r) }),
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
const pM = fe.out, mM = fe.inOut, on = 31, jr = 226, da = jr - on, gM = 700, xM = 7;
function yM(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => da / e * i >= xM) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: on - 1 + (r + 1) * n * da / e, long: (r + 1) % 5 === 0 }));
}
function bM({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = me() === !0, o = at(), a = eo(on), l = eo(0), c = V(r);
  c.current = r;
  const [d, f] = z(t), h = on + da * Math.min(1, Math.max(0, e / t)), m = V({ to: h, total: t });
  m.current = { to: h, total: t };
  const p = V(on), g = V(void 0);
  B(() => {
    if (i) return;
    const w = (N) => {
      clearTimeout(g.current), g.current = void 0, p.current = m.current.to, f(m.current.total), s ? a.jump(p.current) : ri(a, p.current, N ? { duration: ee.arrive, ease: mM } : { duration: ee.settle, ease: pM });
    };
    h >= p.current ? w(!1) : g.current ??= setTimeout(() => w(!0), gM);
  }, [h, t, i, s]), B(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), B(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = on, s) return c.current?.();
    let w;
    const N = ri(a, on, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = ri(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      N.stop(), w?.stop();
    };
  }, [i, s]);
  const y = Or(a, (w) => Math.min(w + 4, jr)), v = Or(a, (w) => Math.max(0, w - 24)), M = Or(a, (w) => w > on + 0.5 ? 1 : 0);
  return /* @__PURE__ */ u("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ b("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ b("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ u(Q.line, { x1: y, x2: jr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ u("path", { d: `M${jr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ u("clipPath", { id: o, children: /* @__PURE__ */ u(Q.rect, { x: "24", y: "0", width: v, height: "30" }) }),
    /* @__PURE__ */ b(Q.g, { style: { opacity: M }, children: [
      /* @__PURE__ */ u(Q.rect, { x: "24", y: "17", width: v, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ u("path", { clipPath: `url(#${o})`, d: yM(d).map(({ at: w, long: N }) => `M${w.toFixed(1)} 17.5v${N ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ b(Q.g, { style: { x: a }, children: [
      /* @__PURE__ */ u("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ u("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ b(Q.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ u("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ u("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const wM = 12, vM = 700;
function dN({ open: e = !0, ...t }) {
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(kM, { ...t }, "waiting") : null });
}
function kM({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = il(), [a] = z(() => performance.now()), [l, c] = z(0);
  B(() => {
    const M = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(M);
  }, [a]);
  const d = n != null && !!i && i > 1 && n >= 0 && n <= i, [f, h] = z(null), [m, p] = z(!1);
  B(() => {
    if (d)
      return h({ done: n, total: i }), p(!1);
    const M = setTimeout(() => p(!0), vM);
    return () => clearTimeout(M);
  }, [d, n, i]);
  const g = d ? { done: n, total: i } : f, y = V(!1), v = () => {
    if (!s) return o();
    y.current = !0, h(null);
  };
  return B(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ b("div", { "aria-hidden": s ? void 0 : !0, className: $("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: El(Pl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ b("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ b("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ u(bM, { ...g, label: e, over: !s || m && !d, onGone: v }),
          /* @__PURE__ */ u("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: d ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ b(Q.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: ee.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ u("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ u("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: di(l) })
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= wM ? r : null })
    ] })
  ] });
}
const Nm = fe.out, MM = 3e3;
function fN({ on: e }) {
  const t = me();
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(
    Q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : ee.settle, ease: Nm },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function hN({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = me(), a = V(e), [l, c] = z(!1), [d, f] = z(!1), h = d || r;
  B(() => {
    const g = a.current;
    if (a.current = e, f(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), MM);
    return () => clearTimeout(y);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : ee.settle, ease: Nm }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(ze, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ u(
    Q.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ b(q, { children: [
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
        t ? /* @__PURE__ */ b(q, { children: [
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
      ] }) : /* @__PURE__ */ b(q, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    m
  ) : null }) });
}
const NM = fe.out;
function pN({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = me() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ b(
    Q.div,
    {
      ...o,
      transition: { duration: s ? 0 : ee.settle, ease: NM },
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
          t || !n ? null : /* @__PURE__ */ u(xe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(xe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Pd = fe.out;
function SM(e, t = 900) {
  const [n, i] = z({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), s = V(null);
  return B(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), B(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function mN({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = SM(e, i), l = me(), c = t ? t(e) : String(e), [d, f] = z(c);
  B(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : ee.settle, ease: Pd }, m = { duration: l ? 0 : ee.tick * 2, ease: Pd };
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
          Q.span,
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
          Q.span,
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
          Q.svg,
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
const TM = fe.out, Ed = [100, 93, 97, 88, 95, 91];
function AM(e, t) {
  return t > 1 && e === t - 1 ? 62 : Ed[(e * 7 + 3) % Ed.length];
}
function CM({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = z(!1), s = V(0);
  return B(() => {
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
function gN({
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
  const { showSkeleton: c } = CM({ loading: e, delay: s, minVisible: o }), d = me(), f = V(null), h = V(null), [m, p] = z(!1), g = r ?? n * i, y = { duration: d ? 0 : ee.settle, ease: TM };
  return B(() => {
    const v = f.current;
    if (!v || typeof ResizeObserver > "u") return;
    const M = () => p(v.scrollHeight - v.clientHeight > 1);
    M();
    const w = new ResizeObserver(M);
    return w.observe(v), h.current && w.observe(h.current), () => w.disconnect();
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
          Q.div,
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
        /* @__PURE__ */ u(ze, { initial: !1, children: c ? /* @__PURE__ */ u(
          Q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (v, M) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${AM(M, n)}%` } }) }, M))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Dd = fe.out, Ld = 0.35, PM = 2200;
function xN({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = me(), l = at(), [c, d] = z(0), f = e === null;
  B(() => {
    if (!f || a) return;
    const w = performance.now();
    let N = requestAnimationFrame(function T() {
      const P = Ld * (1 - Math.exp(-(performance.now() - w) / PM));
      d((C) => Math.max(C, P)), Ld - P > 2e-3 && (N = requestAnimationFrame(T));
    });
    return () => cancelAnimationFrame(N);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), y = !f && p >= 1, v = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, M = { duration: a ? 0 : ee.settle, ease: Dd };
  return /* @__PURE__ */ b("div", { className: $("w-full", o), children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ b("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          Q.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: M,
            children: r
          }
        ),
        /* @__PURE__ */ b(
          Q.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: M,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ u(
          Q.span,
          {
            "data-lit": N < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: N < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : ee.tick, ease: Dd }
          },
          N
        )) }) : /* @__PURE__ */ u(
          Q.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: M
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: y ? s : f ? r : "" })
  ] });
}
const ps = fe.out, Rd = { duration: 0 }, Fd = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function EM({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = z(t), o = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = Ne((p) => {
    s(p), a.current?.(p);
  }, []), d = Ne(() => c("folded"), [c]), f = Ne(() => c("open"), [c]), h = Ne(() => c(o === "open" ? "folded" : "open"), [c, o]), m = Ne(() => {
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
function yN({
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
  const h = me() === !0, m = at(), p = `${m}-body`, g = `${m}-title`, { state: y, open: v, dismissed: M, toggle: w, fold: N, dismiss: T } = EM({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : ee.settle, ease: ps };
  return /* @__PURE__ */ b(q, { children: [
    /* @__PURE__ */ u(
      Q.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: M ? 0 : "auto", opacity: M ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ b(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: $("rounded-[12px] border", Fd[r].surface, f),
            children: [
              /* @__PURE__ */ b("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0", Fd[r].mark), children: /* @__PURE__ */ u(K, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: w,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !v || (S.stopPropagation(), N());
                    },
                    "aria-expanded": v,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        Q.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: v ? 180 : 0 },
                          transition: h ? Rd : { duration: ee.tick, ease: ps },
                          children: /* @__PURE__ */ u(K, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ u(So, { icon: "xmark", label: d, onClick: T }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                Q.div,
                {
                  id: p,
                  inert: !v,
                  initial: !1,
                  animate: { height: v ? "auto" : 0, opacity: v ? 1 : 0 },
                  transition: h ? Rd : { height: C, opacity: { duration: ee.tick, ease: ps, delay: v ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: y === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const DM = fe.out, Sm = { duration: 0 }, LM = { duration: ee.coast, ease: "linear", repeat: 1 / 0 };
function bN({ linger: e = 2e3 } = {}) {
  const [t, n] = z(null), i = V(0), r = V(null), s = Ne(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = Ne(
    (f) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [s]
  ), a = Ne((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = Ne(() => {
    s(), n(null);
  }, [s]), c = Ne(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), d = Ne(
    (f) => {
      s(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [s]
  );
  return B(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: d, dismiss: l };
}
function wN({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = me() === !0, s = RM(e, r ? 0 : ee.settle * 1e3), o = !e && s !== null, [a, l] = z(""), c = V(/* @__PURE__ */ new Set()), d = s?.tone ?? "working";
  return B(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ b("div", { role: "region", "aria-label": n, className: $("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ b(
      Q.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? Sm : { duration: ee.settle, ease: DM },
        style: { transformOrigin: "50% 0%" },
        className: $(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(FM, { tone: d, reduced: r }),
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
          t && d !== "working" ? /* @__PURE__ */ u(So, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function RM(e, t) {
  const [n, i] = z(e);
  return e && e !== n && i(e), B(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function FM({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(K, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(K, { name: "warning" }) }) : /* @__PURE__ */ u(
    Q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Sm : LM,
      children: /* @__PURE__ */ u(K, { name: "loader" })
    }
  );
}
const VM = fe.out, Vd = { duration: 0 }, IM = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function vN({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = IM,
  className: r
}) {
  const s = me() === !0, [o, a] = z(0);
  B(() => {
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
          Q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Vd } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Vd : { duration: ee.settle, ease: VM },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(K, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const Tm = fe.out, Yn = { duration: 0 };
function OM({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function $M({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    Q.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : ee.settle, ease: Tm }
    }
  ) });
}
function zM() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function BM({ reduced: e }) {
  return /* @__PURE__ */ b(
    Q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Yn : { duration: ee.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const jM = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function kN({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = OM({ steps: e, current: t, failed: n }), l = me() === !0, [c, d] = z("");
  B(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : ee.settle, ease: Tm };
  return /* @__PURE__ */ b("div", { className: $("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ b(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ze, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Yn },
              transition: f,
              children: /* @__PURE__ */ u($M, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Yn },
              transition: f,
              children: /* @__PURE__ */ u(zM, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Yn },
              transition: f,
              children: /* @__PURE__ */ u(BM, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Yn },
              transition: Yn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: $("text-caption min-w-0 flex-1 truncate transition-colors", jM[h.status]), children: h.label }),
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
const WM = fe.out, Am = /-?\d*\.?\d+/g, _M = "12", UM = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function HM(e) {
  const t = e.match(Am);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function GM(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Am, _M);
    return { key: s, d: l, visible: !HM(l) };
  });
}
function MN({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = UM[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = De(() => GM(o, a), [o, a]), d = me() ? { duration: 0 } : { duration: ee.settle, ease: WM };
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
        Q.path,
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
const Cm = fe.out;
function qM({ value: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ze, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    Q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : ee.tick, ease: Cm },
      children: e
    },
    e
  ) }) });
}
function NN({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = z(0), s = V(!1), o = e.length;
  B(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Pn("scan"));
  }, [o]);
  const a = ll(!0), l = e[0];
  if (!l) return null;
  const c = i + o, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ b("div", { className: $("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ b("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(qM, { value: d }),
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
    /* @__PURE__ */ u(Q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ze, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ b(
      Q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: ee.settle, ease: Cm },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(xe, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const KM = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function YM(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Id(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(KM);
  if (!n) return t;
  for (const i of YM(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function XM(e, t) {
  const n = Id(e), i = Id(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function QM(e, t) {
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
function ZM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Od = 12;
function SN({ input: e, className: t }) {
  const [n, i] = z(null), [r, s] = z(!1), o = ll(n !== null), a = ZM(e), l = a?.before !== void 0 ? XM(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = QM(a.before ?? "", a.after), f = r ? d : d.slice(0, Od);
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
    /* @__PURE__ */ u(Q.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: o.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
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
      !r && d.length > Od ? /* @__PURE__ */ u(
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
const Pm = fe.out;
function TN({ active: e, label: t = "Drop the photo here" }) {
  const n = me() === !0;
  return /* @__PURE__ */ u(ze, { initial: !1, children: e ? /* @__PURE__ */ u(
    Q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : ee.tick, ease: Pm },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function AN({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = z(0), o = me() === !0;
  return B(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ze, { initial: !1, children: /* @__PURE__ */ u(
    Q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : ee.settle, ease: Pm },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function CN(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Yv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  B6 as AddPrinterDialog,
  NN as ApprovalCard,
  v6 as AssistantMarkdown,
  Q4 as BlurUpImage,
  w6 as BuildCard,
  sN as BuildFailedBanner,
  xe as Button,
  nN as ChatPanel,
  yN as CollapsibleBanner,
  i4 as ConfirmDialog,
  AN as CyclingPlaceholder,
  S6 as DesignsCard,
  TN as DropHint,
  SN as EditChips,
  H6 as EmptyProject,
  U6 as EmptyShelf,
  $6 as ExportMenu,
  hm as Floating,
  Z6 as FloatingHeader,
  sM as FoldChatContext,
  X6 as HardwareList,
  oM as HeaderCell,
  J6 as HeaderDivider,
  tN as HeaderIcons,
  eN as HeaderStack,
  t4 as HoldToConfirm,
  K as Icon,
  So as IconButton,
  MN as IconMorph,
  xm as IsoBox,
  wN as LiveActivity,
  O3 as LoadingButton,
  j6 as Lockup,
  M6 as MeasurementCard,
  Ao as Menu,
  vN as NewItemsPill,
  G6 as NothingMatches,
  C6 as PRINTER,
  gm as PanelStrip,
  iN as ParamRail,
  I6 as ParamsPanel,
  W6 as PartCard,
  O6 as PartSize,
  z6 as PrinterMenu,
  aN as ProblemsBanner,
  xN as ProgressBar,
  _6 as ProjectCard,
  rN as RailDisclosure,
  Xs as SegmentedControl,
  oN as SharpEdges,
  A6 as SizeCard,
  T4 as SizeRow,
  gN as SkeletonSwap,
  k6 as SpecCard,
  q6 as Stage,
  cN as StageBuilding,
  iM as StageColumn,
  K6 as StageEmpty,
  lN as StageNotice,
  uN as StageSize,
  dN as StageWaiting,
  hN as StageWorking,
  kN as TaskSteps,
  Gh as ToolStepCard,
  yw as ToolStepGroup,
  pN as UpdateCard,
  mN as ValueFlash,
  F6 as VariantPicker,
  R6 as ViewerIsland,
  fN as WorkingFrame,
  qi as adjustable,
  T6 as askedSizes,
  kd as bedLine,
  Pl as brand,
  QM as changedLines,
  ek as changedSize,
  jh as clock,
  rm as countName,
  Pn as cue,
  V6 as currentVariant,
  im as decimals,
  XM as diffDefaults,
  Jv as dimensionSource,
  c4 as dirtyValues,
  ee as duration,
  fe as ease,
  di as elapsedLabel,
  _h as formatBbox,
  al as inches,
  b6 as initials,
  En as isDark,
  Id as keywordDefaults,
  Yk as motionUnit,
  Y6 as owned,
  sm as paramWords,
  CN as photoDescription,
  rM as plainRow,
  E6 as plug,
  s4 as rangeFor,
  a4 as readSize,
  d6 as readSoundPrefs,
  Dg as readThemeChoice,
  Wh as relativeTime,
  zi as rev,
  pi as saidIn,
  f6 as setSoundEnabled,
  h6 as setSoundVolume,
  p6 as setThemeChoice,
  N6 as settledDesigns,
  nm as sizeSaid,
  o4 as sliderRange,
  ZM as sourceEdit,
  f4 as splitParams,
  y6 as stackLabel,
  m6 as startTheme,
  D6 as steer,
  L6 as step,
  co as tidy,
  P6 as toolUnits,
  Q6 as totalHardware,
  Al as typedNumber,
  Cl as unitOf,
  V3 as useAsyncAction,
  ll as useAutoHeight,
  Rp as useBeside,
  X4 as useBlurUpImage,
  EM as useCollapsibleBanner,
  Fp as useContextMenu,
  g6 as useCopyToClipboard,
  e4 as useHoldToConfirm,
  Kd as useIsDark,
  bN as useLiveActivity,
  CM as useSkeletonSwap,
  OM as useTaskSteps,
  SM as useValueFlash,
  re as words
};
