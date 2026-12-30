import * as wo from "react";
import { useSyncExternalStore as Vg, useRef as O, useLayoutEffect as Ge, useState as F, useEffect as I, useCallback as ve, createContext as jt, useId as pt, useContext as ke, useInsertionEffect as Pa, useMemo as vt, Children as Og, isValidElement as Fg, Fragment as Na, createElement as Ig, forwardRef as Ea, Component as zg, useImperativeHandle as Tf } from "react";
import { jsx as h, jsxs as M, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import Bg from "react-markdown";
import { MathUtils as Me, Mesh as ie, Ray as $g, Matrix4 as et, Vector3 as L, Group as fe, MeshStandardMaterial as Pn, MeshBasicMaterial as Se, GreaterDepth as Cf, DoubleSide as dt, IncrementWrapStencilOp as zo, BackSide as jg, AlwaysStencilFunc as Wg, DecrementWrapStencilOp as Bo, FrontSide as _g, Color as Ae, LineBasicMaterial as Tt, BufferAttribute as tt, PlaneGeometry as Xi, BoxGeometry as Da, SphereGeometry as di, BufferGeometry as Nt, LineSegments as oi, EdgesGeometry as La, Box3 as Le, Quaternion as bt, Frustum as Ug, SRGBColorSpace as Ra, Vector2 as ft, Triangle as Pf, Euler as Ds, RingGeometry as Hg, CylinderGeometry as Gg, LatheGeometry as qg, CanvasTexture as Kg, WebGLRenderTarget as Yg, Scene as eo, OrthographicCamera as Xg, ShaderMaterial as Nf, TextureLoader as Qg, CatmullRomCurve3 as Ef, TubeGeometry as Df, ExtrudeGeometry as Zg, ShapeGeometry as Lf, Float32BufferAttribute as Jg, Shape as Rf, Plane as Va, DirectionalLight as e0, ShadowMaterial as t0, AmbientLight as n0, NeutralToneMapping as i0, PCFShadowMap as r0, PMREMGenerator as o0, WebGLRenderer as s0, ReplaceStencilOp as $o, NotEqualStencilFunc as a0, PerspectiveCamera as Vf, Raycaster as l0, Box2 as c0, Sphere as u0, InstancedMesh as d0, MeshLambertMaterial as f0 } from "three";
import { LineMaterial as Ft } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as ht } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as tn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as h0 } from "three/addons/controls/OrbitControls.js";
import { createPortal as Oa } from "react-dom";
import { GLTFLoader as fc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as p0 } from "three/addons/environments/RoomEnvironment.js";
const Of = {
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
function m0(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Of, e);
}
const Fa = 0.05, g0 = 0.05, y0 = 1e-3, x0 = 4;
function b0(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Fa);
}
function w0(e, t, n, i) {
  const r = n.attack + n.decay + Fa, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function v0(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function k0(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Fa));
}
function M0(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(y0) / Math.log(e.feedback)));
}
let jo = null;
function S0(e) {
  if (jo)
    return jo;
  const t = e.createGain();
  t.gain.value = x0;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), jo = t, t;
}
function hc(e, t, n) {
  const i = e.currentTime, r = S0(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? v0(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? b0(e, s, l, c) : w0(e, s, l, c);
  }
  const a = (k0(t) + M0(t.shimmer) + g0) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let yr = null, Ls = !0, Rs = 1;
function Ff(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function A0(e) {
  typeof e == "boolean" && (Ls = e);
}
function T0(e) {
  Rs = Ff(e, Rs);
}
function C0() {
  if (yr)
    return yr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    yr = new e();
  } catch {
    return null;
  }
  return yr;
}
function P0(e = "chime", t) {
  if (!Ls || !m0(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Rs * Ff(t?.volume, 1);
  if (n === 0)
    return;
  const i = C0();
  if (!i)
    return;
  const r = Of[e];
  if (i.state === "running")
    hc(i, r, n);
  else
    try {
      i.resume().then(() => {
        Ls && i.state === "running" && hc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const ei = "nurb-sound-enabled", Ia = "nurb-sound-volume", pc = "nurb-completion-sound", za = 0.6;
function wn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function to(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Ba(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : za;
}
function ES() {
  const e = wn(pc);
  e !== null && (e === "off" && wn(ei) === null && to(ei, "off"), to(pc, null));
  const t = wn(ei) !== "off", n = wn(Ia), i = n === null ? za : Ba(Number(n));
  return $a(t, i), { enabled: t, volume: i };
}
function DS(e) {
  to(ei, e ? null : "off"), $a(e, N0());
}
function LS(e) {
  const t = Ba(e);
  to(Ia, String(t)), $a(wn(ei) !== "off", t);
}
function N0() {
  const e = wn(Ia);
  return e === null ? za : Ba(Number(e));
}
function $a(e, t) {
  try {
    A0(e), T0(t);
  } catch {
  }
}
function si(e, t) {
  if (!(typeof window > "u") && wn(ei) !== "off")
    try {
      P0(e, t);
    } catch {
    }
}
const Vs = "nurb-theme", If = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function E0() {
  let e = null;
  try {
    e = localStorage.getItem(Vs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Os() {
  const e = E0(), t = e === "dark" || e === "system" && !!If?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function RS(e) {
  try {
    e === "system" ? localStorage.removeItem(Vs) : localStorage.setItem(Vs, e);
  } catch {
  }
  Os();
}
function VS() {
  Os(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), If?.addEventListener("change", Os);
}
const Et = () => document.documentElement.dataset.theme === "dark", D0 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, zf = () => Vg(D0, Et, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ce = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, L0 = 140;
function Bf() {
  const e = O(null);
  return Ge(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = R0() ? V0(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || O0(t, n);
      });
    };
  }, []), e;
}
const R0 = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function V0(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function O0(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const o = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: L0, easing: "ease-out", fill: "forwards" }).finished.then(o, o);
}
function OS({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), s = O(null);
  I(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = ve(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ve(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!F0(l)) throw new Error("clipboard unavailable");
        si("success"), t?.(l), o("copied");
      } catch (c) {
        si("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function F0(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const I0 = {
  section: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ h("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ h("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ h("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ h("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ h("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ h("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ h("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ h("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ h("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ h("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ h("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ h("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ h("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ h("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ h("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ h("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ h("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ h("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ h(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ h("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ h("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ h("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ h("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ h("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ h("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ h("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ h("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ h("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ h("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ h("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ h("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ h("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ h("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ h("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ h("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ h("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ h("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ h("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ h("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ h("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ h("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ h("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ h("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function J({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ h(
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
      children: I0[e]
    }
  );
}
const ja = jt({});
function Qi(e) {
  const t = O(null);
  return t.current === null && (t.current = e()), t.current;
}
const z0 = typeof window < "u", zi = z0 ? Ge : I, Zi = /* @__PURE__ */ jt(null);
function Wa(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Nn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const kt = (e, t, n) => n > t ? t : n < e ? e : n;
function Fs(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Ln = () => {
}, at = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Ln = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Fs(t, n));
}, at = (e, t, n) => {
  if (!e)
    throw new Error(Fs(t, n));
});
const It = {}, _a = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Ua = (e) => typeof e == "object" && e !== null, Ha = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function $f(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const wt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Ji = (...e) => e.reduce((t, n) => (i) => n(t(i))), ai = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class no {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Wa(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Nn(this.subscriptions, t);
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
const nt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ot = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, jf = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, mc = /* @__PURE__ */ new Set();
function vo(e, t, n) {
  e || mc.has(t) || (console.warn(Fs(t, n)), mc.add(t));
}
const B0 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Wf = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, $0 = 1e-7, j0 = 12;
function W0(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Wf(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > $0 && ++a < j0);
  return o;
}
// @__NO_SIDE_EFFECTS__
function er(e, t, n, i) {
  if (e === t && n === i)
    return wt;
  const r = (s) => W0(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Wf(r(s), t, i);
}
const _f = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Ga = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Uf = /* @__PURE__ */ er(0.33, 1.53, 0.69, 0.99), qa = /* @__PURE__ */ Ga(Uf), Hf = /* @__PURE__ */ _f(qa), Gf = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * qa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ka = (e) => 1 - Math.sin(Math.acos(e)), qf = /* @__PURE__ */ Ga(Ka), Kf = /* @__PURE__ */ _f(Ka), _0 = /* @__PURE__ */ er(0.42, 0, 1, 1), U0 = /* @__PURE__ */ er(0, 0, 0.58, 1), Yf = /* @__PURE__ */ er(0.42, 0, 0.58, 1), Xf = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Qf(e, t) {
  return /* @__PURE__ */ Xf(e) ? e[B0(0, e.length, t)] : e;
}
const Zf = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", gc = {
  linear: wt,
  easeIn: _0,
  easeInOut: Yf,
  easeOut: U0,
  circIn: Ka,
  circInOut: Kf,
  circOut: qf,
  backIn: qa,
  backInOut: Hf,
  backOut: Uf,
  anticipate: Gf
}, H0 = (e) => typeof e == "string", yc = (e) => {
  if (/* @__PURE__ */ Zf(e)) {
    at(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ er(t, n, i, r);
  } else if (H0(e))
    return at(gc[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), gc[e];
  return e;
}, xr = [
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
function G0(e) {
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
      const p = d && i ? t : n;
      return u && s.add(c), p.add(c), c;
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
const q0 = 40;
function Jf(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = xr.reduce((v, k) => (v[k] = G0(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = o, g = () => {
    const v = It.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, q0), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: xr.reduce((v, k) => {
    const T = o[k];
    return v[k] = (E, C = !1, N = !1) => (n || x(), T.schedule(E, C, N)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < xr.length; k++)
      o[xr[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: ne, cancel: zt, state: Pe, steps: Wo } = /* @__PURE__ */ Jf(typeof requestAnimationFrame < "u" ? requestAnimationFrame : wt, !0);
let Ir;
function K0() {
  Ir = void 0;
}
const He = {
  now: () => (Ir === void 0 && He.set(Pe.isProcessing || It.useManualTiming ? Pe.timestamp : performance.now()), Ir),
  set: (e) => {
    Ir = e, queueMicrotask(K0);
  }
}, ti = (e) => Math.round(e * 1e5) / 1e5, eh = (e) => (t) => typeof t == "string" && t.startsWith(e), th = /* @__PURE__ */ eh("--"), Y0 = /* @__PURE__ */ eh("var(--"), Ya = (e) => Y0(e) ? X0.test(e.split("/*")[0].trim()) : !1, X0 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function xc(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const fi = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Bi = {
  ...fi,
  transform: (e) => kt(0, 1, e)
}, br = {
  ...fi,
  default: 1
}, Xa = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Q0(e) {
  return e == null;
}
const Z0 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Qa = (e, t) => (n) => !!(typeof n == "string" && Z0.test(n) && n.startsWith(e) || t && !Q0(n) && Object.prototype.hasOwnProperty.call(n, t)), nh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(Xa);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, J0 = (e) => kt(0, 255, e), _o = {
  ...fi,
  transform: (e) => Math.round(J0(e))
}, vn = {
  test: /* @__PURE__ */ Qa("rgb", "red"),
  parse: /* @__PURE__ */ nh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + _o.transform(e) + ", " + _o.transform(t) + ", " + _o.transform(n) + ", " + ti(Bi.transform(i)) + ")"
};
function e1(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Is = {
  test: /* @__PURE__ */ Qa("#"),
  parse: e1,
  transform: vn.transform
}, tr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Rt = /* @__PURE__ */ tr("deg"), Ct = /* @__PURE__ */ tr("%"), j = /* @__PURE__ */ tr("px"), t1 = /* @__PURE__ */ tr("vh"), n1 = /* @__PURE__ */ tr("vw"), bc = {
  ...Ct,
  parse: (e) => Ct.parse(e) / 100,
  transform: (e) => Ct.transform(e * 100)
}, Yn = {
  test: /* @__PURE__ */ Qa("hsl", "hue"),
  parse: /* @__PURE__ */ nh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ct.transform(ti(t)) + ", " + Ct.transform(ti(n)) + ", " + ti(Bi.transform(i)) + ")"
}, Ne = {
  test: (e) => vn.test(e) || Is.test(e) || Yn.test(e),
  parse: (e) => vn.test(e) ? vn.parse(e) : Yn.test(e) ? Yn.parse(e) : Is.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? vn.transform(e) : Yn.transform(e),
  getAnimatableNone: (e) => {
    const t = Ne.parse(e);
    return t.alpha = 0, Ne.transform(t);
  }
}, i1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, ih = /* @__PURE__ */ new RegExp(Xa.source), rh = /* @__PURE__ */ new RegExp(i1.source, "i");
function r1(e) {
  return isNaN(e) && typeof e == "string" && (ih.test(e) || rh.test(e));
}
const oh = "number", sh = "color", o1 = "var", s1 = "var(", wc = "${}", a1 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function l1(e) {
  const t = e.toString();
  return ih.test(t) || rh.test(t);
}
function $i(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(a1, (l) => (Ne.test(l) ? (i.color.push(s), r.push(sh), n.push(Ne.parse(l))) : l.startsWith(s1) ? (i.var.push(s), r.push(o1), n.push(l)) : (i.number.push(s), r.push(oh), n.push(parseFloat(l))), ++s, wc)).split(wc);
  return { values: n, split: a, indexes: i, types: r };
}
function c1(e) {
  return $i(e).values;
}
function ah({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === oh ? r += ti(i[s]) : o === sh ? r += Ne.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function u1(e) {
  return ah($i(e));
}
const d1 = (e) => typeof e == "number" ? 0 : Ne.test(e) ? Ne.getAnimatableNone(e) : e, f1 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : d1(e);
function h1(e) {
  const t = $i(e);
  return ah(t)(t.values.map((i, r) => f1(i, t.split[r])));
}
const st = {
  test: r1,
  parse: c1,
  createTransformer: u1,
  getAnimatableNone: h1
};
function Uo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function p1({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Uo(l, a, e + 1 / 3), s = Uo(l, a, e), o = Uo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function io(e, t) {
  return (n) => n > 0 ? t : e;
}
const se = (e, t, n) => e + (t - e) * n, Ho = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, m1 = [Is, vn, Yn], g1 = (e) => m1.find((t) => t.test(e));
function vc(e) {
  const t = g1(e);
  if (!t)
    return Ln(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Yn && (n = p1(n)), n;
}
const kc = (e, t) => {
  const n = vc(e), i = vc(t);
  if (!n || !i)
    return io(e, t);
  const r = { ...n };
  return (s) => (r.red = Ho(n.red, i.red, s), r.green = Ho(n.green, i.green, s), r.blue = Ho(n.blue, i.blue, s), r.alpha = se(n.alpha, i.alpha, s), vn.transform(r));
}, zs = /* @__PURE__ */ new Set(["none", "hidden"]);
function y1(e, t) {
  return zs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function x1(e, t) {
  return (n) => se(e, t, n);
}
function Za(e) {
  return typeof e == "number" ? x1 : typeof e == "string" ? Ya(e) ? io : Ne.test(e) ? kc : v1 : Array.isArray(e) ? lh : typeof e == "object" ? Ne.test(e) ? kc : b1 : io;
}
function lh(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => Za(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function b1(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Za(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function w1(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const v1 = (e, t) => {
  const n = st.createTransformer(t), i = $i(e), r = $i(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? zs.has(e) && !r.values.length || zs.has(t) && !i.values.length ? y1(e, t) : Ji(lh(w1(i, r), r.values), n) : (Ln(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), io(e, t));
}, Mc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function k1(e, t) {
  const n = Mc.exec(e);
  if (!n)
    return;
  const i = Mc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => ti(se(s, o, a)) + r;
}
function Ja(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return se(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = k1(e, t);
    if (r)
      return r;
  }
  return Za(e)(e, t);
}
const M1 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ne.update(t, n),
    stop: () => zt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Pe.isProcessing ? Pe.timestamp : He.now()
  };
}, ch = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, el = 2e4;
function tl(e, t = 50, n = el, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function uh(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(tl(i), el);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ ot(r)
  };
}
const ye = {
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
function Bs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const S1 = 12;
function A1(e, t, n) {
  let i = n;
  for (let r = 1; r < S1; r++)
    i = i - e(i) / t(i);
  return i;
}
const Go = 1e-3;
function T1({ duration: e = ye.duration, bounce: t = ye.bounce, velocity: n = ye.velocity, mass: i = ye.mass }) {
  let r, s;
  Ln(e <= /* @__PURE__ */ nt(ye.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = kt(ye.minDamping, ye.maxDamping, o), e = kt(ye.minDuration, ye.maxDuration, /* @__PURE__ */ ot(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, p = Bs(c, o), m = Math.exp(-d);
    return Go - f / p * m;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, p = o * o * c * c * e, m = Math.exp(-d), g = Bs(c * c, o);
    return (-r(c) + Go > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -Go + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = A1(r, s, a);
  if (e = /* @__PURE__ */ nt(e), isNaN(l))
    return {
      stiffness: ye.stiffness,
      damping: ye.damping,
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
const dh = ["duration", "bounce"], fh = ["stiffness", "damping", "mass"];
function ro(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function C1(e) {
  let t = {
    velocity: ye.velocity,
    stiffness: ye.stiffness,
    damping: ye.damping,
    mass: ye.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!ro(e, fh) && ro(e, dh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * kt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ye.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = T1({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ye.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function ji(e = ye.visualDuration, t = ye.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = C1({
    ...n,
    velocity: -/* @__PURE__ */ ot(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ ot(Math.sqrt(o / l)), m = f * p, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? ye.restSpeed.granular : ye.restSpeed.default), g.restDelta = n.restDelta || (C ? ye.restDelta.granular : ye.restDelta.default);
  };
  x();
  let b, w, v;
  if (f < 1) {
    const C = Bs(p, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      N.A = (g.velocity + m * g.delta) / C, N.sinC = m * N.A + g.delta * C, N.cosC = m * g.delta - N.A * C;
    };
    const S = (A) => {
      A !== N.t && (N.t = A, N.env = Math.exp(-m * A), N.sin = Math.sin(C * A), N.cos = Math.cos(C * A));
    };
    b = (A) => (S(A), g.target - N.env * (N.A * N.sin + g.delta * N.cos)), w = (A) => (S(A), N.env * (N.sinC * N.sin + N.cosC * N.cos));
  } else if (f === 1) {
    b = (N) => g.target - Math.exp(-p * N) * (g.delta + (g.velocity + p * g.delta) * N);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + p * g.delta;
    }, w = (N) => Math.exp(-p * N) * (p * C.C * N - g.velocity);
  } else {
    const C = p * Math.sqrt(f * f - 1);
    b = (S) => {
      const A = Math.exp(-m * S), V = Math.min(C * S, 300);
      return g.target - A * ((g.velocity + m * g.delta) * Math.sinh(V) + C * g.delta * Math.cosh(V)) / C;
    };
    const N = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      N.P = (g.velocity + m * g.delta) / C, N.sinh = m * N.P - g.delta * C, N.cosh = m * g.delta - N.P * C;
    }, w = (S) => {
      const A = Math.exp(-m * S), V = Math.min(C * S, 300);
      return A * (N.sinh * Math.sinh(V) + N.cosh * Math.cosh(V));
    };
  }
  v();
  const k = !ro(n, fh) && ro(n, dh), T = d && c || null, E = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ ot(N), n.restSpeed && n.restDelta || x(), E.calculatedDuration = T, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ nt(w(C)),
    next: (C) => {
      const N = b(C);
      if (d)
        s.done = C >= c;
      else {
        const S = /* @__PURE__ */ nt(w(C));
        s.done = Math.abs(S) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return s.value = s.done ? g.target : N, s;
    },
    toString: () => {
      const C = Math.min(tl(E), el), N = ch((S) => E.next(C * S).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return E;
}
ji.applyToOptions = (e) => {
  const t = uh(e, 100, ji);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ nt(t.duration), e.type = "keyframes", e;
};
function $s({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const x = d + g, b = o === void 0 ? x : o(x);
  b !== x && (g = b - d);
  const w = (C) => -g * Math.exp(-C / i), v = (C) => {
    const N = w(C);
    f.done = Math.abs(N) <= c, f.value = f.done ? b : b + N;
  };
  let k, T;
  const E = (C) => {
    p(f.value) && (k = C, T = ji({
      keyframes: [f.value, m(f.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -w(C) / i * 1e3,
      damping: r,
      stiffness: s,
      restDelta: c,
      restSpeed: u
    }));
  };
  return E(0), {
    calculatedDuration: null,
    next: (C) => {
      let N = !1;
      return !T && k === void 0 && (N = !0, v(C), E(C)), k !== void 0 && C >= k ? T.next(C - k) : (!N && v(C), f);
    }
  };
}
function P1(e, t, n) {
  const i = [], r = n || It.mix || Ja, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || wt : t;
      a = Ji(l, a);
    }
    i.push(a);
  }
  return i;
}
function hh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (at(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = P1(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ ai(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(kt(e[0], e[s - 1], u)) : c;
}
function ph(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ ai(0, t, i);
    e.push(se(n, 1, r));
  }
}
function mh(e) {
  const t = [0];
  return ph(t, e.length - 1), t;
}
function N1(e, t) {
  return e.map((n) => n * t);
}
function E1(e, t) {
  return e.map(() => t || Yf).splice(0, e.length - 1);
}
function Xn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Xf(i) ? i.map(yc) : yc(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (It.mix || Ja)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? kt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = N1(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : mh(t),
    e
  ), a = hh(o, t, {
    ease: Array.isArray(r) ? r : E1(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const D1 = 5;
function L1(e, t, n) {
  const i = Math.max(t - D1, 0);
  return /* @__PURE__ */ jf(n - e(i), t - i);
}
function R1(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : L1((i) => e.next(i).value, t, e.next(t).value);
}
const V1 = (e) => e !== null;
function ko(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(V1), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const O1 = {
  decay: $s,
  inertia: $s,
  tween: Xn,
  keyframes: Xn,
  spring: ji
};
function gh(e) {
  typeof e.type == "string" && (e.type = O1[e.type]);
}
function yh(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: He.now(),
    frameTimestamp: Pe.timestamp,
    frameIsProcessing: Pe.isProcessing
  };
}
function xh(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...yh("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function F1(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...yh("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class nl {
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
const I1 = (e) => e / 100;
class oo extends nl {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== He.now() && this.tick(He.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), xh(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    gh(t);
    const { type: n = Xn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Xn;
    process.env.NODE_ENV !== "production" && l !== Xn && at(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Xn && typeof a[0] != "number" && (this.mixKeyframes = Ji(I1, Ja(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = tl(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, k = i;
    if (d) {
      const N = Math.min(this.currentTime, r) / a;
      let S = Math.floor(N), A = N % 1;
      !A && N >= 1 && (A = 1), A === 1 && S--, S = Math.min(S, d + 1), S % 2 && (f === "reverse" ? (A = 1 - A, p && (A -= p / a)) : f === "mirror" && (k = o)), v = kt(0, 1, A) * a;
    }
    let T;
    w ? (this.delayState.value = u[0], T = this.delayState) : T = k.next(v), s && !w && (T.value = s(T.value));
    let { done: E } = T;
    !w && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== $s && (T.value = ko(u, this.options, x, this.speed)), g && g(T.value), C && this.finish(), T;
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
    return /* @__PURE__ */ ot(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ot(t);
  }
  get time() {
    return /* @__PURE__ */ ot(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ nt(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return R1(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(He.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ot(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = M1, startTime: n } = this.options;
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
const z1 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function B1(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Xa) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = z1.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const $1 = /\b([a-z-]*)\(.*?\)/gu, js = {
  ...st,
  getAnimatableNone: (e) => {
    const t = e.match($1);
    return t ? t.map(B1).join(" ") : e;
  }
}, Ws = {
  ...st,
  getAnimatableNone: (e) => {
    const t = st.parse(e);
    return st.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Sc = {
  ...fi,
  transform: Math.round
}, _s = {
  rotate: Rt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Rt,
  rotateX: Rt,
  rotateY: Rt,
  rotateZ: Rt,
  scale: br,
  scaleX: br,
  scaleY: br,
  scaleZ: br,
  skew: Rt,
  skewX: Rt,
  skewY: Rt,
  distance: j,
  translateX: j,
  translateY: j,
  translateZ: j,
  x: j,
  y: j,
  z: j,
  perspective: j,
  transformPerspective: j,
  opacity: Bi,
  originX: bc,
  originY: bc,
  originZ: j
}, Pt = {
  // Border props
  borderWidth: j,
  borderTopWidth: j,
  borderRightWidth: j,
  borderBottomWidth: j,
  borderLeftWidth: j,
  borderRadius: j,
  borderTopLeftRadius: j,
  borderTopRightRadius: j,
  borderBottomRightRadius: j,
  borderBottomLeftRadius: j,
  // Positioning props
  width: j,
  maxWidth: j,
  height: j,
  maxHeight: j,
  top: j,
  right: j,
  bottom: j,
  left: j,
  inset: j,
  insetBlock: j,
  insetBlockStart: j,
  insetBlockEnd: j,
  insetInline: j,
  insetInlineStart: j,
  insetInlineEnd: j,
  // Spacing props
  padding: j,
  paddingTop: j,
  paddingRight: j,
  paddingBottom: j,
  paddingLeft: j,
  paddingBlock: j,
  paddingBlockStart: j,
  paddingBlockEnd: j,
  paddingInline: j,
  paddingInlineStart: j,
  paddingInlineEnd: j,
  margin: j,
  marginTop: j,
  marginRight: j,
  marginBottom: j,
  marginLeft: j,
  marginBlock: j,
  marginBlockStart: j,
  marginBlockEnd: j,
  marginInline: j,
  marginInlineStart: j,
  marginInlineEnd: j,
  // Typography
  fontSize: j,
  // Misc
  backgroundPositionX: j,
  backgroundPositionY: j,
  ..._s,
  zIndex: Sc,
  // SVG
  fillOpacity: Bi,
  strokeOpacity: Bi,
  numOctaves: Sc
}, j1 = {
  ...Pt,
  // Color props
  color: Ne,
  backgroundColor: Ne,
  outlineColor: Ne,
  fill: Ne,
  stroke: Ne,
  // Border props
  borderColor: Ne,
  borderTopColor: Ne,
  borderRightColor: Ne,
  borderBottomColor: Ne,
  borderLeftColor: Ne,
  filter: js,
  WebkitFilter: js,
  mask: Ws,
  WebkitMask: Ws
}, bh = (e) => j1[e], W1 = /* @__PURE__ */ new Set([js, Ws]);
function il(e, t) {
  let n = bh(e);
  return W1.has(n) || (n = st), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function _1(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const kn = (e) => e * 180 / Math.PI, Us = (e) => {
  const t = kn(Math.atan2(e[1], e[0]));
  return Hs(t);
}, U1 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Us,
  rotateZ: Us,
  skewX: (e) => kn(Math.atan(e[1])),
  skewY: (e) => kn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Hs = (e) => (e = e % 360, e < 0 && (e += 360), e), Ac = Us, Tc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Cc = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), H1 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Tc,
  scaleY: Cc,
  scale: (e) => (Tc(e) + Cc(e)) / 2,
  rotateX: (e) => Hs(kn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Hs(kn(Math.atan2(-e[2], e[0]))),
  rotateZ: Ac,
  rotate: Ac,
  skewX: (e) => kn(Math.atan(e[4])),
  skewY: (e) => kn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Gs(e) {
  return e.includes("scale") ? 1 : 0;
}
function qs(e, t) {
  if (!e || e === "none")
    return Gs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = H1, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = U1, r = a;
  }
  if (!r)
    return Gs(t);
  const s = i[t], o = r[1].split(",").map(G1);
  return typeof s == "function" ? s(o) : o[s];
}
const wh = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return qs(n, t);
};
function G1(e) {
  return parseFloat(e.trim());
}
const nn = [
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
], Wt = /* @__PURE__ */ new Set([...nn, "pathRotation"]), Pc = (e) => e === fi || e === j, q1 = /* @__PURE__ */ new Set(["x", "y", "z"]), K1 = nn.filter((e) => !q1.has(e));
function Y1(e) {
  const t = [];
  return K1.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const X1 = /* @__PURE__ */ new Set(["bottom", "right"]);
function Nc(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Sn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Nc(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Nc(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => qs(e, "x"),
  y: ({ transform: e }) => qs(e, "y")
};
Sn.translateX = Sn.x;
Sn.translateY = Sn.y;
const An = /* @__PURE__ */ new Set();
let Ks = !1, Ys = !1, Xs = !1;
function vh() {
  if (Ys) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    An.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), X1.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = Y1(r);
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
  Ys = !1, Ks = !1, An.forEach((e) => e.complete(Xs)), An.clear();
}
function kh() {
  An.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ys = !0);
  });
}
function Q1() {
  Xs = !0, kh(), vh(), Xs = !1;
}
function Z1(e, t, n) {
  if (typeof e == "string") {
    if (_a(e) || Ha(e))
      return parseFloat(e);
    if (!st.test(e) && st.test(n))
      return il(t, n);
  }
  return e ?? void 0;
}
class rl {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (An.add(this), Ks || (Ks = !0, ne.read(kh), ne.resolveKeyframes(vh))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = Z1(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    _1(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), An.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (An.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ol = (e) => e.startsWith("--");
function Mh(e, t, n) {
  ol(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const J1 = {};
function Sh(e, t) {
  const n = /* @__PURE__ */ $f(e);
  return () => J1[t] ?? n();
}
const ey = /* @__PURE__ */ Sh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Ah = /* @__PURE__ */ Sh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Ci = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Ec = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Ci([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Ci([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Ci([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Ci([0.33, 1.53, 0.69, 0.99])
};
function Th(e, t) {
  if (e)
    return typeof e == "function" ? Ah() ? ch(e, t) : "ease-out" : /* @__PURE__ */ Zf(e) ? Ci(e) : Array.isArray(e) ? e.map((n) => Th(n, t) || Ec.easeOut) : Ec[e];
}
function ty(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = Th(a, r);
  Array.isArray(d) && (u.easing = d);
  const f = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: s + 1,
    direction: o === "reverse" ? "alternate" : "normal"
  };
  return c && (f.pseudoElement = c), e.animate(u, f);
}
function sl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function ny({ type: e, ...t }) {
  return sl(e) && Ah() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Ch extends nl {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, at(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = ny(t);
    this.animation = ty(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = ko(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Mh(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, xh(this, t, c);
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
    return /* @__PURE__ */ ot(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ot(t);
  }
  get time() {
    return /* @__PURE__ */ ot(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ nt(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && ey() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), wt) : r(this);
  }
}
const Ph = {
  anticipate: Gf,
  backInOut: Hf,
  circInOut: Kf
};
function iy(e) {
  return e in Ph;
}
function ry(e) {
  typeof e.ease == "string" && iy(e.ease) && (e.ease = Ph[e.ease]);
}
const qo = 10;
class oy extends Ch {
  constructor(t) {
    ry(t), gh(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new oo({
      ...o,
      autoplay: !1
    }), l = Math.max(qo, He.now() - this.startTime), c = kt(0, qo, l - qo), u = a.sample(l).value, { name: d } = this.options;
    s && d && Mh(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Dc = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(st.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function sy(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function ay(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Dc(r, t), a = Dc(s, t);
  return !o || !a ? (o !== a && Ln(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : sy(e) || (n === "spring" || sl(n)) && i;
}
function Qs(e) {
  e.duration = 0, e.type = "keyframes";
}
const Zs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), ly = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function cy(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && ly.test(e[t]))
      return !0;
  return !1;
}
const Lc = /* @__PURE__ */ new Set([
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
]), uy = /* @__PURE__ */ $f(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function dy(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(Zs.has(n) || Lc.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return uy() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Zs.has(n) || Lc.has(n) && cy(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const fy = 40;
class hy extends nl {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = He.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || rl;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = He.now();
    let d = !0;
    ay(t, s, o, a) || (d = !1, (It.instantAnimations || !l) && u?.(ko(t, i, n)), t[0] = t[t.length - 1], Qs(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > fy ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && dy(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new oy(i);
      } catch {
        g = new oo(i);
      }
    } else
      g = new oo(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Q1()), this._animation;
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
class py {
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
    return Rc(this.animations, "duration");
  }
  get iterationDuration() {
    return Rc(this.animations, "iterationDuration");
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
function Rc(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class my extends py {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Nh(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Vc = 30, gy = (e) => !isNaN(parseFloat(e)), Li = {
  current: void 0
};
class Ri {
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
    this.current = t, this.updatedAt = He.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = gy(this.current));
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
    return process.env.NODE_ENV !== "production" && vo(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new no())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new no(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ne.read(() => {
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
    return Li.current && Li.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Vc)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Vc);
    return /* @__PURE__ */ jf(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Bt(e, t) {
  return new Ri(e, t);
}
function Eh(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function al(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Eh(n, e) : n;
}
const yy = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, xy = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), by = {
  type: "keyframes",
  duration: 0.8
}, wy = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, vy = (e, { keyframes: t }) => t.length > 2 ? by : Wt.has(e) ? e.startsWith("scale") ? xy(t[1]) : yy : wy, ky = /* @__PURE__ */ new Set([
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
function My(e) {
  for (const t in e)
    if (!ky.has(t))
      return !0;
  return !1;
}
const Mo = (e, t, n, i = {}, r, s) => (o) => {
  const a = al(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ nt(l);
  const u = {
    keyframes: Array.isArray(n) ? n : [null, n],
    ease: "easeOut",
    velocity: t.getVelocity(),
    ...a,
    delay: -c,
    onUpdate: (f) => {
      t.set(f), a.onUpdate && a.onUpdate(f);
    },
    onComplete: () => {
      o(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: s ? void 0 : r
  };
  My(a) || Object.assign(u, vy(e, u)), u.duration && (u.duration = /* @__PURE__ */ nt(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ nt(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (Qs(u), u.delay === 0 && (d = !0)), (It.instantAnimations || It.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, Qs(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = ko(u.keyframes, a);
    if (f !== void 0) {
      ne.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new oo(u) : new hy(u);
}, Sy = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Ay(e) {
  const t = Sy.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Ty = 4;
function Dh(e, t, n = 1) {
  at(n <= Ty, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Ay(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return _a(o) ? parseFloat(o) : o;
  }
  return Ya(r) ? Dh(r, t, n + 1) : r;
}
function Oc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ll(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Oc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Oc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function Tn(e, t, n) {
  const i = e.getProps();
  return ll(i, t, n !== void 0 ? n : i.custom, e);
}
const cl = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...nn
]), Js = (e) => Array.isArray(e);
function Cy(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Bt(n));
}
function Py(e) {
  return Js(e) ? e[e.length - 1] || 0 : e;
}
function Ny(e, t) {
  const n = Tn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Py(s[o]);
    Cy(e, o, a);
  }
}
const Ee = (e) => !!(e && e.getVelocity);
function Ey(e) {
  return !!(Ee(e) && e.add);
}
function ea(e, t) {
  const n = e.getValue("willChange");
  if (Ey(n))
    return n.add(t);
  if (!n && It.WillChange) {
    const i = new It.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function nr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Dy = "framerAppearId", Lh = "data-" + nr(Dy);
function Rh(e) {
  return e.props[Lh];
}
const Ly = typeof window < "u";
function Ry({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Vh(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Eh(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), x = a[m];
    if (x === void 0 || f && Ry(f, m))
      continue;
    const b = {
      delay: n,
      ...al(s || {}, m)
    };
    u && (b.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === w && !b.velocity) {
      ne.update(() => g.set(x));
      continue;
    }
    let v = !1;
    if (Ly && window.MotionHandoffAnimation) {
      const E = Rh(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, ne);
        C !== null && (b.startTime = C, v = !0);
      }
    }
    ea(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(Mo(m, g, x, k && cl.has(m) ? { type: !1 } : b, e, v));
    const T = g.animation;
    T && d.push(T);
  }
  if (o) {
    const m = () => ne.update(() => {
      o && Ny(e, o);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function ta(e, t, n = {}) {
  const i = Tn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Vh(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return Vy(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function Vy(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ta(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Nh(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Oy(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ta(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ta(e, t, n);
  else {
    const r = typeof t == "function" ? Tn(e, t, n.custom) : t;
    i = Promise.all(Vh(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Fy = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Iy = (e) => (t) => t.test(e), zy = [fi, j, Ct, Rt, n1, t1, Fy], Fc = (e) => zy.find(Iy(e));
function By(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Ha(e) : !0;
}
const $y = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function jy(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !$y.has(s) && l1(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = il(n, r));
}
class Oh extends rl {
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
      if (typeof d == "string" && (d = d.trim(), Ya(d))) {
        const f = Dh(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !cl.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Fc(r), a = Fc(s), l = xc(r), c = xc(s);
    if (l !== c && Sn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Pc(o) && Pc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Sn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || By(t[r])) && i.push(r);
    i.length && jy(t, i, n);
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
const ul = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], dl = [];
function Wy(e) {
  at(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Fh(e), dl.unshift(e);
}
function Fh(e) {
  Nn(dl, e);
}
function _y(e) {
  return dl.find((t) => t.test(e));
}
function Ih(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !s) {
      ne.update(() => u.set(c));
      continue;
    }
    u.start(Mo(l, u, c, o && cl.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ne.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function zh(e, t, n, i, r) {
  return Ih((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = Uy(l) ?? e.read(t, s, l), at(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Bt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function Uy(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function ni(e) {
  return Ua(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function hi(e) {
  return Ua(e) && "ownerSVGElement" in e;
}
const $t = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function fl(e, t, n) {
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
class Hy {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = ne.render) {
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
function hl(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new Hy(t);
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
const Gy = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Ic = {};
function qy(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Ic[o] || (Ic[o] = (Gy[o] || o) + "(")) + $t(a, _s[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + $t(r, _s.pathRotation) + ")"), t || "none";
}
const Ky = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Ko = (e, t) => $t(e.get(t)?.get(), Pt[t]), pl = (e, t, n, i) => {
  let r, s;
  if (Wt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => nn.indexOf(a) - nn.indexOf(l)));
    }
    t.get("transform") || (!ni(e) && !t.get("transformBox") && pl(e, t, "transformBox", new Ri("fill-box")), t.set("transform", new Ri("none"), () => {
      e.style.transform = qy(t);
    })), s = t.get("transform");
  } else Ky.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Ri(""), () => {
    const o = Ko(t, "originX") ?? "50%", a = Ko(t, "originY") ?? "50%", l = Ko(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : ol(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = $t(i.get(), Pt[n]);
  };
  return t.set(n, i, r, s);
}, Yy = (e) => ni(e) || hi(e), Bh = (e, t) => {
  if (Wt.has(t))
    return wh(e, t);
  const n = getComputedStyle(e), i = ol(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Xy = /* @__PURE__ */ hl(pl, {
  test: Yy,
  read: Bh
}), Qy = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Zy = nn.length;
function Jy(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < Zy; o++) {
    const a = nn[o], l = e[a];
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
      const u = $t(l, Pt[a]);
      if (!c) {
        r = !1;
        const d = Qy[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${$t(s, Pt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function ml(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Wt.has(l)) {
      o = !0;
      continue;
    } else if (th(l)) {
      r[l] = c;
      continue;
    } else {
      const u = $t(c, Pt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = Jy(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const ex = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, tx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function nx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? ex : tx;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const gl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function $h(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (ml(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of gl)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && nx(d, r, s, o, !1);
}
function ix(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const zc = (e, t, n, i, r = n) => {
  const s = ix(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = nr(r));
  const o = Pt[n] || Pt[r], a = s ? () => {
    e[r] = $t(i.get(), Pt[n]);
  } : () => {
    const l = $t(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function rx(e, t, n, i) {
  return ne.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Ri("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const ox = (e, t, n, i) => n.startsWith("path") ? rx(e, t, n, i) : n.startsWith("attr") ? zc(e, t, n, i, jh(n)) : (n in e.style ? pl : zc)(e, t, n, i), sx = (e, t) => Wt.has(t) ? Pt[t]?.default || 0 : gl.includes(t) ? Bh(e, t) : (t = jh(t), e.getAttribute(nr(t)) ?? e.getAttribute(t) ?? void 0), ax = /* @__PURE__ */ hl(ox, {
  test: hi,
  read: sx
});
function jh(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Wh({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function lx({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function cx(e, t) {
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
function Yo(e) {
  return e === void 0 || e === 1;
}
function na({ scale: e, scaleX: t, scaleY: n }) {
  return !Yo(e) || !Yo(t) || !Yo(n);
}
function gn(e) {
  return na(e) || _h(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function _h(e) {
  return Bc(e.x) || Bc(e.y);
}
function Bc(e) {
  return e && e !== "0%";
}
function so(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function $c(e, t, n, i, r) {
  return r !== void 0 && (e = so(e, r, i)), so(e, n, i) + t;
}
function ia(e, t = 0, n = 1, i, r) {
  e.min = $c(e.min, t, n, i, r), e.max = $c(e.max, t, n, i, r);
}
function Uh(e, { x: t, y: n }) {
  ia(e.x, t.translate, t.scale, t.originPoint), ia(e.y, n.translate, n.scale, n.originPoint);
}
const jc = 0.999999999999, Wc = 1.0000000000001;
function ux(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (At(e.x, -s.scroll.offset.x), At(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Uh(e, o)), i && gn(s.latestValues) && zr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < Wc && t.x > jc && (t.x = 1), t.y < Wc && t.y > jc && (t.y = 1);
}
function At(e, t) {
  e.min += t, e.max += t;
}
function _c(e, t, n, i, r = 0.5) {
  const s = se(e.min, e.max, r);
  ia(e, t, n, s, i);
}
function Uc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function zr(e, t, n) {
  const i = n ?? e;
  _c(e.x, Uc(t.x, i.x), t.scaleX, t.scale, t.originX), _c(e.y, Uc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function yl(e, t) {
  return Wh(cx(e.getBoundingClientRect(), t));
}
function dx(e, t, n) {
  const i = yl(e, n), { scroll: r } = t;
  return r && (At(i.x, r.offset.x), At(i.y, r.offset.y)), i;
}
const fx = {}, hx = (e) => hi(e) ? ax : Xy;
class px {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Oh;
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
    return yl(this.current);
  }
  getProps() {
    return fx;
  }
}
function mx(e, t, n, i) {
  if (i)
    return Ih((s) => i.getValue(s, null), t, n, i);
  const r = hx(e);
  return zh(r, e, t, n, new px(r, e));
}
const gx = /* @__PURE__ */ hl((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Ua(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: xl } = /* @__PURE__ */ Jf(queueMicrotask, !1), yt = {
  x: !1,
  y: !1
};
function Hh() {
  return yt.x || yt.y;
}
function yx(e) {
  return e === "x" || e === "y" ? yt[e] ? null : (yt[e] = !0, () => {
    yt[e] = !1;
  }) : yt.x || yt.y ? null : (yt.x = yt.y = !0, () => {
    yt.x = yt.y = !1;
  });
}
function Gh(e, t) {
  const n = fl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function xx(e) {
  return !(e.pointerType === "touch" || Hh());
}
function bx(e, t, n = {}) {
  const [i, r, s] = Gh(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", m);
    }, d = (x) => {
      c && (c(x), c = void 0), u();
    }, f = (x) => {
      a = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), l && (l = !1, d(x));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", f, r), window.addEventListener("pointercancel", f, r);
    }, m = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(x);
      }
    }, g = (x) => {
      if (!xx(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const qh = (e, t) => t ? e === t ? !0 : qh(e, t.parentElement) : !1, bl = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, wx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function vx(e) {
  return wx.has(e.tagName) || e.isContentEditable === !0;
}
const kx = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Mx(e) {
  return kx.has(e.tagName) || e.isContentEditable === !0;
}
const Br = /* @__PURE__ */ new WeakSet();
function Hc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Xo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Sx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Hc(() => {
    if (Br.has(n))
      return;
    Xo(n, "down");
    const r = Hc(() => {
      Xo(n, "up");
    }), s = () => Xo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Gc(e) {
  return bl(e) && !Hh();
}
const qc = /* @__PURE__ */ new WeakSet();
function Ax(e, t, n = {}) {
  const [i, r, s] = Gh(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!Gc(a) || qc.has(a))
      return;
    Br.add(l), n.stopPropagation && qc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), Br.has(l) && Br.delete(l), Gc(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || qh(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), ni(a) && (a.addEventListener("focus", (c) => Sx(c, r)), !vx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const $r = /* @__PURE__ */ new WeakMap();
let jr;
const Kh = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : hi(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Tx = /* @__PURE__ */ Kh("inline", "width", "offsetWidth"), Cx = /* @__PURE__ */ Kh("block", "height", "offsetHeight");
function Px({ target: e, borderBoxSize: t }) {
  $r.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Tx(e, t);
      },
      get height() {
        return Cx(e, t);
      }
    });
  });
}
function Nx(e) {
  e.forEach(Px);
}
function Ex() {
  typeof ResizeObserver > "u" || (jr = new ResizeObserver(Nx));
}
function Dx(e, t) {
  jr || Ex();
  const n = fl(e);
  return n.forEach((i) => {
    let r = $r.get(i);
    r || (r = /* @__PURE__ */ new Set(), $r.set(i, r)), r.add(t), jr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = $r.get(i);
      r?.delete(t), r?.size || jr?.unobserve(i);
    });
  };
}
const Wr = /* @__PURE__ */ new Set();
let Qn;
function Lx() {
  Qn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Wr.forEach((t) => t(e));
  }, window.addEventListener("resize", Qn);
}
function Rx(e) {
  return Wr.add(e), Qn || Lx(), () => {
    Wr.delete(e), !Wr.size && typeof Qn == "function" && (window.removeEventListener("resize", Qn), Qn = void 0);
  };
}
function Kc(e, t) {
  return typeof e == "function" ? Rx(e) : Dx(e, t);
}
function Vx(e) {
  return hi(e) && e.tagName === "svg";
}
function Ox(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = hh(r, s, o);
  return t ? a(i) : a;
}
const Yc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Zn = () => ({
  x: Yc(),
  y: Yc()
}), Xc = () => ({ min: 0, max: 0 }), Ce = () => ({
  x: Xc(),
  y: Xc()
}), Yh = /* @__PURE__ */ new WeakMap();
function So(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Wi(e) {
  return typeof e == "string" || Array.isArray(e);
}
const wl = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], ao = ["initial", ...wl];
function Ao(e) {
  if (So(e.animate))
    return !0;
  for (let t = 0; t < ao.length; t++)
    if (Wi(e[ao[t]]))
      return !0;
  return !1;
}
function Xh(e) {
  return !!(Ao(e) || e.variants);
}
function Fx(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ee(r))
      e.addValue(i, r);
    else if (Ee(s))
      e.addValue(i, Bt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Bt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const lo = { current: null }, vl = { current: !1 }, Ix = typeof window < "u";
function Qh() {
  if (vl.current = !0, !!Ix)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => lo.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      lo.current = !1;
}
const Qc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let co = {};
function Zh(e) {
  co = e;
}
function zx() {
  return co;
}
class Bx {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = rl, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = He.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ne.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Ao(n), this.isVariantNode = Xh(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in f) {
      const m = f[p];
      c[p] !== void 0 && Ee(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Yh.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (vl.current || Qh(), this.shouldReduceMotion = lo.current), process.env.NODE_ENV !== "production" && vo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), zt(this.notifyUpdate), zt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Zs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new Ch({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ nt(u)
      }), f = o(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = Wt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && ne.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in co) {
      const n = co[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Ce();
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
    for (let i = 0; i < Qc.length; i++) {
      const r = Qc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = Fx(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Bt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (_a(i) || Ha(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !st.test(i) && st.test(n) && (i = il(t, n))
    ), this.setBaseTarget(t, Ee(i) ? i.get() : i)), Ee(i) ? i.get() : i;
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
      const s = ll(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ee(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new no()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    xl.render(this.render);
  }
}
class Jh extends Bx {
  constructor() {
    super(...arguments), this.KeyframeResolver = Oh;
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
    Ee(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class rn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function ep(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Zc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Mi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (j.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Zc(e, t.target.x), i = Zc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, $x = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = st.parse(e);
    if (r.length > 5)
      return i;
    const s = st.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = se(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, ra = {
  borderRadius: {
    ...Mi,
    applyTo: [...ul]
  },
  borderTopLeftRadius: Mi,
  borderTopRightRadius: Mi,
  borderBottomLeftRadius: Mi,
  borderBottomRightRadius: Mi,
  boxShadow: $x
};
function tp(e, { layout: t, layoutId: n }) {
  return Wt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!ra[e] || e === "opacity");
}
function kl(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ee(i[o]) || r && Ee(r[o]) || tp(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function jx(e) {
  return window.getComputedStyle(e);
}
class Wx extends Jh {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = ep;
  }
  mount(t) {
    at(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Wt.has(n))
      return this.projection?.isProjecting ? Gs(n) : wh(t, n);
    {
      const i = jx(t), r = (th(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return yl(t, n);
  }
  build(t, n, i) {
    ml(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return kl(t, n, i);
  }
}
const np = /* @__PURE__ */ new Set([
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
]), ip = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function _x(e, t, n, i) {
  ep(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(np.has(r) ? r : nr(r), t.attrs[r]);
}
function rp(e, t, n) {
  const i = kl(e, t, n);
  for (const r in e)
    if (Ee(e[r]) || Ee(t[r])) {
      const s = nn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Ux extends Jh {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ce;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Wt.has(n)) {
      const i = bh(n);
      return i && i.default || 0;
    }
    if (gl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = np.has(n) ? n : nr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return rp(t, n, i);
  }
  build(t, n, i) {
    $h(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    _x(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = ip(t.tagName), super.mount(t);
  }
}
const Hx = ao.length;
function op(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? op(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Hx; n++) {
    const i = ao[n], r = e.props[i];
    (Wi(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function sp(e, t) {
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
const Gx = [...wl].reverse(), qx = wl.length;
function Kx(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Oy(e, n, i)));
}
function Yx(e) {
  let t = Kx(e), n = Jc(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = Tn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: p, transitionEnd: m, ...g } = f;
      u = { ...u, ...g, ...m };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = op(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let b = 0; b < qx; b++) {
      const w = Gx[b], v = n[w], k = u[w] !== void 0 ? u[w] : d[w], T = Wi(k), E = w === c ? v.isActive : null;
      E === !1 && (g = b);
      let C = k === d[w] && k !== u[w] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      So(k) || typeof k == "boolean")
        continue;
      if (w === "exit" && v.isActive && E !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = Xx(v.prevProp, k);
      let S = N || // If we're making this variant active, we want to always make it active
      w === c && v.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      b > g && T, A = !1;
      const V = Array.isArray(k) ? k : [k];
      let z = V.reduce(s(w), {});
      E === !1 && (z = {});
      const { prevResolvedValues: W = {} } = v, he = {
        ...W,
        ...z
      }, ae = (_) => {
        S = !0, p.has(_) && (A = !0, p.delete(_)), v.needsAnimating[_] = !0;
        const Z = e.getValue(_);
        Z && (Z.liveStyle = !1);
      };
      for (const _ in he) {
        const Z = z[_], re = W[_];
        if (m.hasOwnProperty(_))
          continue;
        let ze = !1;
        Js(Z) && Js(re) ? ze = !sp(Z, re) || N : ze = Z !== re, ze ? Z != null ? ae(_) : p.add(_) : Z !== void 0 && p.has(_) ? ae(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = z, v.isActive && (m = { ...m, ...z }), (i || r) && e.blockInitialAnimation && (S = !1);
      const B = C && N;
      S && (!B || A) && f.push(...V.map((_) => {
        const Z = { type: w };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: re } = e, ze = Tn(re, _);
          if (re.enteringChildren && ze) {
            const { delayChildren: Re } = ze.transition || {};
            Z.delay = Nh(re.enteringChildren, e, Re);
          }
        }
        return {
          animation: _,
          options: Z
        };
      }));
    }
    if (p.size) {
      const b = {};
      if (typeof u.initial != "boolean") {
        const w = Tn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        w && w.transition && (b.transition = w.transition);
      }
      p.forEach((w) => {
        const v = e.getBaseTarget(w), k = e.getValue(w);
        k && (k.liveStyle = !0), b[w] = v ?? null;
      }), f.push({ animation: b });
    }
    let x = !!f.length;
    return i && (u.initial === !1 || u.initial === u.animate) && !e.manuallyAnimateOnMount && (x = !1), i = !1, r = !1, x ? t(f) : Promise.resolve();
  }
  function l(c, u) {
    if (n[c].isActive === u)
      return Promise.resolve();
    e.variantChildren?.forEach((f) => f.animationState?.setActive(c, u)), n[c].isActive = u;
    const d = a(c);
    for (const f in n)
      n[f].protectedKeys = {};
    return d;
  }
  return {
    animateChanges: a,
    setActive: l,
    setAnimateFunction: o,
    getState: () => n,
    reset: () => {
      n = Jc(), r = !0;
    }
  };
}
function Xx(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !sp(t, e) : !1;
}
function fn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Jc() {
  return {
    animate: fn(!0),
    whileInView: fn(),
    whileHover: fn(),
    whileTap: fn(),
    whileDrag: fn(),
    whileFocus: fn(),
    exit: fn()
  };
}
function oa(e, t) {
  e.min = t.min, e.max = t.max;
}
function gt(e, t) {
  oa(e.x, t.x), oa(e.y, t.y);
}
function eu(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const ap = 1e-4, Qx = 1 - ap, Zx = 1 + ap, lp = 0.01, Jx = 0 - lp, eb = 0 + lp;
function Ke(e) {
  return e.max - e.min;
}
function tb(e, t, n) {
  return Math.abs(e - t) <= n;
}
function tu(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = se(t.min, t.max, e.origin), e.scale = Ke(n) / Ke(t), e.translate = se(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Qx && e.scale <= Zx || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Jx && e.translate <= eb || isNaN(e.translate)) && (e.translate = 0);
}
function Vi(e, t, n, i) {
  tu(e.x, t.x, n.x, i ? i.originX : void 0), tu(e.y, t.y, n.y, i ? i.originY : void 0);
}
function nu(e, t, n, i = 0) {
  const r = i ? se(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ke(t);
}
function nb(e, t, n, i) {
  nu(e.x, t.x, n.x, i?.x), nu(e.y, t.y, n.y, i?.y);
}
function iu(e, t, n, i = 0) {
  const r = i ? se(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ke(t);
}
function uo(e, t, n, i) {
  iu(e.x, t.x, n.x, i?.x), iu(e.y, t.y, n.y, i?.y);
}
function ru(e, t, n, i, r) {
  return e -= t, e = so(e, 1 / n, i), r !== void 0 && (e = so(e, 1 / r, i)), e;
}
function ib(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Ct.test(t) && (t = parseFloat(t), t = se(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = se(s.min, s.max, i);
  e === s && (a -= t), e.min = ru(e.min, t, n, a, r), e.max = ru(e.max, t, n, a, r);
}
function ou(e, t, [n, i, r], s, o) {
  ib(e, t[n], t[i], t[r], t.scale, s, o);
}
const rb = ["x", "scaleX", "originX"], ob = ["y", "scaleY", "originY"];
function su(e, t, n, i) {
  ou(e.x, t, rb, n ? n.x : void 0, i ? i.x : void 0), ou(e.y, t, ob, n ? n.y : void 0, i ? i.y : void 0);
}
function au(e) {
  return e.translate === 0 && e.scale === 1;
}
function cp(e) {
  return au(e.x) && au(e.y);
}
function lu(e, t) {
  return e.min === t.min && e.max === t.max;
}
function sb(e, t) {
  return lu(e.x, t.x) && lu(e.y, t.y);
}
function cu(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function up(e, t) {
  return cu(e.x, t.x) && cu(e.y, t.y);
}
function uu(e) {
  return Ke(e.x) / Ke(e.y);
}
function du(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function St(e) {
  return [e("x"), e("y")];
}
function ab(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const lb = ul.length, fu = (e) => typeof e == "string" ? parseFloat(e) : e, hu = (e) => typeof e == "number" || j.test(e);
function cb(e, t, n, i, r, s) {
  r ? (e.opacity = se(0, n.opacity ?? 1, ub(i)), e.opacityExit = se(t.opacity ?? 1, 0, db(i))) : s && (e.opacity = se(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < lb; o++) {
    const a = ul[o];
    let l = pu(t, a), c = pu(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || hu(l) === hu(c) ? (e[a] = Math.max(se(fu(l), fu(c), i), 0), (Ct.test(c) || Ct.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = se(t.rotate || 0, n.rotate || 0, i));
}
function pu(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const ub = /* @__PURE__ */ dp(0, 0.5, qf), db = /* @__PURE__ */ dp(0.5, 0.95, wt);
function dp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ ai(e, t, i));
}
function fp(e, t, n) {
  const i = Ee(e) ? e : Bt(e);
  return i.start(Mo("", i, t, n)), i.animation;
}
function _i(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const fb = (e, t) => e.depth - t.depth;
class hb {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Wa(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Nn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(fb), this.isDirty = !1, this.children.forEach(t);
  }
}
function pb(e, t) {
  const n = He.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (zt(i), e(s - t));
  };
  return ne.setup(i, !0), () => zt(i);
}
function _r(e) {
  return Ee(e) ? e.get() : e;
}
class mb {
  constructor() {
    this.members = [];
  }
  add(t) {
    Wa(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Nn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Nn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Ur = {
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
}, Qo = ["", "X", "Y", "Z"], gb = 1e3;
let yb = 0;
function Zo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function hp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Rh(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ne, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && hp(i);
}
function pp({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = yb++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(wb), this.nodes.forEach(Tb), this.nodes.forEach(Cb), this.nodes.forEach(vb);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new hb());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new no()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = hi(o) && !Vx(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ne.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = pb(f, 250), Ur.hasAnimatedSinceResize && (Ur.hasAnimatedSinceResize = !1, this.nodes.forEach(yu)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Lb, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !up(this.targetLayout, p), w = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || w || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...al(m, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, w, v.path);
        } else
          d || yu(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), zt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Pb), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && hp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Mb), this.nodes.forEach(mu);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(gu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Sb), this.nodes.forEach(Ab), this.nodes.forEach(xb), this.nodes.forEach(bb)) : this.nodes.forEach(gu), this.clearAllSnapshots();
      const a = He.now();
      Pe.delta = kt(0, 1e3 / 60, a - Pe.timestamp), Pe.timestamp = a, Pe.isProcessing = !0, Wo.update.process(Pe), Wo.preRender.process(Pe), Wo.render.process(Pe), Pe.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, xl.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(kb), this.sharedNodes.forEach(Nb);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ne.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ne.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ke(this.snapshot.measuredBox.x) && !Ke(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Ce()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !cp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || gn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Rb(l), {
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
        return Ce();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Vb))) {
        const { scroll: c } = this.root;
        c && (At(a.x, c.offset.x), At(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Ce();
      if (gt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && gt(a, o), At(a.x, u.offset.x), At(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Ce();
      gt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (At(c.x, -d.scroll.offset.x), At(c.y, -d.scroll.offset.y)), gn(d.latestValues) && zr(c, d.latestValues, d.layout?.layoutBox);
      }
      return gn(this.latestValues) && zr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Ce();
      gt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!gn(c.latestValues))
          continue;
        let u;
        c.instance && (na(c.latestValues) && c.updateSnapshot(), u = Ce(), gt(u, c.measurePageBox())), su(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return gn(this.latestValues) && su(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Pe.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Pe.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ce(), this.targetWithTransforms = Ce()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), nb(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : gt(this.target, this.layout.layoutBox), Uh(this.target, this.targetDelta)) : gt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || na(this.parent.latestValues) || _h(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ce(), this.relativeTargetOrigin = Ce(), uo(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), gt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Pe.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      gt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      ux(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Ce());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (eu(this.prevProjectionDelta.x, this.projectionDelta.x), eu(this.prevProjectionDelta.y, this.projectionDelta.y)), Vi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !du(this.projectionDelta.x, this.prevProjectionDelta.x) || !du(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Zn(), this.projectionDelta = Zn(), this.projectionDeltaWithTransform = Zn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = Zn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Ce(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = m !== g, b = this.getStack(), w = !b || b.members.length <= 1, v = !!(x && !w && this.options.crossfade === !0 && !this.path.some(Db));
      this.animationProgress = 0;
      let k;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, N = T?.(C);
        N ? (f.x.translate = N.x, f.x.scale = se(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = N.y, f.y.scale = se(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (xu(f.x, o.x, C), xu(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (uo(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Eb(this.relativeTarget, this.relativeTargetOrigin, p, C), k && sb(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Ce()), gt(k, this.relativeTarget)), x && (this.animationValues = d, cb(d, u, this.latestValues, C, v, w)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (zt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ne.update(() => {
        Ur.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Bt(0)), this.motionValue.jump(0, !1), this.currentAnimation = fp(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), F1(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(gb), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && mp(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Ce();
          const d = Ke(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = Ke(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        gt(a, u), zr(a, c), Vi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new mb()), this.sharedNodes.get(o).add(a);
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
      l.z && Zo("z", o, c, this.animationValues);
      for (let u = 0; u < Qo.length; u++)
        Zo(`rotate${Qo[u]}`, o, c, this.animationValues), Zo(`skew${Qo[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = _r(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = _r(a?.pointerEvents) || ""), this.hasProjected && !gn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = ab(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in ra) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: b } = ra[m], w = d === "none" ? u[m] : g(u[m], c);
        if (x) {
          const v = x.length;
          for (let k = 0; k < v; k++)
            o[x[k]] = w;
        } else
          b ? this.options.visualElement.renderState.vars[m] = w : o[m] = w;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? _r(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(mu), this.root.sharedNodes.clear();
    }
  };
}
function xb(e) {
  e.updateLayout();
}
function bb(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      St((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = Ke(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      oa(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else mp(r, t.layoutBox, n) && St((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = Ke(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = Zn();
    Vi(o, n, t.layoutBox);
    const a = Zn();
    s ? Vi(a, e.applyTransform(i, !0), t.measuredBox) : Vi(a, n, t.layoutBox);
    const l = !cp(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = Ce();
          uo(m, t.layoutBox, d.layoutBox, p);
          const g = Ce();
          uo(g, n, f.layoutBox, p), up(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function wb(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function vb(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function kb(e) {
  e.clearSnapshot();
}
function mu(e) {
  e.clearMeasurements();
}
function Mb(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function gu(e) {
  e.isLayoutDirty = !1;
}
function Sb(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Ab(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function yu(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Tb(e) {
  e.resolveTargetDelta();
}
function Cb(e) {
  e.calcProjection();
}
function Pb(e) {
  e.resetSkewAndRotation();
}
function Nb(e) {
  e.removeLeadSnapshot();
}
function xu(e, t, n) {
  e.translate = se(t.translate, 0, n), e.scale = se(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function bu(e, t, n, i) {
  e.min = se(t.min, n.min, i), e.max = se(t.max, n.max, i);
}
function Eb(e, t, n, i) {
  bu(e.x, t.x, n.x, i), bu(e.y, t.y, n.y, i);
}
function Db(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Lb = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, wu = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), vu = wu("applewebkit/") && !wu("chrome/") ? Math.round : wt;
function ku(e) {
  e.min = vu(e.min), e.max = vu(e.max);
}
function Rb(e) {
  ku(e.x), ku(e.y);
}
function mp(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !tb(uu(t), uu(n), 0.2);
}
function Vb(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Ob = pp({
  attachResizeListener: (e, t) => _i(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Jo = {
  current: void 0
}, gp = pp({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Jo.current) {
      const e = new Ob({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Jo.current = e;
    }
    return Jo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), To = jt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Mu(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Fb(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Mu(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Mu(e[r], null);
        }
      };
  };
}
function Ib(...e) {
  return wo.useCallback(Fb(...e), e);
}
class zb extends wo.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (ni(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = ni(i) && i.offsetWidth || 0, s = ni(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Bb({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = pt(), a = O(null), l = O({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ke(To), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Ib(a, u);
  return Pa(() => {
    const { width: f, height: p, top: m, left: g, right: x, bottom: b, direction: w } = l.current;
    if (t || s === !1 || !a.current || !f || !p)
      return;
    const v = w === "rtl", k = n === "left" ? v ? `right: ${x}` : `left: ${g}` : v ? `left: ${g}` : `right: ${x}`, T = i === "bottom" ? `bottom: ${b}` : `top: ${m}`;
    a.current.dataset.motionPopId = o;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${p}px !important;
            ${k}px !important;
            ${T}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(E) && C.removeChild(E);
    };
  }, [t]), h(zb, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : wo.cloneElement(e, { ref: d }) });
}
const $b = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Qi(jb), d = pt(), f = O(n), p = O(i);
  zi(() => {
    f.current = n, p.current = i;
  });
  let m = !0, g = vt(() => (m = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (x) => {
      u.set(x, !0);
      for (const b of u.values())
        if (!b)
          return;
      i && i();
    },
    register: (x) => (u.set(x, !1), () => {
      u.delete(x), !f.current && !u.size && p.current?.();
    })
  }), [n, u, i]);
  return s && m && (g = { ...g }), vt(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), wo.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Bb, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(Zi.Provider, { value: g, children: e });
};
function jb() {
  return /* @__PURE__ */ new Map();
}
function Ml(e = !0) {
  const t = ke(Zi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = pt();
  I(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = ve(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function Wb() {
  return _b(ke(Zi));
}
function _b(e) {
  return e === null ? !0 : e.isPresent;
}
const wr = (e) => e.key || "";
function Su(e) {
  const t = [];
  return Og.forEach(e, (n) => {
    Fg(n) && t.push(n);
  }), t;
}
const Ye = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Ml(o), f = vt(() => Su(e), [e]), p = o && !u ? [] : f.map(wr), m = O(!0), g = O(f), x = Qi(() => /* @__PURE__ */ new Map()), b = O(/* @__PURE__ */ new Set()), [w, v] = F(f), [k, T] = F(f);
  zi(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), zi(() => {
    m.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const S = wr(k[N]);
      p.includes(S) ? (x.delete(S), b.current.delete(S)) : x.get(S) !== !0 && x.set(S, !1);
    }
  }, [k, p.length, p.join("-")]);
  const E = [];
  if (f !== w) {
    let N = [...f], S = 0;
    for (const A of k) {
      const V = p.indexOf(wr(A));
      V === -1 ? (N.splice(S++, 0, A), E.push(A)) : S = V + E.length + 1;
    }
    return s === "wait" && E.length && (N = E), T(Su(N)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = ke(ja);
  return h(q, { children: k.map((N) => {
    const S = wr(N), A = o && !u ? !1 : f === k || p.includes(S), V = () => {
      if (b.current.has(S))
        return;
      if (x.has(S))
        b.current.add(S), x.set(S, !0);
      else
        return;
      let z = !0;
      x.forEach((W) => {
        W || (z = !1);
      }), z && (C?.(), T(g.current), o && d?.(), i && i());
    };
    return h($b, { isPresent: A, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: A ? void 0 : V, anchorX: a, anchorY: l, children: N }, S);
  }) });
}, yp = jt({ strict: !1 }), Au = {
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
let Tu = !1;
function Ub() {
  if (Tu)
    return;
  const e = {};
  for (const t in Au)
    e[t] = {
      isEnabled: (n) => Au[t].some((i) => !!n[i])
    };
  Zh(e), Tu = !0;
}
function xp() {
  return Ub(), zx();
}
function Hb(e) {
  const t = xp();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Zh(t);
}
const Co = /* @__PURE__ */ jt({});
function Gb(e, t) {
  if (Ao(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Wi(n) ? n : void 0,
      animate: Wi(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function qb(e) {
  const { initial: t, animate: n } = Gb(e, ke(Co));
  return vt(() => ({ initial: t, animate: n }), [Cu(t), Cu(n)]);
}
function Cu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Sl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function bp(e, t, n) {
  for (const i in t)
    !Ee(t[i]) && !tp(i, n) && (e[i] = t[i]);
}
function Kb({ transformTemplate: e }, t) {
  return vt(() => {
    const n = Sl();
    return ml(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Yb(e, t) {
  const n = e.style || {}, i = {};
  return bp(i, n, e), Object.assign(i, Kb(e, t)), i;
}
function Xb(e, t) {
  const n = {}, i = Yb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const wp = () => ({
  ...Sl(),
  attrs: {}
});
function Qb(e, t, n, i) {
  const r = vt(() => {
    const s = wp();
    return $h(s, t, ip(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    bp(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const Zb = /* @__PURE__ */ new Set([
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
function fo(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Zb.has(e);
}
function Jb(e, t) {
  return e.startsWith("on") ? !fo(e) : t?.(e) ?? !fo(e);
}
function ew(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ee(e[s]) || (Jb(s, i) || n === !0 && fo(s) || !t && !fo(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const tw = [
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
function Al(e) {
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
      !!(tw.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function nw(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Al(e) ? Qb : Xb)(t, i, r, e), u = ew(t, typeof e == "string", s, a), d = e !== Na ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = vt(() => Ee(f) ? f.get() : f, [f]);
  return Ig(e, {
    ...d,
    children: p
  });
}
function iw({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: rw(n, i, r, e),
    renderState: t()
  };
}
function rw(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = _r(s[f]);
  let { initial: o, animate: a } = e;
  const l = Ao(e), c = Xh(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !So(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = ll(e, f[p]);
      if (m) {
        const { transitionEnd: g, transition: x, ...b } = m;
        for (const w in b) {
          let v = b[w];
          if (Array.isArray(v)) {
            const k = u ? v.length - 1 : 0;
            v = v[k];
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
const vp = (e) => (t, n) => {
  const i = ke(Co), r = ke(Zi), s = () => iw(e, t, i, r);
  return n ? s() : Qi(s);
}, ow = /* @__PURE__ */ vp({
  scrapeMotionValuesFromProps: kl,
  createRenderState: Sl
}), sw = /* @__PURE__ */ vp({
  scrapeMotionValuesFromProps: rp,
  createRenderState: wp
}), aw = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function lw(e, t, n) {
  const i = O(n);
  Pa(() => {
    i.current = n;
  });
  const r = O(null);
  return ve((s) => {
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
const kp = jt({});
function Wn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function cw(e, t, n, i, r, s) {
  const { visualElement: o } = ke(Co), a = ke(yp), l = ke(Zi), c = ke(To), u = c.reducedMotion, d = c.skipAnimations, f = O(null), p = O(!1);
  i = i || a.renderer, !f.current && i && (f.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: s
  }), p.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const m = f.current, g = ke(kp);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && uw(f.current, n, r, g);
  const x = O(!1);
  Pa(() => {
    m && x.current && m.update(n, l);
  });
  const b = n[Lh], w = O(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return zi(() => {
    p.current = !0, m && (x.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), w.current && m.animationState && m.animationState.animateChanges());
  }), I(() => {
    m && (!w.current && m.animationState && m.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), w.current = !1), m.enteringChildren = void 0);
  }), m;
}
function uw(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Mp(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && Wn(a),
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
function Mp(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Mp(e.parent);
}
function es(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Hb(i);
  const s = n ? n === "svg" : Al(e), o = s ? sw : ow;
  function a(c, u) {
    let d;
    const f = {
      ...ke(To),
      ...c,
      layoutId: dw(c)
    }, { isStatic: p, isValidProp: m } = f, g = qb(c), x = o(c, p);
    if (!p && typeof window < "u") {
      fw(f, i);
      const b = hw(f);
      d = b.MeasureLayout, g.visualElement = cw(e, x, f, r, b.ProjectionNode, s);
    }
    return M(Co.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, nw(e, c, lw(x, g.visualElement, u), x, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ea(a);
  return l[aw] = e, l;
}
function dw({ layoutId: e }) {
  const t = ke(ja).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function fw(e, t) {
  const n = ke(yp).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Ln(!1, i, "lazy-strict-mode") : at(!1, i, "lazy-strict-mode");
  }
}
function hw(e) {
  const t = xp(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function pw(e, t) {
  if (typeof Proxy > "u")
    return es;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => es(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && vo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, es(o, void 0, e, t)), n.get(o))
  });
}
const mw = (e, t) => t.isSVG ?? Al(e) ? new Ux(t) : new Wx(t, {
  allowProjection: e !== Na
});
class gw extends rn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Yx(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    So(t) && (this.unmountControls = t.subscribe(this.node));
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
let yw = 0;
class xw extends rn {
  constructor() {
    super(...arguments), this.id = yw++, this.isExitComplete = !1;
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
          const a = Tn(this.node, s, o);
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
const bw = {
  animation: {
    Feature: gw
  },
  exit: {
    Feature: xw
  }
};
function ir(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const ww = (e) => (t) => bl(t) && e(t, ir(t));
function Oi(e, t, n, i) {
  return _i(e, t, ww(n), i);
}
const Sp = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Pu = (e, t) => Math.abs(e - t);
function vw(e, t) {
  const n = Pu(e.x, t.x), i = Pu(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Nu = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Ap {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = vr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = ts(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = vw(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = m, { timestamp: w } = Pe;
      this.history.push({ ...b, timestamp: w });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = vr(g, this.transformPagePoint), ne.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ts(m.type === "pointercancel" ? this.lastMoveEventInfo : vr(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(m, v), b && b(m, v);
    }, !bl(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = ir(t), c = vr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = Pe;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, ts(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Ji(Oi(this.contextWindow, "pointermove", this.handlePointerMove, p), Oi(this.contextWindow, "pointerup", this.handlePointerUp, p), Oi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Nu.has(i.overflowX) || Nu.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), ne.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), zt(this.updatePoint);
  }
}
function vr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Eu(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ts({ point: e }, t) {
  return {
    point: e,
    delta: Eu(e, Tp(t)),
    offset: Eu(e, kw(t)),
    velocity: Mw(t, 0.1)
  };
}
function kw(e) {
  return e[0];
}
function Tp(e) {
  return e[e.length - 1];
}
function Mw(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Tp(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ nt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ nt(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ ot(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function Sw(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? se(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? se(n, e, i.max) : Math.min(e, n)), e;
}
function Du(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Aw(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Du(e.x, n, r),
    y: Du(e.y, t, i)
  };
}
function Lu(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Tw(e, t) {
  return {
    x: Lu(e.x, t.x),
    y: Lu(e.y, t.y)
  };
}
function Cw(e, t) {
  let n = 0.5;
  const i = Ke(e), r = Ke(t);
  return r > i ? n = /* @__PURE__ */ ai(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ ai(e.min, e.max - r, t.min)), kt(0, 1, n);
}
function Pw(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const sa = 0.35;
function Nw(e = sa) {
  return e === !1 ? e = 0 : e === !0 && (e = sa), {
    x: Ru(e, "left", "right"),
    y: Ru(e, "top", "bottom")
  };
}
function Ru(e, t, n) {
  return {
    min: Vu(e, t),
    max: Vu(e, n)
  };
}
function Vu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Ew = /* @__PURE__ */ new WeakMap();
class Dw {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Ce(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(ir(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = yx(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), St((b) => {
        let w = this.getAxisMotionValue(b).get() || 0;
        if (Ct.test(w)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[b];
            k && (w = Ke(k) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[b] = w;
      }), g && ne.update(() => g(d, f), !1, !0), ea(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = Rw(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, b), this.updateAxis("y", f.point, b), this.visualElement.render(), x && ne.update(() => x(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Ap(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Sp(this.visualElement),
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
    a && ne.postRender(() => a(i, r));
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
    if (!i || !kr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Sw(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Wn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Aw(i.layoutBox, t) : this.constraints = !1, this.elastic = Nw(n), r !== this.constraints && !Wn(t) && i && this.constraints && !this.hasMutatedConstraints && St((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Pw(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Wn(t))
      return !1;
    const i = t.current;
    at(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = dx(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Tw(r.layout.layoutBox, s);
    if (n) {
      const a = n(lx(o));
      this.hasMutatedConstraints = !!a, a && (o = Wh(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = St((u) => {
      if (!kr(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (o === !0 || o === u) && (d = { min: 0, max: 0 });
      const f = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: f,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...d
      };
      return this.startAxisValueAnimation(u, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return ea(this.visualElement, t), i.start(Mo(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    St((t) => this.getAxisMotionValue(t).stop());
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
    St((n) => {
      const { drag: i } = this.getProps();
      if (!kr(n, i, this.currentDirection))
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
    if (!Wn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    St((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Cw({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), St((o) => {
      if (!kr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(se(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Ew.set(this.visualElement, this);
    const t = this.visualElement.current, n = Oi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && Mx(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Wn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Lw(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ne.read(r);
    const a = _i(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (St((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = sa, dragMomentum: a = !0 } = t;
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
function Ou(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Lw(e, t, n) {
  const i = Kc(e, Ou(n)), r = Kc(t, Ou(n));
  return () => {
    i(), r();
  };
}
function kr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Rw(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Vw extends rn {
  constructor(t) {
    super(t), this.removeGroupControls = wt, this.removeListeners = wt, this.controls = new Dw(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || wt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const ns = (e) => (t, n) => {
  e && ne.update(() => e(t, n), !1, !0);
};
class Ow extends rn {
  constructor() {
    super(...arguments), this.removePointerDownListener = wt;
  }
  onPointerDown(t) {
    this.session = new Ap(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Sp(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: ns(t),
      onStart: ns(n),
      onMove: ns(i),
      onEnd: (s, o) => {
        delete this.session, r && ne.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Oi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let is = !1;
class Fw extends zg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), is && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Ur.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), is = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ne.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), xl.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    is = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Cp(e) {
  const [t, n] = Ml(), i = ke(ja);
  return h(Fw, { ...e, layoutGroup: i, switchLayoutGroup: ke(kp), isPresent: t, safeToRemove: n });
}
const Iw = {
  pan: {
    Feature: Ow
  },
  drag: {
    Feature: Vw,
    ProjectionNode: gp,
    MeasureLayout: Cp
  }
};
function Fu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ne.postRender(() => s(t, ir(t)));
}
class zw extends rn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = bx(t, (n, i) => (Fu(this.node, i, "Start"), (r) => Fu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Bw extends rn {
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
    this.unmount = Ji(_i(this.node.current, "focus", () => this.onFocus()), _i(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Iu(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ne.postRender(() => s(t, ir(t)));
}
class $w extends rn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Ax(t, (r, s) => (Iu(this.node, s, "Start"), (o, { success: a }) => Iu(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const aa = /* @__PURE__ */ new WeakMap(), rs = /* @__PURE__ */ new WeakMap(), jw = (e) => {
  const t = aa.get(e.target);
  t && t(e);
}, Ww = (e) => {
  e.forEach(jw);
};
function _w({ root: e, ...t }) {
  const n = e || document;
  rs.has(n) || rs.set(n, {});
  const i = rs.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Ww, { root: e, ...t })), i[r];
}
function Uw(e, t, n) {
  const i = _w(t);
  return aa.set(e, n), i.observe(e), () => {
    aa.delete(e), i.unobserve(e);
  };
}
const Hw = {
  some: 0,
  all: 1
};
class Gw extends rn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Hw[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = Uw(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(qw(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function qw({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Kw = {
  inView: {
    Feature: Gw
  },
  tap: {
    Feature: $w
  },
  focus: {
    Feature: Bw
  },
  hover: {
    Feature: zw
  }
}, Yw = {
  layout: {
    ProjectionNode: gp,
    MeasureLayout: Cp
  }
}, Xw = {
  ...bw,
  ...Kw,
  ...Iw,
  ...Yw
}, Qw = /* @__PURE__ */ pw(Xw, mw);
function ho(e) {
  const t = Qi(() => Bt(e)), { isStatic: n } = ke(To);
  if (n) {
    const [, i] = F(e);
    I(() => t.on("change", i), []);
  }
  return t;
}
function Pp(e, t) {
  const n = ho(t()), i = () => n.set(t());
  return i(), zi(() => {
    const r = () => ne.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), zt(i);
    };
  }), n;
}
function Zw(e) {
  Li.current = [], e();
  const t = Pp(Li.current, e);
  return Li.current = void 0, t;
}
function Hr(e, t, n, i) {
  if (typeof e == "function")
    return Zw(e);
  const s = typeof t == "function" ? t : Ox(t, n, i), o = Array.isArray(e) ? zu(e, s) : zu([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function zu(e, t) {
  const n = Qi(() => []);
  return Pp(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function be() {
  !vl.current && Qh();
  const [e] = F(lo.current);
  return process.env.NODE_ENV !== "production" && vo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Tl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Np(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Tl(t) ? fl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Jw(e, t, n) {
  return e * (t + 1) + n * t;
}
function Bu(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function e2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Nn(e, r), i--);
  }
}
function t2(e, t, n, i, r, s) {
  e2(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: se(r, s, i[o]),
      easing: /* @__PURE__ */ Qf(n, o)
    });
}
function n2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function i2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const r2 = "easeInOut", os = 20;
function o2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Bu(d, m.at, u, c));
      continue;
    }
    let [g, x, b = {}] = m;
    b.at !== void 0 && (d = Bu(d, b.at, u, c));
    let w = 0;
    const v = (k, T, E, C = 0, N = 0) => {
      const S = s2(k), { delay: A = 0, times: V = mh(S), type: z = t.type || "keyframes", repeat: W, repeatType: he, repeatDelay: ae = 0, ...B } = T;
      let { ease: H = t.ease || "easeOut", duration: _ } = T;
      const Z = typeof A == "function" ? A(C, N) : A, re = S.length, ze = sl(z) ? z : r?.[z || "keyframes"];
      if (re <= 2 && ze) {
        let Lt = 100;
        if (re === 2 && c2(S)) {
          const Ht = S[1] - S[0];
          Lt = Math.abs(Ht);
        }
        const Mt = {
          ...t,
          ...B
        };
        _ !== void 0 && (Mt.duration = /* @__PURE__ */ nt(_));
        const on = uh(Mt, Lt, ze);
        H = on.ease, _ = on.duration;
      }
      _ ?? (_ = s);
      const Re = d + Z;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const Ut = V.length - S.length;
      if (Ut > 0 && ph(V, Ut), S.length === 1 && S.unshift(null), W && Ln(W < os, `Sequence segments can't repeat ${W} times — ignoring repeat option. Use a value below ${os} or apply repeat at the sequence level instead.`), W && W < os) {
        const Lt = _ > 0 ? ae / _ : 0;
        _ = Jw(_, W, ae);
        const Mt = [...S], on = [...V];
        H = Array.isArray(H) ? [...H] : [H];
        const Ht = [...H], sn = he === "reverse" || he === "mirror";
        let ur = Mt, dr = Ht;
        sn && (ur = [...Mt].reverse(), he === "reverse" && (dr = [...Ht].reverse().map((mt) => typeof mt == "function" ? /* @__PURE__ */ Ga(mt) : mt)));
        for (let mt = 0; mt < W; mt++) {
          const Vn = sn && mt % 2 === 0, On = Vn ? ur : Mt, fr = Vn ? dr : Ht, hr = (mt + 1) * (1 + Lt);
          Lt > 0 && (S.push(S[S.length - 1]), V.push(hr), H.push("linear")), S.push(...On);
          for (let Gt = 0; Gt < On.length; Gt++)
            V.push(on[Gt] + hr), H.push(Gt === 0 ? "linear" : /* @__PURE__ */ Qf(fr, Gt - 1));
        }
        n2(V, W, Lt);
      }
      const yi = Re + _;
      t2(E, S, H, V, Re, yi), w = Math.max(Z + _, w), f = Math.max(yi, f);
    };
    if (Ee(g)) {
      const k = $u(g, a);
      v(x, b, ju("default", k));
    } else {
      const k = Np(g, x, i, l), T = k.length;
      for (let E = 0; E < T; E++) {
        x = x, b = b;
        const C = k[E], N = $u(C, a);
        for (const S in x)
          v(x[S], a2(b, S), ju(S, N), E, T);
      }
    }
    u = d, d += w;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const x = p[g];
      x.sort(i2);
      const b = [], w = [], v = [];
      for (let C = 0; C < x.length; C++) {
        const { at: N, value: S, easing: A } = x[C];
        b.push(S), w.push(/* @__PURE__ */ ai(0, f, N)), v.push(A || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), b.unshift(b[0]), v.unshift(r2)), w[w.length - 1] !== 1 && (w.push(1), b.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(m);
      k.keyframes[g] = b;
      const { type: T, ...E } = t;
      k.transition[g] = {
        ...E,
        duration: f,
        ease: v,
        times: w,
        ...n
      };
    }
  }), o;
}
function $u(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function ju(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function s2(e) {
  return Array.isArray(e) ? e : [e];
}
function a2(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const l2 = (e) => typeof e == "number", c2 = (e) => e.every(l2);
function u2(e, t) {
  return Ee(e) || typeof e == "number" || typeof e == "string" && !Tl(t);
}
function Ep(e, t, n, i) {
  const r = [];
  if (u2(e, t))
    r.push(fp(e, Tl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Np(e, t, i), o = s.length;
    at(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...mx(l, t, c, Yh.get(l))) : r.push(...zh(_y(l) ?? gx, l, t, c));
    }
  }
  return r;
}
function d2(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Bt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return o2(r, t, n, { spring: ji }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Ep(l, o, a));
  }), i;
}
function f2(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function h2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), f2(s)) {
      const { onComplete: f, ...p } = o || {};
      typeof f == "function" && (c = f), l = d2(s, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = Ep(s, o, { ...u, ...p }, t);
    }
    const d = new my(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      Nn(t.animations, d);
    })), d;
  }
  return r;
}
const ii = Object.assign(h2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Wy,
  removeEffect: Fh
}), K = Qw;
function Cl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function IS(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Dp(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function pi(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Dp(t);
}
function Lp(e, t = Date.now()) {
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
function Po(e, t = !1) {
  if (e < 0) return `-${Po(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function p2(e, t, n = 1) {
  return t === "in" ? `${Po(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function Rp(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Po(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function zS(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function rt(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const m2 = typeof window > "u" ? I : Ge, g2 = ce.out;
function Pl(e) {
  const t = O(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = O(e);
  l.current !== e && (l.current = e, o && a(!1)), m2(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const p = u.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (d(), s(!0), typeof ResizeObserver > "u") return;
    const f = new ResizeObserver(d);
    return f.observe(u), () => f.disconnect();
  }, []);
  const c = be();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: g2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const y2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function po(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function x2({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  I(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: pi(r) });
}
function Vp({ open: e }) {
  const t = be() === !0;
  return /* @__PURE__ */ h(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: ce.out },
      children: /* @__PURE__ */ h(J, { name: "chevron-down" })
    }
  );
}
function Op({ open: e, id: t, className: n, children: i }) {
  const r = Pl(e);
  return /* @__PURE__ */ h(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function b2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(po(e, Date.now()))} seconds`;
  const n = po(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Fp({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  I(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = pt(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ M(
      "button",
      {
        type: "button",
        onClick: c ? () => i((u) => !u) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: G(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(J, { name: y2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(x2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: pi(po(e, Date.now())) }),
          c ? /* @__PURE__ */ h(Vp, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: b2(e) })
        ]
      }
    ),
    /* @__PURE__ */ M(Op, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ h("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ h("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ h("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ h("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function w2(e) {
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
function v2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = pt();
  I(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + po(a, Date.now()), 0);
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ M(
      "button",
      {
        type: "button",
        onClick: () => i((o) => !o),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(J, { name: "dots" }) }),
          /* @__PURE__ */ M("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ M("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            pi(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(Vp, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(Op, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(Fp, { step: o }, o.id)) })
  ] });
}
function k2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: w2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(v2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(Fp, { step: n.step }, n.step.id)
  ) });
}
function M2({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ M("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ M("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(J, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ M("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(J, { name: "xmark" }) }),
      /* @__PURE__ */ M("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ M("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: G("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(J, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function S2({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return I(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: pi(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function BS({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Cl(e.revision) : null,
    n ? /* @__PURE__ */ h(S2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Dp(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(J, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(J, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ M("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(k2, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(M2, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function Wu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Ui = Eo(/[A-Za-z]/), Nl = Eo(/[\dA-Za-z]/);
function A2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Jn(e) {
  return e !== null && e < -2;
}
function it(e) {
  return e !== null && (e < 0 || e === 32);
}
function Vt(e) {
  return e === -2 || e === -1 || e === 32;
}
const No = Eo(new RegExp("\\p{P}|\\p{S}", "u")), En = Eo(/\s/);
function Eo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function T2(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Do = (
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
      return E2;
    if (typeof e == "function")
      return Lo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? C2(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        P2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return N2(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function C2(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Do(e[n]);
  return Lo(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function P2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Lo(n);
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
function N2(e) {
  return Lo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Lo(e) {
  return t;
  function t(n, i, r) {
    return !!(D2(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function E2() {
  return !0;
}
function D2(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Ip = [], L2 = !0, Fi = !1, la = "skip";
function zp(e, t, n, i) {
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
  const c = Do(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, p, m) {
    const g = (
      /** @type {Record<string, unknown>} */
      f && typeof f == "object" ? f : {}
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
        value: "node (" + (f.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const b = !s || c(f, p, m[m.length - 1] || void 0);
      let w = Ip;
      if (a && b && (w = _u(a(f, m, p)), w[0] === Fi))
        return w;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && w[0] !== la) {
          let k = (r ? -1 : v.children.length) + u;
          const T = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const E = v.children[k], C = d(E, k, T)();
            if (C[0] === Fi)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && b) {
        const v = _u(l(f, m, p));
        if (v[0] === la)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Fi || typeof v[1] == "number")
          return v;
      }
      return w;
    }
  }
}
function _u(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [L2, e] : e == null ? Ip : [e];
}
function R2(e, t, n) {
  const r = Do((n || {}).ignore || []), s = V2(t);
  let o = -1;
  for (; ++o < s.length; )
    zp(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return la;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], p = s[o][0], m = s[o][1];
    let g = 0, x = !1, b = [];
    p.lastIndex = 0;
    let w = p.exec(c.value);
    for (; w; ) {
      const k = w.index, T = {
        index: w.index,
        input: w.input,
        stack: [...u, c]
      };
      let E = m(...w, T);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        p.lastIndex = k + 1;
      else {
        if (g !== k && v({ type: "text", value: c.value.slice(g, k) }), Array.isArray(E))
          for (const C of E) v(C);
        else E && v(E);
        g = k + w[0].length, x = !0;
      }
      if (!p.global)
        break;
      w = p.exec(c.value);
    }
    return x ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), f.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function v(k) {
      const T = b[b.length - 1];
      T && T.type === "text" && k.type === "text" ? T.value += k.value : b.push(k);
    }
  }
}
function V2(e) {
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
    t.push([O2(r[0]), F2(r[1])]);
  }
  return t;
}
function O2(e) {
  return typeof e == "string" ? new RegExp(T2(e), "g") : e;
}
function F2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const ss = "phrasing", as = ["autolink", "link", "image", "label"];
function I2() {
  return {
    transforms: [U2],
    enter: {
      literalAutolink: B2,
      literalAutolinkEmail: ls,
      literalAutolinkHttp: ls,
      literalAutolinkWww: ls
    },
    exit: {
      literalAutolink: _2,
      literalAutolinkEmail: W2,
      literalAutolinkHttp: $2,
      literalAutolinkWww: j2
    }
  };
}
function z2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: ss,
        notInConstruct: as
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: ss,
        notInConstruct: as
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: ss,
        notInConstruct: as
      }
    ]
  };
}
function B2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function ls(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function $2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function j2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function W2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function _2(e) {
  this.exit(e);
}
function U2(e) {
  R2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, H2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, G2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function H2(e, t, n, i, r) {
  let s = "";
  if (!Bp(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !q2(n)))
    return !1;
  const o = K2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function G2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Bp(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function q2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function K2(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Wu(e, "(");
  let s = Wu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Bp(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || En(n) || No(n)) && (!t || n !== 47);
}
function rr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
$p.peek = iv;
function Y2() {
  this.buffer();
}
function X2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Q2() {
  this.buffer();
}
function Z2(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function J2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = rr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function ev(e) {
  this.exit(e);
}
function tv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = rr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function nv(e) {
  this.exit(e);
}
function iv() {
  return "[";
}
function $p(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function rv() {
  return {
    enter: {
      gfmFootnoteCallString: Y2,
      gfmFootnoteCall: X2,
      gfmFootnoteDefinitionLabelString: Q2,
      gfmFootnoteDefinition: Z2
    },
    exit: {
      gfmFootnoteCallString: J2,
      gfmFootnoteCall: ev,
      gfmFootnoteDefinitionLabelString: tv,
      gfmFootnoteDefinition: nv
    }
  };
}
function ov(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: $p },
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
        t ? jp : sv
      )
    )), c(), l;
  }
}
function sv(e, t, n) {
  return t === 0 ? e : jp(e, t, n);
}
function jp(e, t, n) {
  return (n ? "" : "    ") + e;
}
const av = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
El.attention = fv;
El.peek = hv;
function lv() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: uv },
    exit: { strikethrough: dv }
  };
}
function cv() {
  return {
    handlers: { delete: El },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: av
      }
    ]
  };
}
function uv(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function dv(e) {
  this.exit(e);
}
function El(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function fv() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function hv() {
  return "~";
}
function pv(e) {
  return e.length;
}
function mv(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || pv, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const w = gv(e[u][b]);
      if (n.alignDelimiters !== !1) {
        const v = r(w);
        x[b] = v, (l[b] === void 0 || v > l[b]) && (l[b] = v);
      }
      g.push(w);
    }
    o[u] = g, a[u] = x;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = Uu(i[d]);
  else {
    const g = Uu(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const f = [], p = [];
  for (; ++d < c; ) {
    const g = s[d];
    let x = "", b = "";
    g === 99 ? (x = ":", b = ":") : g === 108 ? x = ":" : g === 114 && (b = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - x.length - b.length
    );
    const v = x + "-".repeat(w) + b;
    n.alignDelimiters !== !1 && (w = x.length + w + b.length, w > l[d] && (l[d] = w), p[d] = w), f[d] = v;
  }
  o.splice(1, 0, f), a.splice(1, 0, p), u = -1;
  const m = [];
  for (; ++u < o.length; ) {
    const g = o[u], x = a[u], b = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const w = [];
    for (; ++d < b; ) {
      const v = g[d] || "";
      let k = "", T = "";
      if (n.alignDelimiters !== !1) {
        const E = l[d] - (x[d] || 0), C = s[d];
        if (C === 114)
          k = " ".repeat(E);
        else if (C === 99) {
          const N = E / 2;
          E % 2 ? (k = " ".repeat(N + 0.5), T = " ".repeat(N - 0.5)) : (k = " ".repeat(N), T = k);
        } else
          T = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !d && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || d) && w.push(" "), n.alignDelimiters !== !1 && w.push(k), w.push(v), n.alignDelimiters !== !1 && w.push(T), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || d !== b - 1) && w.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return m.join(`
`);
}
function gv(e) {
  return e == null ? "" : String(e);
}
function Uu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function yv(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    xv
  );
  return r(), o;
}
function xv(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function bv(e, t) {
  return Hu(e, t.inConstruct, !0) && !Hu(e, t.notInConstruct, !1);
}
function Hu(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Gu(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && bv(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function wv(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function vv(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function kv(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Mv(e, t, n, i) {
  const r = kv(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (vv(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, Sv);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(wv(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function Sv(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Dl(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Av(e, t, n, i) {
  const r = Dl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Tv(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Hi(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function mo(e) {
  if (e === null || it(e) || En(e))
    return 1;
  if (No(e))
    return 2;
}
function go(e, t, n) {
  const i = mo(e), r = mo(t);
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
Wp.peek = Cv;
function Wp(e, t, n, i) {
  const r = Tv(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = go(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Hi(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = go(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Hi(d));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function Cv(e, t, n) {
  return n.options.emphasis || "*";
}
function _p(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), zp(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const Pv = {};
function Ll(e, t) {
  const n = Pv, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Up(e, i, r);
}
function Up(e, t, n) {
  if (Nv(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return qu(e.children, t, n);
  }
  return Array.isArray(e) ? qu(e, t, n) : "";
}
function qu(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Up(e[r], t, n);
  return i.join("");
}
function Nv(e) {
  return !!(e && typeof e == "object");
}
function Ev(e, t) {
  let n = !1;
  return _p(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Fi;
  }), !!((!e.depth || e.depth < 3) && Ll(e) && (t.options.setext || n));
}
function Dv(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Ev(e, n)) {
    const u = n.enter("headingSetext"), d = n.enter("phrasing"), f = n.containerPhrasing(e, {
      ...s.current(),
      before: `
`,
      after: `
`
    });
    return d(), u(), f + `
` + (r === 1 ? "=" : "-").repeat(
      // The whole size…
      f.length - // Minus the position of the character after the last EOL (or
      // 0 if there is none)…
      (Math.max(f.lastIndexOf("\r"), f.lastIndexOf(`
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
  return /^[\t ]/.test(c) && (c = Hi(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
Hp.peek = Lv;
function Hp(e) {
  return e.value || "";
}
function Lv() {
  return "<";
}
Gp.peek = Rv;
function Gp(e, t, n, i) {
  const r = Dl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function Rv() {
  return "!";
}
qp.peek = Vv;
function qp(e, t, n, i) {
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
function Vv() {
  return "!";
}
Kp.peek = Ov;
function Kp(e, t, n) {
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
function Ov() {
  return "`";
}
function Yp(e, t) {
  const n = Ll(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Xp.peek = Fv;
function Xp(e, t, n, i) {
  const r = Dl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Yp(e, n)) {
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
function Fv(e, t, n) {
  return Yp(e, n) ? "<" : "[";
}
Qp.peek = Iv;
function Qp(e, t, n, i) {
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
function Iv() {
  return "[";
}
function Rl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function zv(e) {
  const t = Rl(e), n = e.options.bulletOther;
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
function Bv(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Zp(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function $v(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? Bv(n) : Rl(n);
  const a = e.ordered ? o === "." ? ")" : "." : zv(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Zp(n) === o && u
    ) {
      let d = -1;
      for (; ++d < e.children.length; ) {
        const f = e.children[d];
        if (f && f.type === "listItem" && f.children && f.children[0] && f.children[0].type === "thematicBreak") {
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
function jv(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Wv(e, t, n, i) {
  const r = jv(n);
  let s = n.bulletCurrent || Rl(n);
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
  function u(d, f, p) {
    return f ? (p ? "" : " ".repeat(o)) + d : (p ? s : s + " ".repeat(o - s.length)) + d;
  }
}
function _v(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const Uv = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Do([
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
function Hv(e, t, n, i) {
  return (e.children.some(function(o) {
    return Uv(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Gv(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Jp.peek = qv;
function Jp(e, t, n, i) {
  const r = Gv(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = go(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Hi(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = go(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Hi(d));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function qv(e, t, n) {
  return n.options.strong || "*";
}
function Kv(e, t, n, i) {
  return n.safe(e.value, i);
}
function Yv(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Xv(e, t, n) {
  const i = (Zp(n) + (n.options.ruleSpaces ? " " : "")).repeat(Yv(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const ca = {
  blockquote: yv,
  break: Gu,
  code: Mv,
  definition: Av,
  emphasis: Wp,
  hardBreak: Gu,
  heading: Dv,
  html: Hp,
  image: Gp,
  imageReference: qp,
  inlineCode: Kp,
  link: Xp,
  linkReference: Qp,
  list: $v,
  listItem: Wv,
  paragraph: _v,
  root: Hv,
  strong: Jp,
  text: Kv,
  thematicBreak: Xv
};
function Qv() {
  return {
    enter: {
      table: Zv,
      tableData: Ku,
      tableHeader: Ku,
      tableRow: e5
    },
    exit: {
      codeText: t5,
      table: Jv,
      tableData: cs,
      tableHeader: cs,
      tableRow: cs
    }
  };
}
function Zv(e) {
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
function Jv(e) {
  this.exit(e), this.data.inTable = void 0;
}
function e5(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function cs(e) {
  this.exit(e);
}
function Ku(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function t5(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, n5));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function n5(e, t) {
  return t === "|" ? t : e;
}
function i5(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: i,
    stringLength: r
  } = t, s = n ? " " : "|";
  return {
    handlers: {
      inlineCode: f,
      table: o,
      tableCell: l,
      tableRow: a
    },
    join: [r5],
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
  function o(p, m, g, x) {
    const b = u(p, g, x), w = b[0];
    if (w) {
      let v = p.align ? p.align.length : 0, k = -1;
      if (!v)
        for (; ++k < b.length; )
          b[k].length > v && (v = b[k].length);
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
      before: s,
      after: s
    });
    return w(), b(), v;
  }
  function c(p, m) {
    return mv(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(p, m, g) {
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
  function f(p, m, g) {
    const x = ca.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return x;
    const b = [];
    let w = 0, v = x.indexOf("|");
    for (; v !== -1; ) {
      let k = v;
      for (; k > w && x.charCodeAt(k - 1) === 92; )
        k--;
      b.push(x.slice(w, v)), (v - k) % 2 === 0 && b.push("\\"), w = v, v = x.indexOf("|", v + 1);
    }
    return b.push(x.slice(w)), b.join("");
  }
}
function r5(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && o5(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function o5(e, t) {
  let n = !1;
  return _p(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Fi;
  }), !!((!e.depth || e.depth < 3) && Ll(e) && (t.options.setext || n));
}
function s5() {
  return {
    exit: {
      taskListCheckValueChecked: Yu,
      taskListCheckValueUnchecked: Yu,
      paragraph: l5
    }
  };
}
function a5() {
  return {
    handlers: { paragraph: c5 },
    join: [u5]
  };
}
function Yu(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function l5(e) {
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
function c5(e, t, n, i) {
  if (!t || t.type !== "listItem" || em(t) !== e)
    return ca.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = ca.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function u5(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = em(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function em(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function d5() {
  return [
    I2(),
    rv(),
    lv(),
    Qv(),
    s5()
  ];
}
function f5(e) {
  return {
    extensions: [
      z2(),
      ov(e),
      cv(),
      i5(e),
      a5()
    ]
  };
}
function Gr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Xu = {}.hasOwnProperty;
function h5(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    p5(t, e[n]);
  return t;
}
function p5(e, t) {
  let n;
  for (n in t) {
    const r = (Xu.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Xu.call(r, o) || (r[o] = []);
        const a = s[o];
        m5(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function m5(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Gr(e, 0, 0, i);
}
const g5 = {
  tokenize: k5,
  partial: !0
}, tm = {
  tokenize: M5,
  partial: !0
}, nm = {
  tokenize: S5,
  partial: !0
}, im = {
  tokenize: A5,
  partial: !0
}, y5 = {
  tokenize: T5,
  partial: !0
}, rm = {
  name: "wwwAutolink",
  tokenize: w5,
  previous: sm
}, om = {
  name: "protocolAutolink",
  tokenize: v5,
  previous: am
}, _t = {
  name: "emailAutolink",
  tokenize: b5,
  previous: lm
}, Dt = {};
function x5() {
  return {
    text: Dt
  };
}
let hn = 48;
for (; hn < 123; )
  Dt[hn] = _t, hn++, hn === 58 ? hn = 65 : hn === 91 && (hn = 97);
Dt[43] = _t;
Dt[45] = _t;
Dt[46] = _t;
Dt[95] = _t;
Dt[72] = [_t, om];
Dt[104] = [_t, om];
Dt[87] = [_t, rm];
Dt[119] = [_t, rm];
function b5(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !ua(d) || !lm.call(i, i.previous) || Vl(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return ua(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(y5, u, c)(d) : d === 45 || d === 95 || Nl(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Ui(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function w5(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !sm.call(i, i.previous) || Vl(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(g5, e.attempt(tm, e.attempt(nm, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function v5(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && am.call(i, i.previous) && !Vl(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Ui(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const f = r.toLowerCase();
      if (f === "http" || f === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), s ? c : (s = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || A2(d) || it(d) || En(d) || No(d) ? n(d) : e.attempt(tm, e.attempt(nm, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function k5(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function M5(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(im, l, a)(c) : c === null || it(c) || En(c) || c !== 45 && No(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function S5(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(im, t, s)(o) : o === null || it(o) || En(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function A5(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || it(a) || En(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || it(a) || En(a) ? t(a) : i(a);
  }
  function s(a) {
    return Ui(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Ui(a) ? (e.consume(a), o) : n(a);
  }
}
function T5(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Nl(s) ? n(s) : t(s);
  }
}
function sm(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || it(e);
}
function am(e) {
  return !Ui(e);
}
function lm(e) {
  return !(e === 47 || ua(e));
}
function ua(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Nl(e);
}
function Vl(e) {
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
function C5(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Ot(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Vt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Vt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const P5 = {
  partial: !0,
  tokenize: N5
};
function N5(e, t, n) {
  return i;
  function i(s) {
    return Vt(s) ? Ot(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Jn(s) ? t(s) : n(s);
  }
}
const E5 = {
  tokenize: z5,
  partial: !0
};
function D5() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: O5,
        continuation: {
          tokenize: F5
        },
        exit: I5
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: V5
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: L5,
        resolveTo: R5
      }
    }
  };
}
function L5(e, t, n) {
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
    const c = rr(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function R5(e, t) {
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
function V5(e, t, n) {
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
      d === null || d === 91 || it(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(rr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return it(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function O5(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", u) : n(m);
  }
  function u(m) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || it(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = rr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return it(m) || (a = !0), o++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Ot(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function F5(e, t, n) {
  return e.check(P5, t, e.attempt(E5, t, n));
}
function I5(e) {
  e.exit("gfmFootnoteDefinition");
}
function z5(e, t, n) {
  const i = this;
  return Ot(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function B5(e) {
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
            }, f = [["enter", u, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", d, a]], p = a.parser.constructs.insideSpan.null;
            p && Gr(f, f.length, 0, C5(p, o.slice(c + 1, l), a)), Gr(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Gr(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
    return f;
    function f(m) {
      return c === 126 && u[u.length - 1][1].type !== "characterEscape" ? l(m) : (o.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const g = mo(c);
      if (m === 126)
        return d > 1 ? l(m) : (o.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const x = o.exit("strikethroughSequenceTemporary"), b = mo(m);
      return x._open = !b || b === 2 && !!g, x._close = !g || g === 2 && !!b, a(m);
    }
  }
}
class $5 {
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
    j5(this, t, n, i);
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
function j5(e, t, n, i) {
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
function W5(e, t) {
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
function _5() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: U5,
        resolveAll: H5
      }
    }
  };
}
function U5(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(A) {
    let V = i.events.length - 1;
    for (; V > -1; ) {
      const {
        type: he
      } = i.events[V][1];
      if (he === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      he === "linePrefix")
        V--;
      else
        break;
    }
    const z = V > -1 ? i.events[V][1].type : null, W = z === "tableHead" || z === "tableRow" ? E : l;
    return W === E && i.parser.lazy[i.now().line] ? n(A) : W(A);
  }
  function l(A) {
    return e.enter("tableHead"), e.enter("tableRow"), c(A);
  }
  function c(A) {
    return A === 124 || (o = !0, s += 1), u(A);
  }
  function u(A) {
    return A === null ? n(A) : Jn(A) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(A), e.exit("lineEnding"), p) : n(A) : Vt(A) ? Ot(e, u, "whitespace")(A) : (s += 1, o && (o = !1, r += 1), A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(A)));
  }
  function d(A) {
    return A === null || A === 124 || it(A) ? (e.exit("data"), u(A)) : (e.consume(A), A === 92 ? f : d);
  }
  function f(A) {
    return A === 92 || A === 124 ? (e.consume(A), d) : d(A);
  }
  function p(A) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(A) : (e.enter("tableDelimiterRow"), o = !1, Vt(A) ? Ot(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(A) : m(A));
  }
  function m(A) {
    return A === 45 || A === 58 ? x(A) : A === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), g) : T(A);
  }
  function g(A) {
    return Vt(A) ? Ot(e, x, "whitespace")(A) : x(A);
  }
  function x(A) {
    return A === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), b) : A === 45 ? (s += 1, b(A)) : A === null || Jn(A) ? k(A) : T(A);
  }
  function b(A) {
    return A === 45 ? (e.enter("tableDelimiterFiller"), w(A)) : T(A);
  }
  function w(A) {
    return A === 45 ? (e.consume(A), w) : A === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(A));
  }
  function v(A) {
    return Vt(A) ? Ot(e, k, "whitespace")(A) : k(A);
  }
  function k(A) {
    return A === 124 ? m(A) : A === null || Jn(A) ? !o || r !== s ? T(A) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(A)) : T(A);
  }
  function T(A) {
    return n(A);
  }
  function E(A) {
    return e.enter("tableRow"), C(A);
  }
  function C(A) {
    return A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), C) : A === null || Jn(A) ? (e.exit("tableRow"), t(A)) : Vt(A) ? Ot(e, C, "whitespace")(A) : (e.enter("data"), N(A));
  }
  function N(A) {
    return A === null || A === 124 || it(A) ? (e.exit("data"), C(A)) : (e.consume(A), A === 92 ? S : N);
  }
  function S(A) {
    return A === 92 || A === 124 ? (e.consume(A), N) : N(A);
  }
}
function H5(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new $5();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Qu(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = Mr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = Mr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = Mr(f, t, s, r, n, d)) : o[1] !== 0 && (d = Mr(f, t, o, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Qu(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = W5(t.events, n));
  }
  return e;
}
function Mr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, _n(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = _n(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = _n(t.events, n[2]), u = _n(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, u)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const f = t.events[n[2]], p = t.events[n[3]];
      if (f[1].end = Object.assign({}, p[1].end), f[1].type = "chunkText", f[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(m, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, _n(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Qu(e, t, n, i, r) {
  const s = [], o = _n(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function _n(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const G5 = {
  name: "tasklistCheck",
  tokenize: K5
};
function q5() {
  return {
    text: {
      91: G5
    }
  };
}
function K5(e, t, n) {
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
    return it(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Jn(l) ? t(l) : Vt(l) ? e.check({
      tokenize: Y5
    }, t, n)(l) : n(l);
  }
}
function Y5(e, t, n) {
  return Ot(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function X5(e) {
  return h5([
    x5(),
    D5(),
    B5(e),
    _5(),
    q5()
  ]);
}
const Q5 = {};
function Z5(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Q5, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(X5(n)), s.push(d5()), o.push(f5(n));
}
const J5 = ["img"], ek = jt(() => {
});
function tk({ number: e, children: t }) {
  const n = ke(ek)(e);
  return n ? /* @__PURE__ */ h(
    "button",
    {
      type: "button",
      title: `Show message ${e}`,
      onClick: n,
      className: "rounded-[3px] underline decoration-1 underline-offset-[3px] hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: t
    }
  ) : /* @__PURE__ */ h(q, { children: t });
}
const da = "#message-", nk = (e) => e?.startsWith(da) ? Number(e.slice(da.length)) : void 0;
function ik() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: da + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const rk = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ h("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ h("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ h("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ h("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ h("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ h("code", { className: G("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ h("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ h("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ h("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ h("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => {
    const n = nk(t.href);
    return n ? /* @__PURE__ */ h(tk, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, ok = [Z5, ik];
function $S({ content: e, streaming: t = !1 }) {
  const n = vt(
    () => /* @__PURE__ */ h(
      Bg,
      {
        skipHtml: !0,
        remarkPlugins: ok,
        disallowedElements: J5,
        components: rk,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: G(t && "md-streaming"), children: n });
}
const sk = jt(void 0), ak = () => ke(sk);
function Ro() {
  const e = ak();
  return (t, n = 3) => p2(t, e, n);
}
const lk = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function ck(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function uk({ children: e }) {
  return /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function jS({ spec: e }) {
  const t = Ro();
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(J, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((n) => {
        const i = n.drawing;
        if (i) return /* @__PURE__ */ M("div", { children: [
          /* @__PURE__ */ M("dt", { className: "sr-only", children: [
            rt(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ M("details", { className: "group", children: [
            /* @__PURE__ */ M("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: rt(n.name) }),
              /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: t(n.value_mm) }),
              /* @__PURE__ */ M("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                i.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(J, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ M("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              i.preview && /* @__PURE__ */ h(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${i.preview}`,
                  alt: `Drawing detail on page ${i.page}, ${i.leader} leader`
                }
              ),
              /* @__PURE__ */ M("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                rt(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = ck(n);
        return /* @__PURE__ */ M(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: rt(n.name) }),
              /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: lk[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(uk, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function dk(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function WS({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = dk(e), c = Ro(), u = e.provisional && n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(J, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ M("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: rt(e.name) }),
        l ? /* @__PURE__ */ h("span", { className: "mono-value text-muted line-through", children: c(e.previous_value_mm) }) : null,
        /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: c(e.value_mm) })
      ] }),
      /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      u || i ? /* @__PURE__ */ M("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        u ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            onClick: () => i(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent border border-line px-2 py-1 text-ink-soft transition-colors hover:bg-raised",
            children: "Edit"
          }
        ) : null
      ] }) : null,
      a.length > 0 ? /* @__PURE__ */ M("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
        /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ h("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ h(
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
function _S(e) {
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
function US({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ h("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ h("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ M("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ h(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ M("span", { className: "text-xs leading-4 text-ink", children: [
        i + 1,
        ". ",
        n.method
      ] }),
      /* @__PURE__ */ h("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ h(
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
const fk = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, hk = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Te = Ea(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ M(
    "button",
    {
      ref: c,
      type: a,
      className: G(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        fk[t],
        t !== "accent" && "disabled:opacity-50",
        hk[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ h(J, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ h(J, { name: r }) : null
      ]
    }
  );
});
function Vo({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ M(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: G(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ h(J, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const pk = ce.out;
function fa({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = pt(), l = be(), c = O([]), [u, d] = F(null), f = e.findIndex((b) => b.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (b) => {
    const w = (b + e.length) % e.length;
    c.current[w]?.focus();
  }, x = (b) => {
    b !== n && (si("toggle"), i(b));
  };
  return /* @__PURE__ */ h(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (b) => {
        b.currentTarget.contains(b.relatedTarget) || d(null);
      },
      className: G(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        o
      ),
      children: e.map((b, w) => /* @__PURE__ */ M(
        "button",
        {
          ref: (v) => {
            c.current[w] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": w === p,
          tabIndex: w === m ? 0 : -1,
          onFocus: () => d(w),
          onClick: () => x(b.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") g(w + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") g(w - 1);
            else if (v.key === "Home") g(0);
            else if (v.key === "End") g(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") x(b.value);
            else return;
            v.preventDefault();
          },
          className: G(
            "text-label relative flex items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            s ? "h-[30px]" : "h-6",
            s ? "px-[11px]" : r ? "px-2" : "px-2.5",
            w === p ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === p ? /* @__PURE__ */ h(
              K.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : Q.settle, ease: pk },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ h("span", { className: "relative", children: b.label })
          ]
        },
        b.value
      ))
    }
  );
}
const mk = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], gk = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function HS(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function GS({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = Ro(), [s, o] = F(""), [a, l] = F(null), [c, u] = F(""), [d, f] = F(null), [p, m] = F(null), g = e.filter((C) => C.state !== "open"), x = e.find((C) => C.state === "open"), [b, w] = F(x?.id);
  if (x && b !== x.id && (w(x.id), o(""), f(null)), !x) return null;
  const v = a ?? x.unit, k = p === x.id || !!i, T = async (C) => {
    if (!(!t || k)) {
      m(x.id), f(null);
      try {
        await t(x, C);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, E = (C) => {
    C.preventDefault(), s.trim() && T({ size: s.trim(), unit: v, how: c || void 0 });
  };
  return /* @__PURE__ */ M("section", { "aria-label": `Size needed: ${rt(x.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ M("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: rt(C.name) }),
      /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ M("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: rt(x.name) }),
        /* @__PURE__ */ M("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ M("span", { className: "text-caption text-muted", children: [
            g.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${rt(x.name)}`,
              disabled: k,
              onClick: () => {
                T({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ M("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${rt(x.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ M(q, { children: [
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ M("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${rt(x.name)} in ${v === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: v === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: s,
                  onChange: (C) => {
                    o(C.target.value), f(null);
                  },
                  className: G(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ h(fa, { label: "Unit", options: mk, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(fa, { label: "Measured with", options: gk, value: c, onValueChange: u }),
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Te, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ M("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ M(Te, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                r(x.guess_mm)
              ] }),
              n ? /* @__PURE__ */ h(Te, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
const qS = "3D printer";
function KS(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const bn = 16732720, cm = 7306123, ha = 14015200, Zu = 0.3, us = 0.01;
function yk(e, t) {
  const n = e.attributes.position, i = (a) => e.index ? e.index.getX(a) : a, r = (e.index ?? n).count / 3;
  let [s, o] = [0, 0];
  for (const a of t ?? [{ faces: r }]) {
    const l = Math.min(o + a.faces, r);
    for (a.how === "bought" && (o = l); o < l; o++) {
      const [c, u, d] = [i(o * 3), i(o * 3 + 1), i(o * 3 + 2)], [f, p, m] = [n.getX(c), n.getY(c), n.getZ(c)], [g, x, b] = [n.getX(u) - f, n.getY(u) - p, n.getZ(u) - m], [w, v, k] = [n.getX(d) - f, n.getY(d) - p, n.getZ(d) - m];
      s += Math.hypot(x * k - b * v, b * w - g * k, g * v - x * w) / 2;
    }
  }
  return s;
}
function xk(e) {
  const t = ({ paint: s, piece: o }) => {
    const a = /^body-(\d+)-/.exec(s);
    return o ? o.index : a ? Number(a[1]) : null;
  }, n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const o = t(s);
    if (o === null || !s.surface || s.paint === "context" || /^hardware-|-paint$/.test(s.paint)) continue;
    const a = n.get(o) ?? { part: s.piece?.part ?? "", surface: 0 };
    n.set(o, { ...a, surface: a.surface + s.surface });
  }
  const i = [];
  for (const [s, { part: o, surface: a }] of [...n].sort(([l], [c]) => l - c)) {
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= us * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? ha : bn));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - us)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * Zu ? a.filter((u) => u.surface < s * Zu) : a.filter((u) => u.surface <= l * (1 + us)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? cm : c.includes(u) ? bn : ha);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const ds = 120, bk = 0.35, wk = 0.25, vk = 0.1, kk = 0.5;
function Ju(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const ed = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function td(e, t, n) {
  const i = Ju(e, n), r = Ju(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = ed(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < ds; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / ds * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = s[u], m = (w) => i[p + w] + d * (i[p + 3 + w] - i[p + w]) + f * (i[p + 6 + w] - i[p + w]), [g, x, b] = [m(0), m(1), m(2) + kk];
    for (let w = 0; w < r.length; w += 9) {
      const v = ed(r, w);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[w], T = x - r[w + 1], E = (k * (r[w + 7] - r[w + 1]) - (r[w + 6] - r[w]) * T) / v, C = ((r[w + 3] - r[w]) * T - k * (r[w + 4] - r[w + 1])) / v;
      if (!(E < 0 || C < 0 || E + C > 1) && !(r[w + 2] + E * (r[w + 5] - r[w + 2]) + C * (r[w + 8] - r[w + 2]) <= b)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / ds;
}
function Mk(e, t, n) {
  const i = td(e, t, n);
  if (i >= bk) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => td(e, t, u))], c = Math.max(...l);
  return c < i + wk ? n : a[l.findIndex((u) => u >= c - vk)];
}
const fs = 1e4, nd = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), id = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function um(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Me.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = nd(n.count);
  for (let T = 0; T < n.count; T++) {
    const E = a[T] = Math.round(n.getX(T) * fs), C = l[T] = Math.round(n.getY(T) * fs), N = c[T] = Math.round(n.getZ(T) * fs);
    let S = id(E, C, N) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const A = u[S];
      if (a[A] === E && l[A] === C && c[A] === N) break;
    }
    u[S] < 0 && (u[S] = T), o[T] = u[S];
  }
  const d = nd(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let x = 0;
  const b = (T, E) => {
    let C = id(o[T], o[E], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const N = d[C];
      if (o[f[N]] === o[T] && o[p[N]] === o[E]) break;
    }
    return C;
  }, w = [], v = (T, E) => w.push(n.getX(T), n.getY(T), n.getZ(T), n.getX(E), n.getY(E), n.getZ(E)), k = [0, 0, 0];
  for (let T = 0; T + 2 < r; T += 3) {
    for (let Z = 0; Z < 3; Z++) k[Z] = i ? i.getX(T + Z) : T + Z;
    const [E, C, N] = k;
    if (o[E] === o[C] || o[C] === o[N] || o[N] === o[E]) continue;
    const [S, A, V] = [n.getX(N) - n.getX(C), n.getY(N) - n.getY(C), n.getZ(N) - n.getZ(C)], [z, W, he] = [n.getX(E) - n.getX(C), n.getY(E) - n.getY(C), n.getZ(E) - n.getZ(C)];
    let [ae, B, H] = [A * he - V * W, V * z - S * he, S * W - A * z];
    const _ = Math.sqrt(ae * ae + B * B + H * H);
    _ > 0 && ([ae, B, H] = [ae / _, B / _, H / _]);
    for (let Z = 0; Z < 3; Z++) {
      const [re, ze] = [k[Z], k[(Z + 1) % 3]], Re = d[b(ze, re)];
      if (Re >= 0 && g[Re]) {
        ae * m[Re * 3] + B * m[Re * 3 + 1] + H * m[Re * 3 + 2] <= s && v(re, ze), g[Re] = 0;
        continue;
      }
      const Ut = b(re, ze);
      d[Ut] >= 0 || (d[Ut] = x, f[x] = re, p[x] = ze, m.set([ae, B, H], x * 3), g[x++] = 1);
    }
  }
  for (let T = 0; T < x; T++) g[T] && v(f[T], p[T]);
  return new Float32Array(w);
}
const Gi = 256, Sk = Gi * 8, rd = /* @__PURE__ */ new WeakMap();
function Ak(e) {
  const t = rd.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Gi * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Gi * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return rd.set(e, r), r;
}
function od(e, t, { origin: n, direction: i }) {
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
function Tk(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Sk * 3) return ie.prototype.raycast.call(this, e, t);
  const r = Ak(n), s = new $g().copy(e.ray).applyMatrix4(new et().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!od(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && od(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Gi * 3, count: (l / 6 + 1 - c) * Gi * 3 }, ie.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Ie = {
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
}, li = () => Et() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ie.stage, gridMinor: Ie.gridMinor, gridMajor: Ie.gridMajor, gridBorder: Ie.gridBorder }, Ck = { fail: 0.4, warn: 0.38 }, Pk = 0.62, Nk = 25, dm = (e, t) => e === "fail" ? t.fail : t.warn, Pi = (e, t) => {
  const n = new Nt();
  return n.setAttribute("position", new tt(new Float32Array(e), 3)), new oi(n, t);
};
function Ek([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let p = s; p < i; p += s)
    (p % o === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = s; p < r; p += s)
    (p % o === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], d = li(), f = new fe();
  return f.add(
    Pi(a, new Tt({ color: d.gridMinor, toneMapped: !1 })),
    Pi(l, new Tt({ color: d.gridMajor, toneMapped: !1 })),
    Pi(u, new Tt({ color: d.gridBorder, toneMapped: !1 })),
    Pi(c, new Tt({ color: Ie.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function Dk(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = li(), a = new fe(), l = [new Ae(o.gridMinor), new Ae(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const x = [g * s, (g + 1) * s], b = x.map((w) => Me.clamp((i - Math.hypot(m, w)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        f.push(m, x[0], 0, m, x[1], 0, x[0], m, 0, x[1], m, 0);
        for (const w of [...b, ...b]) p.push(d.r, d.g, d.b, w);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = Pi(u, new Tt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new tt(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function Lk(e) {
  const t = new fe(), n = new Se({ color: li().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new ie(new Xi(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function Rk([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new ie(new Da(n - e, i - t, s), new Se({ color: li().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const Sr = 1.2;
function Vk(e) {
  const t = new ie(
    new Da(1, Sr, Sr),
    new Se({ color: Ie.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Sr * 2, Sr / 2), t;
}
const fm = (e) => {
  const t = e.getSize(new L());
  return Math.max(t.x, t.y, t.z) || 10;
}, sd = [0.8, 0.64], hm = new L(0.7, -0.75, 0.6), pm = new L(-0.375, -0.927, 0.364), Ok = [0.84, 0.78];
function mm(e, t, n, i, r = pm, s = Ok) {
  or(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const E of n) {
    if (!E.isMesh || !E.visible || E.name === "target") continue;
    const C = E.geometry.getAttribute("position"), N = Math.ceil(C.count / 600);
    for (let S = 0; S < C.count; S += N) o.push(E.localToWorld(new L().fromBufferAttribute(C, S)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((E) => new L().setFromMatrixColumn(e.matrixWorld, E)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], p = (E, C, N) => Math.max(...o.map((S) => N * S.dot(E) + C * S.dot(c))), [m, g, x, b] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], w = (m - g) / 2, v = (x - b) / 2, k = Math.max((m + g) / 2 / d, (x + b) / 2 / f), T = i.getCenter(new L()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, w).addScaledVector(l, v).addScaledVector(c, T), e.position.copy(t.target).addScaledVector(c, k - T), t.update();
}
function or(e, t, n, i = hm) {
  const r = n.getCenter(new L()), s = fm(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new L().setFromMatrixColumn(e.matrixWorld, 0), l = new L().setFromMatrixColumn(e.matrixWorld, 1), c = new L().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new L();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (o * e.aspect * sd[0]),
      p + Math.abs(d.dot(l)) / (o * sd[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function Fk(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function gm(e, t, n) {
  const i = fm(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function ym(e, t) {
  return e.updateMatrixWorld(), new Ug().setFromProjectionMatrix(
    new et().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Ik = /^color-([0-9a-f]{6})-/, zk = /^piece-\d+-1$/, Bk = /^hardware-(brass|steel|rubber|bulb)$/, sr = (e) => Bk.test(e), ut = (e) => e === "context" || sr(e);
function $k(e) {
  const t = Ik.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const pa = (e) => e.userData.color, jk = 1.15, Wk = (e) => new tn().setPositions(um(e, Nk)), Ol = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Ra).l < 0.2, _k = 0.42;
function qr(e, t = _k) {
  const n = new Ae(e);
  return Ol(n) ? n.lerp(new Ae(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Uk(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: yk(l.geometry, l.userData.placed) };
  }), s = xk(r), o = new fe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const p = new Pn({
      // Flat and matte: printed plastic, no specular sheen over the accent.
      metalness: 0,
      roughness: 0.85,
      // Pushed back a hair so the edge overlay draws without z-fighting the surface.
      // What is printed on a board stays in front of the board for the same reason.
      polygonOffset: !u.endsWith("-paint"),
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      clippingPlanes: [t],
      // The shadow is of what is left standing.
      clipShadows: !0
    });
    f.attributes.color && (p.vertexColors = !0);
    const m = new ie(f, p);
    m.raycast = Tk;
    for (const x of [].concat(c.material)) x.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (x) => {
      a.has(f) || a.set(f, Wk(f)), m.add(new ht(a.get(f), new Ft({ color: x, linewidth: jk, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (sr(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      p.color.setHex(b), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(qr(b));
      const w = new ie(
        f,
        new Se({ color: b, transparent: !0, opacity: 0.35, depthFunc: Cf, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      w.renderOrder = 2, m.add(w);
    } else if (u === "context") {
      const x = Cn(c);
      x?.color ? p.color.set(x.color) : p.color.setHex(n.context), x && (m.userData.look = x), !x || x.clear ? (p.transparent = !0, p.opacity = x ? ld : Gk) : m.castShadow = m.receiveShadow = !0, x?.clear && cd(m), x && !c.userData.sculpted && g(qr(p.color.getHex(), x.clear ? qk : Kk)), p.side = dt;
    } else {
      const x = s[l], b = $k(u) ?? (u === "text" ? n.text : zk.test(u) ? n.pieceAlt : x ?? n.part);
      m.userData.color = b, p.color.setHex(b), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(qr(b)), Cn(c)?.clear && (m.userData.look = Cn(c), p.transparent = !0, p.opacity = ld, cd(m));
    }
  }
  return o;
}
const Cn = (e) => e.userData.look, Hk = (e) => e.children.some((t) => t.name === "context" && !!Cn(t));
function ad(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !Cn(s)?.clear);
  if (!i.length || i.length === n.length) return t;
  const r = (s) => {
    const o = [], a = new L();
    for (const l of s) {
      l.updateWorldMatrix(!0, !1);
      const { index: c, attributes: u } = l.geometry, d = c ? c.count : u.position.count;
      for (let f = 0; f < d; f++)
        l.localToWorld(a.fromBufferAttribute(u.position, c ? c.getX(f) : f)), o.push(a.x, a.y, a.z);
    }
    return o;
  };
  return new L(...Mk(r(n.filter((s) => s.name !== "context" && !Cn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const Gk = 0.9, ld = 0.4, qk = 0.3, Kk = 0.25;
function cd(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const Yk = 0.16;
function hs(e, t) {
  for (const n of lr(e)) {
    const { material: i } = n;
    i.transparent === t || Cn(n)?.clear || (i.transparent = t, i.opacity = t ? Yk : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const ar = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !ut(t.name));
function Xk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of ar(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function Qk(e, t) {
  for (const n of ar(e)) n.visible = !t.includes(n.userData.piece.index);
}
const qi = (e, t) => ar(e).filter((n) => n.visible && n.userData.piece.index === t), Zk = 0.06, Jk = 0.25, Ar = 1e-3;
function e3(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new L();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: s, max: o } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? o.x : s.x, c & 2 ? o.y : s.y, c & 4 ? o.z : s.z), t.forEach((u, d) => {
        const f = i.dot(u);
        l.lo[d] = Math.min(l.lo[d], f), l.hi[d] = Math.max(l.hi[d], f);
      });
    n.set(a, l);
  }
  return n;
}
const t3 = (e, t) => e.lo[0] < t.hi[0] - Ar && t.lo[0] < e.hi[0] - Ar && e.lo[1] < t.hi[1] - Ar && t.lo[1] < e.hi[1] - Ar, ud = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function xm(e, t, n = [0, 0, 1]) {
  const i = ar(e), r = new L(...n).normalize(), s = new L().crossVectors(r, Math.abs(r.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), o = [s, new L().crossVectors(r, s), r], a = e3(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), d = Zk * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, x], [b, w]) => x.lo[2] - w.lo[2] || ud(w) - ud(x) || g - b
  ), p = /* @__PURE__ */ new Map();
  for (const [g, x] of f) {
    let b = 0;
    for (const [w, v] of p) {
      const k = a.get(w);
      t3(x, k) && (b = Math.max(b, k.hi[2] + v + d - x.lo[2]));
    }
    p.set(g, b);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), w = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - m[v]) * Jk);
    g.position.copy(o[0]).multiplyScalar(w[0]).addScaledVector(o[1], w[1]).addScaledVector(r, p.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function dd(e, t, n, i) {
  const s = t.intersectObjects(lr(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const n3 = 5592405, i3 = 0.75;
function r3(e, t) {
  for (const n of ar(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? n3 : 0);
    for (const r of n.children) r instanceof ht && r.material.color.copy(qr(pa(n), i ? i3 : void 0));
  }
}
const lr = (e) => e.children.filter((t) => t.isMesh && !ut(t.name) && t.name !== "target");
function o3(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Le();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Le();
  for (const a of lr(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new L()), s = new L(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new bt()) : new bt();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function yo(e, t = !1) {
  const n = new Le(), i = new L();
  for (const r of lr(e)) {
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
const fd = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Wg
};
function s3(e, t) {
  const n = new Se({
    ...fd,
    clippingPlanes: [t],
    side: jg,
    stencilFail: zo,
    stencilZFail: zo,
    stencilZPass: zo
  }), i = new Se({
    ...fd,
    clippingPlanes: [t],
    side: _g,
    stencilFail: Bo,
    stencilZFail: Bo,
    stencilZPass: Bo
  });
  return [n, i].map((r) => new ie(e.geometry, r));
}
function a3(e, t, n, i) {
  const r = new Nt();
  r.setAttribute("position", new tt(new Float32Array(e), 3));
  const s = new Se({
    color: dm(t, i),
    transparent: !0,
    opacity: Ck[t],
    side: dt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new ie(r, s);
}
function l3(e, t, n) {
  const i = new Nt();
  i.setAttribute("position", new tt(new Float32Array(e), 3));
  const r = new oi(
    new La(i, 1),
    new Tt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function c3(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new Nt();
  o.setAttribute("position", new tt(new Float32Array(s), 3));
  const a = new fe(), l = new oi(o, new Tt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new oi(
    o,
    new Tt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new ie(new di(1, 12, 8), new Se({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const ps = { color: Ie.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function u3(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new ie(new di(1, 12, 8), new Se({ ...ps, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new ht(new tn().setPositions(l), new Ft({ ...ps, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Nt();
  o.setAttribute("position", new tt(e.slice(), 3));
  const a = new ie(o, new Se({ ...ps, opacity: s, side: dt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function d3(e, t, n) {
  const i = new fe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new ht(new tn().setPositions(a), new Ft({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Et() ? 10135221 : 4871523, 1.75, 1), r(o, Ie.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Fl(e[a].toArray(), "fail", n, Ie));
  return i;
}
function f3(e, t, n, i) {
  const r = new fe();
  if (e.length === 0) return r;
  const s = new di(1, 12, 8), o = new Se({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new ie(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Nt();
    c.setAttribute("position", new tt(new Float32Array([...a, ...l]), 3));
    const u = new oi(
      c,
      new Tt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Fl(e, t, n, i) {
  const r = new Se({ color: dm(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new ie(new di(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const h3 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function xe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), h3(n.material));
  });
}
function ma(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function bm(e, t, n, i = new et()) {
  if ("axis" in e) {
    const r = new L(...e.origin);
    return i.makeRotationAxis(new L(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function p3(e, t) {
  const n = new et();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? ma(t.track, i) : -1;
    t && r >= 0 ? bm(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Oo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function m3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Oo) ? "mm" : "°";
}
function g3(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Oo(a)) {
    const l = a[0], c = a[a.length - 1], u = new L(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new ft((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new ft(Math.min(260, s * 0.45), 0);
}
function y3(e, t) {
  const n = hd(e, t.children.filter((i) => !ut(i.name)));
  return n.path.length ? n : hd(e, t.children);
}
function hd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((p) => "axis" in e ? ma(e, p) >= 0 : ma(e, p) === o), l = a.flatMap((p) => {
      const m = p.geometry.getAttribute("position"), g = Math.ceil(m.count / 4e3);
      return Array.from({ length: Math.ceil(m.count / g) }, (x, b) => new L().fromBufferAttribute(m, b * g));
    });
    if (!l.length) continue;
    const c = l.reduce((p, m) => p.add(m), new L()).divideScalar(l.length), u = new L();
    if ("axis" in e) {
      const p = new L(...e.axis).normalize(), m = new L(...e.origin), g = (v) => v.clone().sub(m).addScaledVector(p, -v.clone().sub(m).dot(p)), x = Math.max(...l.map((v) => g(v).length()));
      let b = g(c);
      b.length() < x * 0.05 && (b = g(l.reduce((v, k) => g(k).length() > g(v).length() ? k : v)));
      const w = l.map((v) => v.clone().sub(m).dot(p));
      u.copy(m).addScaledVector(p, (Math.min(...w) + Math.max(...w)) / 2).addScaledVector(b.normalize(), x * 1.12);
    } else {
      const p = e.matrices[o], m = p[i === n ? 0 : n], g = new L(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      Oo(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((x) => x.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(bm(e, m, o))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function x3(e, t, n, i) {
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
const b3 = (e) => "matrices" in e && e.matrices.every(Oo);
function w3({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = O({ handle: null, tag: null }), o = O(null), a = O(!1), [l, c] = F(!1), u = () => {
    o.current = null, c(!1);
  }, d = (b) => (w) => {
    s.current[b] = w, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = b3(t), p = Ro(), m = m3(t), g = t.positions[n] !== t.at, x = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: d("handle"),
        type: "button",
        tabIndex: -1,
        "aria-hidden": "true",
        "data-motion": t.name,
        title: f ? "Drag to slide it" : "Drag to swing it",
        className: "group absolute top-0 left-0 z-20 grid size-8 cursor-grab touch-none place-items-center rounded-full outline-none active:cursor-grabbing pointer-coarse:size-11",
        style: { visibility: "hidden" },
        onPointerDown: (b) => {
          if (a.current = !1, b.button !== 0) return;
          const w = i()[n], v = b.currentTarget.offsetParent?.getBoundingClientRect();
          !w || !v || (b.currentTarget.setPointerCapture(b.pointerId), o.current = { id: b.pointerId, dx: w.x - (b.clientX - v.left), dy: w.y - (b.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (b) => {
          b.stopPropagation();
          const w = o.current, v = b.currentTarget.offsetParent?.getBoundingClientRect();
          if (!w || w.id !== b.pointerId || !v) return;
          const k = x3(i(), w.frame, b.clientX - v.left + w.dx, b.clientY - v.top + w.dy);
          k !== w.frame && (w.frame = k, a.current = !0, r(k));
        },
        onPointerUp: (b) => {
          a.current && b.stopPropagation(), u();
        },
        onWheel: (b) => b.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", b.nativeEvent)),
        onLostPointerCapture: u,
        onPointerCancel: u,
        children: /* @__PURE__ */ h("span", { className: "grid size-[18px] place-items-center rounded-full border border-panel-edge bg-ground text-ink-soft shadow-[var(--shadow-control)] transition-colors group-hover:border-ink group-hover:text-ink group-active:border-ink group-active:text-ink pointer-coarse:size-6", children: /* @__PURE__ */ h("svg", { width: "12", height: "12", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ h("path", { d: f ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) }) })
      }
    ),
    /* @__PURE__ */ h(
      "div",
      {
        ref: d("tag"),
        "aria-hidden": "true",
        "data-motion-at": t.name,
        hidden: !l && !g,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: m === "mm" ? p(x) : `${x}°`
      }
    )
  ] });
}
const Il = 5e3, ms = 1e4, gs = /* @__PURE__ */ new WeakMap();
function mi(e) {
  if (gs.has(e)) return gs.get(e);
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
  return gs.set(e, n), n;
}
function ci(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const qe = (e, t) => new L(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function wm(e) {
  const t = e.length, n = e.reduce((m, g) => m + g[0], 0) / t, i = e.reduce((m, g) => m + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [m, g] of e) {
    const [x, b] = [m - n, g - i], w = x * x + b * b;
    r += x * x, s += x * b, o += b * b, a += x * w, l += b * w;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), p = Math.max(...e.map(([m, g]) => Math.abs(Math.hypot(m - n - u, g - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: p };
}
function v3(e) {
  const t = e.length / 9;
  if (t > Il) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [T, E, C] = [qe(e, k * 3), qe(e, k * 3 + 1), qe(e, k * 3 + 2)], N = E.sub(T).cross(C.sub(T));
    r.push(N.length()), i = Math.max(i, r[k]), n.push(N.normalize());
  }
  const s = n.filter((k, T) => r[T] > i * 1e-3);
  let o = new L();
  for (const k of s) {
    const T = new L().crossVectors(s[0], k);
    T.lengthSq() > o.lengthSq() && (o = T);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((k) => Math.abs(k) > 1e-3) < 0 && o.negate(), s.some((k) => Math.abs(k.dot(o)) > 4e-3))) return null;
  const l = new L().crossVectors(o, Math.abs(o.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), c = new L().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const T = qe(e, k);
    u.push([T.dot(l), T.dot(c)]), d = Math.min(d, T.dot(o)), f = Math.max(f, T.dot(o));
  }
  const p = wm(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, T]) => Math.round(Math.atan2(T - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, T) => k - T);
  if (m.length < 4) return null;
  const g = m.map((k, T) => (m[(T + 1) % m.length] - k + 360) % 360 || 360).sort((k, T) => T - k), x = g[0] < 60 && g[0] < g[1] * 1.8, b = qe(e, 0).add(qe(e, 1)).add(qe(e, 2)).divideScalar(3), w = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = b.sub(w);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: w, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: x ? 360 : 360 - g[0], step: x ? g[0] : g[1] };
}
function ui(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Il ? null : v3(ci(e, t.faces[n]))), t.round.get(n);
}
const vm = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Je = (e) => [e.x, e.y, e.z], xt = (e) => `${Math.round(e.x * ms)},${Math.round(e.y * ms)},${Math.round(e.z * ms)}`;
function km(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [qe(e, n * 3), qe(e, n * 3 + 1), qe(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(xt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function ga([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function k3(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(xt(p), [...n.get(xt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(xt(f)) ?? []).filter((b) => b !== p);
    if (m.length !== 1) return null;
    const [g, x] = m[0];
    return xt(g) === xt(f) ? [g, x] : [x, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), s = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, o = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && s(f, p) > 0.3 && s(f, p) < 25 && o(p) < o(f) * 3 && o(f) < o(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let x = 0; x < e.length; x++) {
      const b = (n.get(xt(g[1])) ?? []).filter((k) => k !== m), w = i(g[1], m);
      if (!w || b[0] === t) break;
      const v = s(g, w);
      if (l ? v > 25 || o(w) > o(g) * 3 : v > 0.5) break;
      p.push(w[1]), m = b[0], g = w;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && xt(u[u.length - 1]) === xt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Un = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Je(e[n]), ...Je(t), ...Je(t)]) : [0, 1, 2].flatMap(() => Je(e[0]))), pd = (e) => e[0].distanceTo(e[e.length - 1]);
function Ki(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Je(n.clone().applyMatrix4(e.matrix)), normal: Je(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Je(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Un([n]) }), f = mi(o);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > Il) return d();
  const m = ci(o, f.faces[p]);
  if (r > 0) {
    let b = null;
    f.border.has(p) || f.border.set(p, km(m));
    const w = f.border.get(p);
    for (const v of w) {
      const k = ga(v, n).distanceTo(n);
      k <= r && (!b || k < b.far) && (b = { line: v, far: k });
    }
    if (b) {
      const { points: v, curved: k } = k3(w, b.line), T = [v[0], v[v.length - 1]].find((H) => H.distanceTo(n) <= r), E = xt(v[0]) === xt(v[v.length - 1]);
      if (T && !E && pd(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(T) }, mesh: e, shape: Un([T]) };
      if (!k) return { feature: { ...c, kind: "edge", length: pd(v) }, mesh: e, shape: Un(v) };
      const [C, N, S] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], A = N.clone().sub(C).cross(S.clone().sub(C)).normalize(), V = N.clone().sub(C).normalize(), z = new L().crossVectors(A, V), W = A.lengthSq() ? wm(v.map((H) => [H.dot(V), H.dot(z)])) : null, he = v.every((H) => Math.abs(H.clone().sub(C).dot(A)) < 0.01), ae = Math.max(...v.slice(1).map((H, _) => H.distanceTo(v[_]))), B = v.slice(1).reduce((H, _, Z) => H + _.distanceTo(v[Z]), 0);
      if (W && he && W.off < 5e-3 + W.r * 5e-4) {
        const H = V.clone().multiplyScalar(W.x).addScaledVector(z, W.y).addScaledVector(A, C.dot(A)), _ = W.r - Math.sqrt(Math.max(0, W.r ** 2 - (ae / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: W.r * 2, axis: Je(A.transformDirection(e.matrix)), center: u(H), slack: _ },
          mesh: e,
          shape: Un(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: ae / 8 }, mesh: e, shape: Un(v) };
    }
  }
  const g = ui(o, f, p);
  if (g) {
    const b = f.faces.flatMap((E, C) => {
      const N = ui(o, f, C);
      return N && vm(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
    }), v = Math.min(360, b.reduce((E, C) => E + C.other.turn, 0)) > 350, [k, T] = [Math.min(...b.map((E) => E.other.lo)), Math.max(...b.map((E) => E.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: T - k,
        axis: Je(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + T) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: b.length > 1 ? ci(o, b.flatMap((E) => f.faces[E.i])) : m
    };
  }
  let x = !0;
  for (let b = 0; x && b < m.length / 3; b++) x = Math.abs(qe(m, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: m };
}
function M3({ feature: e, mesh: t }) {
  const n = new L(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Un([n]) };
}
function S3(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = mi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = ui(o.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const p = f < 0 ? d.hi : d.lo, m = (p - a.origin.dot(d.axis)) / f;
      if (m <= 0 || n && m >= n.far) return;
      a.at(m, new L()).sub(d.foot).addScaledVector(d.axis, -p).length() < d.radius && (n = { mesh: o, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new L()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Ki(i.mesh, i.triangle, r, new L(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Je(e.direction.clone().negate()) } }, far: i.far } : null;
}
function A3(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = mi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : ui(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = ci(o.geometry, c.slice(0, 1)), p = qe(f, 0).add(qe(f, 1)).add(qe(f, 2)).divideScalar(3), m = Ki(o, c[0], p, new L(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const w = ui(o.geometry, a, b);
        w && vm(d, w) && w.lo < d.hi - 0.01 && w.hi > d.lo + 0.01 && l.add(b);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const T3 = new L(), C3 = new L();
function P3(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (p) => Math.max(0, Math.min(1, p));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const p = r.dot(o);
    if (l < 1e-12) d = u(-p / a);
    else {
      const m = r.dot(s), g = a * l - m * m;
      d = g > 1e-12 ? u((m * c - p * l) / g) : 0, f = (m * d + c) / l, f < 0 ? (f = 0, d = u(-p / a)) : f > 1 && (f = 1, d = u((m - p) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(f).add(n)];
}
function md(e, t, n) {
  const i = n.getNormal(new L());
  if (!i.lengthSq()) return null;
  const [r, s] = [T3.copy(e).sub(n.a).dot(i), C3.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function N3(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...P3(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [md(i[l], i[(l + 1) % 3], t), md(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new L()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new L()), l);
  return s;
}
function gd(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => qe(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Pf(r, s, o), lo: Je(a), hi: Je(l) };
  });
}
const yd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function E3(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [gd(e.shape, e.mesh.matrix), gd(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: yd(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      yd(a, c) >= o.far ** 2 || (o = N3(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Je(o.from), to: Je(o.to) };
}
function D3(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new L(...i.at).distanceTo(new L(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : E3(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new L(...i.axis);
    if (Math.abs(c.dot(new L(...r.axis))) > 0.9999) {
      const u = new L(...r.center).sub(new L(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const L3 = 20, R3 = 40, xd = 1.8, V3 = 60, ys = (e) => [e.x, e.y, e.z];
function bd(e, t, n, i) {
  const r = mi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = ui(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = ci(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new L().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function O3(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new L(), new L(), new L()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? mi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((w, v) => w.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((w) => !o(w, r) && !o(w, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = bd(t, n, i, m), x = bd(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(x.normal)))) * 180 / Math.PI >= (g.sure && x.sure ? L3 : R3) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function F3(e, t, n, i, r, s) {
  const o = mi(t.geometry);
  if (!o) return null;
  const a = (m, g, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: m, at: ys(g), normal: ys(r), shown: ys(g.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Ki(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [x, b] = [0, 3].map((k) => new L().fromArray(l.shape, g + k)), w = ga([x, b], i), v = w.distanceTo(i);
      (!m || v < m.far) && (m = { at: w, a: x, b, far: v });
    }
    if (m && O3(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = Ki(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = km(ci(t.geometry, u)), f = (m) => d.reduce((g, x) => Math.min(g, ga(x, m).distanceTo(m)), 1 / 0);
  if (f(i) >= xd) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / V3);
  for (let m = 0; m < u.length; m += p) {
    const [g, x, b] = [0, 3, 6].map((w) => new L().fromArray(c.shape, m * 9 + w));
    if (f(g.add(x).add(b).divideScalar(3)) >= xd) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function YS(e, t, n) {
  const i = new Ds().setFromQuaternion(new bt().setFromUnitVectors(new L(0, 0, 1), new L(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const I3 = 2;
function z3(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new L(), new L(), new L()];
  for (const f of e) {
    f.updateMatrix();
    const p = f.geometry.getAttribute("position"), m = f.geometry.index, g = m ? m.count : p.count;
    for (let x = 0; x < g; x += 3) {
      let b = 0;
      for (let w = 0; w < 3; w++) {
        const v = l[w].fromBufferAttribute(p, m ? m.getX(x + w) : x + w).applyMatrix4(f.matrix).dot(r) - o;
        if (v > 0.02) return null;
        v > -0.02 && b++;
      }
      if (b === 3) for (const w of l) a.push(w.x, w.y, w.z);
    }
  }
  if (B3(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new L(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function B3(e, t) {
  if (!e.length) return !0;
  const n = new L().crossVectors(t, Math.abs(t.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), i = new L().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new L(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < I3) return !0;
  }
  return !1;
}
function wd(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function $3(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
  function l(f, p) {
    (f.x !== p.x || f.y !== p.y) && t.pan(p.x - f.x, p.y - f.y);
    const m = p.span / f.span;
    m > 0 && Number.isFinite(m) && m !== 1 && t.pinchAt(p.x, p.y, m);
  }
  function c(f) {
    const { start: p, points: m } = f.detail;
    if (!m) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!p && !a) return;
    const [g, x] = m.map(([w, v]) => ({ clientX: w * innerWidth, clientY: v * innerHeight }));
    if (p) {
      if (![g, x].every((w) => document.elementFromPoint(w.clientX, w.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = wd(g, x);
    a && !p && l(a, b), a = b;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(f) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = f.targetTouches;
    if (p.length !== 2) {
      s = null;
      return;
    }
    f.preventDefault(), n();
    const m = wd(p[0], p[1]);
    s && f.type === "touchmove" && l(s, m), s = m;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: p, clientY: m, scale: g } = f, x = { x: p, y: m, span: g };
    f.type === "gesturechange" && o && !s && l(o, x), o = f.type === "gestureend" ? null : x;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
class j3 extends h0 {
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
const vd = 0.9, kd = 2.4, W3 = 1.6, _3 = 1.5, Md = 300, U3 = 1e3, Hn = [], H3 = [0, 0, 0, 0, 0, 0], Mm = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ze = null, zl = -1 / 0, Sd = 0, Sm = -1 / 0;
const Bl = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Hn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, $l = () => performance.now() - Sm < U3 || !!document.querySelector("dialog[open], [aria-modal='true']");
function Ad(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Sm = performance.now());
}
function XS({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Sd;
  Sd = t, e.some((s) => s) && (zl = performance.now());
  const r = Bl();
  if (!r || $l()) {
    Ze = null;
    return;
  }
  Ze = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** _3 * n), steps: Mm, at: performance.now() } : null, Ze && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function QS(e, t = 1) {
  zl = performance.now();
  const n = Bl();
  if (!n || $l()) return;
  const i = (s) => (Ze?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ze = { axes: H3, steps: r, at: performance.now() }, n.wake();
}
function G3(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Hn.length || window.addEventListener("keydown", Ad, !0), Hn.push(i);
  const s = (o) => {
    performance.now() - zl > Md || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ze && !r) return !1;
      const o = performance.now();
      if (Ze && (o - Ze.at > Md || $l()) && (Ze = null), !Ze || !t.enabled || Bl() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: p } = Ze;
      Ze = { ...Ze, steps: Mm };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * vd * a + p.right) * m,
        (u * vd * a + p.sink) * m,
        -(f * kd * a + p.twist),
        d * kd * a + p.tip,
        Math.exp(c * W3 * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Hn.splice(Hn.indexOf(i), 1), !Hn.length && (window.removeEventListener("keydown", Ad, !0), Ze = null);
    }
  };
}
const Qt = 8;
function q3(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (p) => Math.max(Qt, Math.min(p, n.width - Qt - t.width)), a = e.top - s - Qt, l = n.height - e.bottom - s - Qt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(Qt, n.height - e.top + s) } : { top: Math.max(Qt, e.bottom + s) },
    maxWidth: n.width - 2 * Qt,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * Qt))
  };
}
function Am(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Ge(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), m = q3(
        u,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
      ), g = (x) => x === void 0 ? "auto" : `${x}px`;
      Object.assign(c.style, {
        left: g(m.left),
        right: g(m.right),
        top: g(m.top),
        bottom: g(m.bottom),
        maxWidth: g(Math.min(f, m.maxWidth)),
        maxHeight: g(Math.min(p, m.maxHeight))
      });
    }, l = (c) => {
      e.current?.contains(c.target) || a();
    };
    return a(), window.addEventListener("resize", a), window.addEventListener("scroll", l, !0), () => {
      window.removeEventListener("resize", a), window.removeEventListener("scroll", l, !0);
    };
  }, [e, t, n, i, r, s, o]);
}
const K3 = ce.out;
function jl({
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
  onOpenChange: f,
  filter: p
}) {
  const [m, g] = F(!1), [x, b] = F(""), w = O(null), v = O(null), k = O(null), T = pt(), E = O(f);
  E.current = f, I(() => {
    E.current?.(m), m || b("");
  }, [m]);
  const C = x.trim().toLowerCase(), N = C ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(C)) : t;
  return Am(v, k, m, { align: n, above: i, gap: r }), Ge(() => {
    const S = v.current, A = m && p ? S?.querySelector("[aria-checked=true]") : null;
    S && A && A.offsetTop + 3 * A.offsetHeight > S.clientHeight && (S.scrollTop = A.offsetTop - (S.clientHeight - A.offsetHeight) / 2);
  }, [m]), I(() => {
    if (!m) return;
    const S = (V) => {
      const z = V.target;
      !w.current?.contains(z) && !v.current?.contains(z) && g(!1);
    }, A = (V) => {
      V.key === "Escape" && (g(!1), k.current?.focus());
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", A);
    };
  }, [m]), /* @__PURE__ */ M("div", { ref: w, className: G("relative", s), children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: k,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": T,
        disabled: u,
        onClick: (S) => {
          S.preventDefault(), S.stopPropagation(), g((A) => !A);
        },
        onKeyDown: (S) => {
          if ((S.key !== "Escape" || m) && S.stopPropagation(), S.key === "Escape" && g(!1), S.key === "Tab" && !S.shiftKey && m) {
            const A = Td(v.current)[0];
            if (!A) return;
            S.preventDefault(), A.focus({ preventScroll: !0 });
          }
        },
        className: G(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(m) : /* @__PURE__ */ h(J, { name: "dots" })
      }
    ),
    Pm(
      /* @__PURE__ */ h(Ye, { children: m ? /* @__PURE__ */ M(
        Cm,
        {
          id: T,
          ref: v,
          onKeyDown: (S) => {
            const A = Td(v.current);
            if (S.key === "ArrowDown" || S.key === "ArrowUp") {
              S.preventDefault();
              const V = A.indexOf(document.activeElement);
              return A[(V + (S.key === "ArrowDown" ? 1 : -1) + A.length) % A.length]?.focus();
            }
            S.key === "Tab" && document.activeElement === (S.shiftKey ? A[0] : A[A.length - 1]) && (k.current?.focus({ preventScroll: !0 }), S.shiftKey ? S.preventDefault() : g(!1));
          },
          className: G(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            p ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            p ? /* @__PURE__ */ M("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(J, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: Y3,
                  value: x,
                  onChange: (S) => b(S.target.value),
                  onKeyDown: (S) => {
                    S.key === "Enter" && N[0] && (N[0].onSelect(), g(!1));
                  },
                  placeholder: p,
                  "aria-label": p,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            p && N.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              ya,
              {
                items: N,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              ya,
              {
                items: c,
                onPick: (S) => {
                  S.onSelect(), g(!1);
                }
              }
            ) }) : null,
            l ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: l }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function Tm() {
  const [e, t] = F(null), [n, i] = F(), r = O(null), s = pt();
  Ge(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), I(() => {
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
  }, a = Pm(
    /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(
      Cm,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          ya,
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
function ya({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(q, { children: e.map((i, r) => /* @__PURE__ */ M(Na, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ M(q, { children: [
      r > 0 ? /* @__PURE__ */ h("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ h("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ M(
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
        className: G(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(J, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(J, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Cm({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = Wb();
  return /* @__PURE__ */ h(
    K.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: K3 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function Y3(e) {
  e?.focus({ preventScroll: !0 });
}
const Td = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function Pm(e) {
  return typeof document < "u" ? Oa(e, document.body) : e;
}
const Ue = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Nm = Object.keys(Ue);
function $n(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Ue[e].map((d, f) => d + a * n[f] + l * i[f]), u = Nm.filter((d) => Ue[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const X3 = [
  $n("Front", "rotateY(0deg)", Ue.Right, Ue.Top),
  $n("Right", "rotateY(90deg)", Ue.Back, Ue.Top),
  $n("Back", "rotateY(180deg)", Ue.Left, Ue.Top),
  $n("Left", "rotateY(-90deg)", Ue.Front, Ue.Top),
  $n("Top", "rotateX(90deg)", Ue.Right, Ue.Back),
  $n("Bottom", "rotateX(-90deg)", Ue.Right, Ue.Front)
];
function Q3(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Z3({ onSave: e, onClose: t }) {
  const [n, i] = F(""), [r, s] = F(!1), [o, a] = F(null);
  return /* @__PURE__ */ M(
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
        /* @__PURE__ */ h("label", { htmlFor: "view-name", className: "text-caption text-muted", children: "Name this view" }),
        /* @__PURE__ */ h(
          "input",
          {
            id: "view-name",
            ref: J3,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ M("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Te, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Te, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const J3 = (e) => e?.focus({ preventScroll: !0 });
function eM({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = F(""), [c, u] = F(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ M(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: X3.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: g, direction: x, center: b }) => /* @__PURE__ */ h(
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
                  l(""), t(x);
                },
                children: b && /* @__PURE__ */ h("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: f })
              },
              g
            ))
          },
          f
        )) }) }),
        /* @__PURE__ */ M("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ h("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ h(
            jl,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ h(J, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...Nm.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(Ue[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(Z3, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const tM = (e, t) => Math.min(e / 5, t / 110);
function nM(e, t, n) {
  const i = e.diameter / 2, r = tM(i, n);
  return [-1, 1].map((s) => {
    const o = new L().setComponent(e.axis, s), a = new ie(
      new Hg(i - r / 2, i + r / 2, 96),
      new Se({
        toneMapped: !1,
        color: 1517367,
        side: dt,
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
const iM = 5088255, xa = () => Et() ? 7189503 : 2847945, ba = 9226495, Cd = 1.5, pn = Math.PI / 180, rM = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function oM({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new di(t / 2, 24, 16);
  if (e === "cylinder") return new Gg(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new ft(c, u));
    return new qg(l, 40).rotateX(Math.PI / 2);
  }
  return new Da(t, n, i);
}
function Em(e) {
  let t = [new L()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new L(...i), o)));
  return t;
}
function wa(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new fe(), r = new fe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Se({ color: iM, opacity: n, ...s }), a = new Ft({ color: t ? ba : xa(), linewidth: Cd, ...s }), l = new Ft({ color: t ? ba : xa(), linewidth: Cd, ...s, opacity: 0.4 }), { motion: c } = e, u = new fe();
  if (c?.kind === "hinge") {
    const d = new bt().setFromAxisAngle(new L(...rM[c.axis]), c.angle * pn), f = new L(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new et().makeRotationFromEuler(new Ds(d.rotate[0] * pn, d.rotate[1] * pn, d.rotate[2] * pn, "XYZ")).multiply(new et().makeRotationFromEuler(new Ds(f[0] * pn, f[1] * pn, f[2] * pn))).setPosition(...d.at), m = oM(d).applyMatrix4(p), g = new tn().fromEdgesGeometry(new La(m, 25));
    for (const x of Em(d)) {
      const b = new ie(m, o), w = new ht(g, a);
      if (b.position.copy(x), w.position.copy(x), b.renderOrder = 3, w.renderOrder = 4, r.add(b, w), c?.moves.includes(d.label)) {
        const v = new ht(g, l);
        v.position.copy(x), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function xo(e) {
  return e.updateWorldMatrix(!0, !0), new Le().setFromObject(e.children[0]);
}
function sM(e) {
  e.traverse((t) => {
    t instanceof ht && t.material.color.getHex() !== ba && t.material.color.setHex(xa());
  });
}
function aM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Em(o).map((a) => a.add(new L(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new L()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const lM = ["x", "y", "z"], cM = 0.25;
function Dm(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new L());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function uM(e, t) {
  const n = [], i = new Pf(), r = new L();
  for (const s of e.children) {
    if (!s.isMesh || ut(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new Nt().setAttribute("position", new tt(new Float32Array(n), 3)) : null;
}
function dM(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Dm(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new L()).toArray(),
      at: l.getCenter(new L()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: lM[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new fe().add(
    wa({ shapes: i, motion: null }, !1, cM),
    wa({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = uM(t, l);
    if (!u) continue;
    const d = new ie(u, new Se({ color: 5088255, opacity: 0.45, side: dt, ...a })), f = new ht(
      new tn().fromEdgesGeometry(new La(u)),
      new Ft({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const fM = 5813488;
function hM(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), s = new Int32Array(i), o = [];
  for (let g = 0; g < i; g++) {
    const x = [e[3 * g], e[3 * g + 1], e[3 * g + 2]], b = x.map((v) => Math.round(v * 100)).join(), w = r.get(b);
    s[g] = w ?? o.length, w === void 0 && (r.set(b, o.length), o.push(x));
  }
  const a = o.map(() => []), l = t ? t.length : i;
  for (let g = 0; g < l; g += 3) {
    const [x, b, w] = [0, 1, 2].map((v) => s[t ? t[g + v] : g + v]);
    for (const [v, k] of [[x, b], [b, w], [w, x]]) {
      const T = Math.hypot(o[v][0] - o[k][0], o[v][1] - o[k][1], o[v][2] - o[k][2]);
      a[v].push([k, T]), a[k].push([v, T]);
    }
  }
  const c = new Float64Array(o.length).fill(1 / 0);
  let u = 0;
  o.forEach((g, x) => {
    Math.hypot(g[0] - n[0], g[1] - n[1], g[2] - n[2]) < Math.hypot(o[u][0] - n[0], o[u][1] - n[1], o[u][2] - n[2]) && (u = x);
  }), c[u] = 0;
  const d = [[0, u]], f = (g, x) => d[g][0] < d[x][0], p = (g, x) => [d[g], d[x]] = [d[x], d[g]];
  for (; d.length; ) {
    const [g, x] = d[0], b = d.pop();
    if (d.length) {
      d[0] = b;
      for (let w = 0; ; ) {
        const v = 2 * w + 1;
        if (v >= d.length) break;
        const k = v + 1 < d.length && f(v + 1, v) ? v + 1 : v;
        if (!f(k, w)) break;
        p(k, w), w = k;
      }
    }
    if (!(g > c[x])) {
      for (const [w, v] of a[x])
        if (!(g + v >= c[w])) {
          c[w] = g + v, d.push([c[w], w]);
          for (let k = d.length - 1; k && f(k, k - 1 >> 1); k = k - 1 >> 1) p(k, k - 1 >> 1);
        }
    }
  }
  const m = c.reduce((g, x) => Number.isFinite(x) ? Math.max(g, x) : g, 0) || 1;
  return Float32Array.from(s, (g) => Math.min(c[g] / m, 1));
}
function pM(e, { piece: t, from: n }) {
  const i = qi(e, t), r = new Le();
  for (const o of qi(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new L()));
      a.setAttribute("along", new tt(hM(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new Ae(fM) }, u.vertexShader = `attribute float along;
varying float vAlong;
${u.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
vAlong = along;`), u.fragmentShader = `uniform float reach;
uniform vec3 water;
varying float vAlong;
${u.fragmentShader}`.replace("#include <color_fragment>", `#include <color_fragment>
if (vAlong < reach) diffuseColor.rgb = water;`);
    }, l.needsUpdate = !0), c;
  });
  return (o) => s.forEach((a) => a.value = o);
}
const Pd = 0.6, mM = 0.8, Nd = 0.88, xs = 2;
function gM(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * xs;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(xs, xs), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function yM(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new L()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [s, o, a].map((k, T) => k.fromArray(e, 3 * (t ? t[d + T] : d + T)));
    c.subVectors(p, f).cross(l.subVectors(m, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const x = new L(-c.y, c.x, 0).normalize(), b = new L().crossVectors(c, x), w = [c.x, c.y, c.z, c.dot(f)].map((k) => Math.round(k * 50)).join(), v = r.get(w) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const k of [f, p, m]) [k.dot(x), k.dot(b)].forEach((T, E) => {
      v.low[E] = Math.min(v.low[E], T), v.top[E] = Math.max(v.top[E], T);
    });
    v.area += g, r.set(w, v);
  }
  for (const [d, { facing: f, low: p, top: m, area: g }] of r) {
    const [x, b] = [m[0] - p[0], m[1] - p[1]];
    if (Math.abs(x - n) > Pd || Math.abs(b - i) > Pd || g < 0.7 * x * b) continue;
    const w = new L(-f.y, f.x, 0).normalize(), v = new L().crossVectors(f, w), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(w, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: b };
  }
  return null;
}
function xM(e, { piece: t, size: n, dots: i }) {
  const r = qi(e, t).flatMap((u) => {
    const d = yM(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? gM(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new Kg(s);
  a.colorSpace = Ra;
  const l = new ie(new Xi(o.high * Nd, o.high * Nd), new Se({ map: a, toneMapped: !1 })), c = new L(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new et().makeBasis(c, new L().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, mM))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const Ed = 2.25;
class bM {
  constructor() {
    this.mask = new Yg(1, 1, { samples: 4 }), this.flat = new Se({ color: 16777215 }), this.pieces = new eo(), this.screen = new eo(), this.eye = new Xg(-1, 1, 1, -1, 0, 1), this.ink = new Nf({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new ft() }, color: { value: new Ae() } },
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
    }), this.screen.add(new ie(new Xi(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new ft());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Ed * t.getPixelRatio() / s.x, Ed * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new ie(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const wM = 5857901, Dd = 0.03, vM = 0.2, Lm = (e) => new Rf(e.map(([t, n]) => new ft(t, n)));
function Ld(e, t, [n, i, r, s]) {
  const o = new Lf(Lm(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new Jg(l, 2)), o;
}
function kM(e, t) {
  const n = new fe();
  n.applyMatrix4(new et().fromArray(e.matrix));
  const i = new Pn({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new ie(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(Ld(e.board, Dd, e.picture), i);
  for (const s of e.blocks) {
    const o = new Zg(Lm(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new Pn({ color: s.side, metalness: 0, roughness: 0.6, side: dt })), r(Ld(s.outline, s.high + Dd, e.picture), i);
  }
  return n;
}
function MM(e, t, n) {
  const i = new fe(), r = new Qg();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = Ra, o.anisotropy = 8, i.add(kM(s, o));
  }
  for (const s of e.cables) {
    const o = new Ef(s.points.map((l) => new L(...l)), !1, "centripetal"), a = new ie(new Df(o, s.points.length * 10, s.r, 12), new Pn({ color: Et() && Ol(new Ae(s.color)) ? wM : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const Rm = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, SM = (e, t) => e.children.filter((n) => n.name !== "context" && !sr(n.name) && Rm(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), AM = 0.15, TM = 0.75;
function CM(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = Rm(i), s = r.map(
      ({ place: l, name: c }) => sr(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...PM(i, t.faces.find((m) => m.piece === d))], p.visible = s[f] !== "gone", s[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = dt), p;
      });
      if (c) {
        i.geometry.clearGroups();
        let d = 0;
        r.forEach(({ corners: f }, p) => {
          i.geometry.addGroup(d, f, p), d += f;
        });
      }
      i.material = c ? u : u[0];
      for (const d of i.children)
        d.material.transparent = o, d.material.clippingPlanes = u[s.indexOf("held")]?.clippingPlanes ?? l.clippingPlanes, d.renderOrder = o ? 6 : 0, d.material.needsUpdate = !0;
    }
    const a = [].concat(i.material);
    if (s.forEach((l, c) => {
      l === "case" && (a[c].opacity = 1 + (AM - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (TM - 1) * n;
    }
  }
}
function PM(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new L(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new Va().setFromNormalAndCoplanarPoint(i, new L(n[12], n[13], n[14]).addScaledVector(i, vM)).applyMatrix4(e.matrixWorld)];
}
function NM(e) {
  for (const t of e.children) {
    if (!t.isMesh) continue;
    t.visible = !0;
    const n = t.userData.closed;
    if (n) {
      delete t.userData.closed;
      for (const i of [].concat(t.material)) i.dispose();
      n.split && t.geometry.clearGroups(), t.material = n.material, t.receiveShadow = n.receiveShadow, t.castShadow = n.castShadow, t.renderOrder = n.renderOrder;
      for (const i of t.children)
        Object.assign(i.material, { transparent: !1, opacity: 1, clippingPlanes: n.planes, needsUpdate: !0 }), i.renderOrder = 0;
    }
  }
}
const Rd = 22;
function EM(e, t, n, [i, r], s, o, a, l) {
  const c = (p) => {
    const m = t.localToWorld(new L(...p)).project(n);
    return [(m.x + 1) / 2 * i, (1 - m.y) / 2 * r, m.z];
  }, u = [], d = t && o ? [0, 1, 2, 3, 4, 5, 6, 7].map((p) => c([o[p & 1][0], o[p >> 1 & 1][1], o[p >> 2 & 1][2]])) : [], f = d.reduce((p, m) => p + m[0], 0) / (d.length || 1);
  e.forEach((p, m) => {
    const [g, x] = [a[m], l[m]];
    if (!g || !x) return;
    const [b, w] = t ? [c(p.from), c(p.to)] : [], v = !!b && !!w && b[2] <= 1 && w[2] <= 1;
    if (g.style.visibility = x.style.visibility = v ? "visible" : "hidden", !v) return;
    const k = g.querySelector("line");
    [["x1", b[0]], ["y1", b[1]], ["x2", w[0]], ["y2", w[1]]].forEach(([z, W]) => k.setAttribute(z, String(W))), g.querySelectorAll("circle").forEach((z, W) => {
      z.setAttribute("cx", String([b, w][W][0])), z.setAttribute("cy", String([b, w][W][1]));
    });
    const [T, E] = [x.offsetWidth, x.offsetHeight], C = (b[0] + w[0]) / 2, S = (Math.abs(C - f) < 12 ? u.some(([z]) => z < f) : C > f) ? Math.max(b[0], w[0]) + Rd : Math.min(b[0], w[0]) - Rd - T, A = Math.max(s.left + 8, Math.min(S, s.left + s.width - T - 8));
    let V = (b[1] + w[1]) / 2 - E / 2;
    for (const [z, W, he, ae] of [...u].sort((B, H) => B[1] - H[1])) A < he + 8 && z < A + T + 8 && V < ae + 8 && W < V + E + 8 && (V = ae + 8);
    V = Math.max(s.top + 8, Math.min(V, s.top + s.height - E - 8)), u.push([A, V, A + T, V + E]), x.style.transform = `translate(${Math.round(A)}px, ${Math.round(V)}px)`;
  });
}
const DM = 0.42, LM = 1.75, RM = 2.28, VM = new L(0.4, -0.9, 2.9).normalize();
class Vm {
  constructor(t) {
    this.scene = t, this.lamp = new e0(16777215, LM), this.ground = new ie(
      new Xi(1, 1),
      new t0({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.even = new n0(16777215, 0), this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = DM, t.add(this.lamp, this.lamp.target, this.ground, this.even), this.tint();
  }
  /** For a computer that is slow at drawing. */
  simple(t, { plain: n, shadow: i }) {
    this.even.intensity = n ? RM : 0, this.lamp.castShadow = i, t.shadowMap.enabled = i, this.ground.receiveShadow = i;
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t, n = !0) {
    if (t.toneMapping = i0, t.shadowMap.enabled = !0, t.shadowMap.type = r0, t.shadowMap.autoUpdate = !1, !n) return;
    const i = new o0(t), r = new p0();
    this.room?.dispose(), this.room = i.fromScene(r, 0.04), this.scene.environment = this.room.texture, r.dispose(), i.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new L()), r = n.getSize(new L()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(VM, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Et() ? 0 : 2046556), this.ground.material.opacity = Et() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let bo = null;
const Vd = /* @__PURE__ */ new WeakSet();
function Om(e = !0) {
  const t = bo;
  if (bo = null, t && Vd.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && Im(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    i.getContext().isContextLost() && r.stopImmediatePropagation();
  });
  const i = new s0({ canvas: n, antialias: e, stencil: !0 });
  return e || Vd.add(i), i;
}
function Fm(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), bo ? Im(e) : bo = e;
}
function Im(e) {
  e.forceContextLoss(), e.dispose();
}
const Od = { x: new L(1, 0, 0), y: new L(0, 1, 0), z: new L(0, 0, 1) }, OM = 0.07, FM = 0.32, Fd = 2e-3;
function IM(e, t, n) {
  const i = new Ae(e), r = Ol(i), s = new ie(
    new Xi(1, 1),
    new Nf({
      side: dt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Ae(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: a0,
      stencilFail: $o,
      stencilZFail: $o,
      stencilZPass: $o
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class zM {
  constructor(t) {
    this.plane = t, this.group = new fe(), this.on = !1, this.away = new Va(), this.caps = [], this.drawn = [], this.frame = new ht(new tn(), new Ft({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(pa(o), [...n.get(pa(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of s3(c, this.plane)) this.follow(d, c, r);
        this.follow(new ie(c.geometry, new Se({ color: o, opacity: OM, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof ht);
        u && this.follow(new ht(u.geometry, new Ft({ color: u.material.color, linewidth: 1, opacity: FM, ...i })), c, 3);
      }
      const l = IM(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Fd, Math.max(Fd, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Od[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new L()).length(), c = n.getCenter(new L());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new tn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, s = (f) => {
      const p = f.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, o = this.corners(), a = o.map((f, p) => f.clone().lerp(o[(p + 1) % 4], 0.5)).map((f) => ({ p: f, at: s(f) })).filter(({ at: f }) => f.z <= 1).sort((f, p) => p.at.x - p.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(Od[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function BM({ ref: e, section: t, onSection: n, spot: i }) {
  const r = O(null), s = () => {
    r.current = null;
  };
  return /* @__PURE__ */ h(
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
      children: /* @__PURE__ */ h("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ h("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const zm = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function $M(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * zm(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Bm(e, t, n) {
  const i = new L(...e.at), r = new L(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / zm(n))), target: t.localToWorld(i) };
}
const $m = 1e6, Id = 10, jM = 42, WM = 4e3, _M = Math.PI / 12, UM = [0.8, 0.83], zd = 1.8, HM = 2, Bd = 0.9, GM = 320, Rn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function cr(e, t) {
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
const $d = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, jd = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function qM(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? $d(t) : [], a = e ? $d(e) : [];
  for (const p of o)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const f = () => {
    if (u = 0, !d) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of o) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      u = r(f);
      return;
    }
    d = !1, jd(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), jd(o));
  };
}
const KM = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), YM = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Wl(e, t, n) {
  if (!e.controls) return !1;
  const i = new L().fromArray(t.position), r = new L().fromArray(t.target);
  if (!gm(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new L()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), ym(e.camera, n);
}
function jm(e, t) {
  return !e.controls || !gm(e.camera.position, e.controls.target, t) ? !1 : ym(e.camera, t);
}
function mn(e, t) {
  e.plate && (e.scene.remove(e.plate), xe(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? QM(e) : null, i = e.floorGrid && n === null ? t ?? ZM(e) : null;
  e.plateSize = i, n !== null && (e.plate = Dk(n, e.pitch), e.plate.position.z = e.part ? XM(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = Ek(i, e.pitch), e.keptClear && e.plate.add(Lk(e.keptClear)), e.tower && e.plate.add(Rk(e.tower)), e.scene.add(e.plate));
}
function XM(e) {
  const t = new Le();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function QM(e) {
  const { min: t, max: n } = e.part ? new Le().setFromObject(e.part) : xo(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function ZM(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Le().setFromObject(e.part) : xo(e.sketch)).getSize(new L()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function bs(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && xm(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, gi(e), va(e);
}
function ws(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? yo(e.part, e.previewing) : null;
  p3(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  gi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = yo(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    xn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Kr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (xe(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = _l(e, i);
  o.length && e.trail.add(d3(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(Fl(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ie));
  }
  e.render(!0);
}
function _l(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, y3(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Wm(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), _l(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Dn = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Wd(e, t) {
  !e.controls || !e.part || (e.leaving = Dn(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Dn(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function _d(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Dn(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Bm(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new L(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), ri(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const Ul = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new fe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(u3(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function _m(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (xe(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(Ul(e, i));
      const n = t?.gap;
      n && e.ruler.add(f3([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ie));
    }
    e.render(!0);
  }
}
function Um(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (xe(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(Ul(e, n));
    }
    e.render(!0);
  }
}
function yn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, xe(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(Ul(e, t, !0))), e.render(!0));
}
function Ud(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, _m(e, null), Um(e, null), yn(e, null), Kr(e, void 0, !1);
}
const JM = 1.1;
function Ii(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new L(), added: 0 };
}
function va(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Ii(e), e.explode) {
    const t = yo(e.part), n = t.getCenter(new L()).sub(e.box.getCenter(new L())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new u0()).radius / Math.sin(r) * JM, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const Hl = (e) => !!(e.keptClear || e.tower);
function Gl(e) {
  e.controls && (Hl(e) && e.plateSize ? Fk(e.camera, e.controls, e.plateSize) : Hm(e));
}
function Hm(e) {
  e.controls && (e.part && Hk(e.part) ? mm(e.camera, e.controls, e.part.children, e.box, ad(e.part, pm)) : or(e.camera, e.controls, e.box, e.part ? ad(e.part, hm) : void 0));
}
function Hd(e, t) {
  if (!e.part) return;
  Ii(e), e.explode && xm(e.part, 0), e.box = o3(e.part, Hl(e)), e.size = e.box.getSize(new L()).length(), e.quiet = !0, (e.framed ? jm(e, e.box) : t && Wl(e, t, e.box)) || Gl(e), e.quiet = !1, e.framed = !0;
}
function Gd(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, or(e.camera, e.controls, new Le(new L(-50, -50, 0), new L(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function e4(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), gi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = xo(e.sketch), i = n.getCenter(new L());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = xo(e.sketch), e.size = e.box.getSize(new L()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? jm(e, e.box) : t ? Wl(e, t, e.box) : !1;
  o || or(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && ri(e, r);
}
function vs(e, t, n) {
  e.sketch = t ? wa(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), e4(e, n);
}
function Si(e, t) {
  e.change && (e.root.remove(e.change), xe(e.change)), e.change = t && e.part ? dM(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Dm(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), gi(e));
}
function qd(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  Ni(e), Yr(e);
  const r = !e.outside;
  e.outside ??= Dn(e);
  const s = MM(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || Rn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    CM(n, t, cr(d, ce.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = Dn(e), u = new Le(new L(...t.box[0]), new L(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, mm(e.camera, i, SM(n, t), u, new L(...t.from), UM), e.quiet = !1, ri(e, c);
}
function Yr(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), xe(e.inside.group), e.inside = null, e.part && NM(e.part));
}
function t4(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function n4(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, t4(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Gl(e), e.quiet = !1), e.render();
  };
  if (i || Rn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Q.settle * 1e3));
    s(cr(l, ce.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Kd = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function ri(e, t, n) {
  const i = e.controls;
  if (!i || Rn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Kd(t.position, t.target), o = Kd(r.position, r.target), a = Me.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = cr(u, ce.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, p = Me.lerp(s.tilt, o.tilt, d), m = new L(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Me.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function ks(e, t, n, i) {
  if (i || Rn()) {
    if (!t) return;
    e.root.remove(t), xe(t);
    return;
  }
  const r = t ?? new fe();
  e.fading = {
    group: r,
    cancel: qM(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), xe(r), e.render();
      }
    })
  };
}
function Ni(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), xe(t.group));
}
function i4(e) {
  const t = e.controls;
  if (!t || Rn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new L(0, 0, 1), s = performance.now(), o = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, _M * cr(l, ce.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function ka(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), xe(e.purge), e.purge = null);
}
function r4(e) {
  if (!e.plate || !e.plateSize || Rn()) return !1;
  const [t, n] = e.plateSize, i = Vk(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * cr(a / zd, ce.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - zd - HM;
    if (r.opacity = c <= 0 ? Bd : Bd * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    ka(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Yd(e, t, n) {
  !t || n.current || (n.current = r4(e));
}
function o4(e, t, n, i) {
  return (e.localToWorld(new L().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function xn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(lr(e.part)));
    const n = yo(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: o4(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park($m);
  e.render();
}
function Ms(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (xe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...nM(r, e.plane, e.size));
    }
    e.render();
  }
}
function Ai(e, t, n, i) {
  for (const o of e.marks.children) xe(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = a3(o.face, o.severity, e.plane, Ie);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Pk, c.add(l3(o.face, e.plane, Ie))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Fl(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ie
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = c3(o.line, o.at, s, e.plane, Ie);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Xd(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Ss(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function gi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) sr(n.name) && (n.visible = t);
}
function As(e, t, n) {
  Qk(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, gi(e);
}
function s4(e) {
  const t = new Le();
  for (const n of e.children) {
    if (!n.isMesh || ut(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const a4 = 10;
function Yi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function l4(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((V) => V !== o), l = t.min.toArray(), c = t.max.toArray(), u = (V) => {
    const z = e.localToWorld(new L(V[0], V[1], V[2])).project(i);
    return { x: (z.x + 1) / 2 * r, y: (1 - z.y) / 2 * s, z: z.z, world: e.localToWorld(new L(V[0], V[1], V[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const V of [l, c])
    for (const z of [l, c]) {
      const W = (_) => {
        const Z = [0, 0, 0];
        return Z[o] = _[o], Z[a[0]] = V[a[0]], Z[a[1]] = z[a[1]], Z;
      }, he = u(W(l)), ae = u(W(c)), B = u(W(l.map((_, Z) => (_ + c[Z]) / 2)));
      if (B.z > 1) continue;
      const H = n === "z" ? B.x : z === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || H > f.score) && (f = { a: he, b: ae, mid: B, score: H, ends: [W(l), W(c)] });
    }
  if (!f) return null;
  const p = c[o] - l[o];
  let m = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const x = Math.hypot(m, g);
  if (!p || x < 1) return null;
  m /= x, g /= x, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  const b = f.ends[0].map((V, z) => (V + f.ends[1][z]) / 2), w = (V) => {
    const z = [...b];
    z[V] += Math.sign(b[V] - (l[V] + c[V]) / 2) * p * 0.1;
    const W = u(z);
    return { k: V, away: Math.hypot(W.x - f.mid.x, W.y - f.mid.y), right: W.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(w).sort((V, z) => z.right - V.right)[0], T = Math.sign(b[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * c4 / Math.max(k.away, 0.5), E = f.ends.map((V) => V.map((z, W) => W === k.k ? z + T : z)), C = [f.ends[0], E[0], E[1], f.ends[1]].map(u).map((V) => [V.x, V.y]);
  let N = f.mid.x - d.x, S = f.mid.y - d.y;
  const A = Math.hypot(N, S) || 1;
  return N /= A, S /= A, {
    edge: [f.mid.x, f.mid.y],
    out: [N, S],
    dir: [m, g],
    pxPerMm: x / p,
    line: C
  };
}
const c4 = 40, Tr = 14, Gm = 800;
function Qd(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new L();
  for (const m of qi(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let x = 0; x < g.count; x += Math.ceil(g.count / Gm))
      m.localToWorld(a.fromBufferAttribute(g, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, x) => Math.max(g, Math.min(m, x)), u = l.left + l.width - n.offsetWidth, d = r + Tr <= u ? r + Tr : i - Tr - n.offsetWidth >= l.left ? i - Tr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = Yi(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function u4(e) {
  const t = new Le();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function d4(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Yi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const f4 = 4;
function h4(e, t, n, i) {
  const r = [], s = new L(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / Gm);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += o)
      d.localToWorld(s.fromBufferAttribute(f, p)).project(e.camera), r.push(new ft((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new c0().setFromPoints(r).getCenter(new ft()), l = new ft(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + f4));
}
function p4(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Wm(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const A of [l.handle, l.tag]) A && (A.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: x } = e.free, b = (A, V, z, W) => Yi(e.covers, Math.max(p, Math.min(A, p + g - z)), Math.max(m, Math.min(V, m + x - W)), z, W), w = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? w, k = h4(e, _l(e, c).meshes, f, v);
    let [T, E] = b(k.x - w / 2, k.y - w / 2, w, w);
    r && Math.hypot(T + w / 2 - r[0], E + w / 2 - r[1]) < w / 2 + 12 && (T = r[0] - w - 14);
    for (let A = 0; A < 6 && s.some(([V, z]) => Math.hypot(V - T, z - E) < w); A++) T += 12;
    s.push([T, E]);
    const C = u[Math.max(0, d - 1)], N = u[Math.min(u.length - 1, d + 1)], S = Math.atan2(N.y - C.y, N.x - C.x);
    if (l.handle.style.transform = `translate(${T}px, ${E}px) rotate(${Math.abs(S) > Math.PI / 2 ? S + Math.PI : S}rad)`, l.tag) {
      const A = E - l.tag.offsetHeight - 8, V = b(T + w / 2 - l.tag.offsetWidth / 2, A < m ? E + w + 8 : A, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(V[0])}px, ${Math.round(V[1])}px)`;
    }
  }
}
const Ts = ({ scenery: e = !0, explode: t }) => e && !t;
function ZS(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = Ts(e), [x, b] = F(!1), w = x || !!e.gridfinity, v = O(null), k = O(null), T = O(null), E = O(null), C = O(null), N = O(null), S = O(e);
  S.current = e;
  const A = O(!1), V = O([]), z = O([]), W = O(/* @__PURE__ */ new WeakSet()), he = O([]), ae = O(null), B = O(null), H = O(null), _ = O([]), [Z, re] = F(0), [ze, Re] = F(null), Ut = O([]), yi = O([]), Lt = O([]), Mt = vt(() => aM(e.sketch), [e.sketch?.id]), on = O(Mt);
  on.current = Mt;
  const Ht = e.anchors ?? [], sn = e.sizes ?? [];
  I(() => {
    for (const { current: y } of e.covers ?? [])
      !y || W.current.has(y) || !T.current?.watch || (W.current.add(y), T.current.watch(y));
  });
  const ur = [...Ht.map((y) => `${y.key}@${y.point.join(",")}`), ...sn.map((y) => `${y.key}@${y.axis}`)].join("|");
  Ge(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), I(() => {
    T.current?.render();
  }, [ur]), I(() => {
    const y = k.current;
    if (!y) return;
    const D = new eo();
    D.background = new Ae(li().stage);
    const R = new Vf(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const U = new fe(), Y = new fe(), [$, X, te, le] = [new fe(), new fe(), new fe(), new fe()];
    U.add(Y, $, X, te, le), D.add(U);
    const ue = new Va(new L(0, 0, -1), $m), Be = new zM(ue);
    D.add(Be.group);
    const de = new Vm(D), P = {
      renderer: null,
      scene: D,
      camera: R,
      controls: null,
      plane: ue,
      studio: de,
      cut: Be,
      shade: !0,
      root: U,
      rims: new fe(),
      marks: Y,
      ruler: $,
      picks: X,
      hover: te,
      over: "",
      measured: [],
      chosen: null,
      trail: le,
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
      tower: e.tower,
      plateSize: null,
      pitch: Id,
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
      box: new Le(),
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
      localBox: null,
      inside: null,
      outside: null
    };
    T.current = P, y.__nurbViewer = P;
    try {
      P.renderer = Om();
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Xe = P.renderer?.domElement ?? null;
    let Kt, Yt;
    const bi = () => {
      de.furnish(P.renderer), P.render();
    };
    if (P.renderer && Xe) {
      P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, Xe.className = "block h-full w-full";
      const { renderer: pe } = P;
      de.furnish(pe), Xe.addEventListener("webglcontextrestored", bi), y.appendChild(Xe), P.controls = new j3(R, Xe), Kt = $3(Xe, P.controls, () => {
        E.current = C.current = null;
      }), Yt = G3(y, P.controls, { wake: () => P.render(!0), whole: Ag });
    }
    const De = () => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      const pe = Yt.push(), me = P.controls.update() || pe;
      me || P.controls.stopMotion(), P.shade && (P.shade = !1, de.cast(P.renderer, u4(P))), P.renderer.render(D, R);
      const je = S.current.piece;
      je && P.part && P.loaded === P.generation && (P.outline ??= new bM(), P.outline.draw(P.renderer, R, qi(P.part, je.index), Et() ? 15593974 : 1185825)), v.current && Q3(v.current, R), P.place(), me && P.render(!0);
    };
    P.place = () => {
      const pe = y.getBoundingClientRect();
      P.covers = (S.current.covers ?? []).flatMap(({ current: Qe }) => {
        const Oe = Qe?.getBoundingClientRect();
        return Oe?.width ? [[Oe.left - pe.left, Oe.top - pe.top, Oe.bottom - pe.top]] : [];
      });
      const me = P.part?.children.find((Qe) => Qe.isMesh && !ut(Qe.name));
      let je = null;
      for (const [Qe, Oe] of (S.current.anchors ?? []).entries()) {
        const ee = V.current[Qe];
        if (!ee) continue;
        const We = Oe.asShown ? P.part : me, we = We ? We.localToWorld(new L(...Oe.point)).project(R) : null;
        if (!we || we.z > 1 || !Oe.asShown && (P.explode || P.previewing) || P.loaded !== P.generation) {
          ee.style.visibility = "hidden";
          continue;
        }
        const lt = (we.x + 1) / 2 * P.lastW, ct = P.free.left + P.free.width, Fe = lt > ct - GM;
        ee.toggleAttribute("data-flip", Fe), ee.style.visibility = "visible";
        const _e = (1 - we.y) / 2 * P.lastH;
        if (Oe.asShown && (je = [lt, _e]), Oe.keepVisible) {
          const Xt = lt - (Fe ? ee.offsetWidth : 0), un = Math.max(P.free.left + 10, Math.min(Xt, ct - ee.offsetWidth - 10)), Fn = P.free.top + P.free.height, In = _e + ee.offsetHeight + 24 < Fn, mr = Xt === un ? 0 : In ? 20 : -ee.offsetHeight - 10, gr = Math.max(P.free.top + 12, Math.min(_e + mr, Fn - ee.offsetHeight - 10));
          ee.style.setProperty("--pin-x", `${Xt - un}px`), ee.style.setProperty("--pin-y", `${_e - gr}px`), ee.style.transform = `translate(${un}px, ${gr}px)`;
        } else
          ee.style.transform = `translate(${lt}px, ${_e}px)${Fe ? " translateX(-100%)" : ""}`;
      }
      for (const [Qe, Oe] of (S.current.sizes ?? []).entries()) {
        const ee = z.current[Qe], We = he.current[Qe];
        if (We && (We.style.visibility = "hidden"), !ee) continue;
        const we = !me || !P.localBox || P.explode ? null : l4(me, P.changeBox ?? P.localBox, Oe.axis, R, P.lastW, P.lastH);
        if (!we || we.edge[0] < 0 || we.edge[0] > P.lastW || we.edge[1] < 0 || we.edge[1] > P.lastH) {
          ee.style.visibility = "hidden";
          continue;
        }
        ee.style.visibility = "visible", ee.dataset.dx = String(we.dir[0]), ee.dataset.dy = String(we.dir[1]), ee.dataset.pxMm = String(we.pxPerMm);
        const [lt, ct] = we.out, Fe = ee.offsetWidth / 2, _e = ee.offsetHeight / 2;
        if (Oe.line && We) {
          const [Cg, zn, Bn, Pg] = we.line, [Ng, Eg, Dg] = We.querySelectorAll("line");
          for (const [dn, ki, dc] of [[Ng, Cg, zn], [Eg, zn, Bn], [Dg, Bn, Pg]])
            dn.setAttribute("x1", String(ki[0])), dn.setAttribute("y1", String(ki[1])), dn.setAttribute("x2", String(dc[0])), dn.setAttribute("y2", String(dc[1]));
          We.querySelectorAll("circle").forEach((dn, ki) => {
            dn.setAttribute("cx", String([zn, Bn][ki][0])), dn.setAttribute("cy", String([zn, Bn][ki][1]));
          }), We.style.visibility = "visible";
          const { left: lc, top: cc, width: Lg, height: Rg } = P.free, uc = Yi(P.covers, Math.max(lc + 4, Math.min((zn[0] + Bn[0]) / 2 - Fe, lc + Lg - 2 * Fe - 4)), Math.max(cc + 4, Math.min((zn[1] + Bn[1]) / 2 - _e, cc + Rg - 2 * _e - 4)), 2 * Fe, 2 * _e);
          ee.style.transform = `translate(${uc[0]}px, ${uc[1]}px)`;
          continue;
        }
        const Xt = a4 + Math.min(lt ? Fe / Math.abs(lt) : 1 / 0, ct ? _e / Math.abs(ct) : 1 / 0), un = we.edge[0] + lt * Xt - Fe, Fn = we.edge[1] + ct * Xt - _e, { left: In, top: mr, width: gr, height: Tg } = P.free, ac = Yi(P.covers, Math.max(In + 4, Math.min(un, In + gr - 2 * Fe - 4)), Math.max(mr + 4, Math.min(Fn, mr + Tg - 2 * _e - 4)), 2 * Fe, 2 * _e);
        ee.style.transform = `translate(${ac[0]}px, ${ac[1]}px)`;
      }
      EM(S.current.rulers ?? [], P.inside ? P.part : null, R, [P.lastW, P.lastH], P.free, typeof S.current.inside == "object" ? S.current.inside?.box ?? null : null, yi.current, Lt.current), Qd(P, S.current.piece?.index, B.current), d4(P, H.current), p4(P, S.current.playback, _.current, H.current, je);
      const Ve = [];
      for (const [Qe, Oe] of on.current.entries()) {
        const ee = Ut.current[Qe];
        if (!ee) continue;
        const We = P.sketch?.visible ? P.sketch.localToWorld(Oe.point.clone()).project(R) : null, [we, lt] = [ee.offsetWidth, ee.offsetHeight], ct = We ? (We.x + 1) / 2 * P.lastW - we / 2 : 0, Fe = We ? (1 - We.y) / 2 * P.lastH - lt / 2 : 0, _e = !!We && We.z <= 1 && Ve.every(([Xt, un, Fn, In]) => ct > Fn || ct + we < Xt || Fe > In || Fe + lt < un);
        ee.style.visibility = _e ? "visible" : "hidden", _e && (ee.style.transform = `translate(${ct}px, ${Fe}px)`, Ve.push([ct - 4, Fe - 4, ct + we + 4, Fe + lt + 4]));
      }
    }, P.render = (pe) => {
      pe || (P.shade = !0), !(!P.renderer || P.raf) && (P.raf = requestAnimationFrame(De));
    };
    const wi = (pe, me) => {
      const je = Math.floor(pe), Ve = Math.floor(me);
      !je || !Ve || je === P.lastW && Ve === P.lastH || (P.lastW = je, P.lastH = Ve, P.renderer?.setSize(je, Ve, !1), vi(!0));
    }, vi = (pe) => {
      const me = S.current.free?.current?.getBoundingClientRect(), je = y.getBoundingClientRect(), Ve = me?.width && me.height ? { left: me.left - je.left, top: me.top - je.top, width: me.width, height: me.height } : { left: 0, top: 0, width: P.lastW, height: P.lastH }, Qe = (S.current.covers ?? []).flatMap(({ current: Oe }) => {
        const ee = Oe?.getBoundingClientRect();
        return ee?.width && ee.height > Ve.height * (P.beside ? 0.28 : 0.34) ? [ee.left - je.left - 16 - Ve.left] : [];
      });
      P.beside = Qe.length > 0, me && (Ve.width = Math.max(Ve.width / 2, Math.min(Ve.width, ...Qe))), me && (y.style.setProperty("--free-left", `${Ve.left}px`), y.style.setProperty("--free-bottom", `${P.lastH - Ve.top - Ve.height}px`)), n4(P, Ve, !!S.current.camera || P.touched || !!P.nudgeRaf || !!P.before, pe || !P.free.width);
    }, ln = new ResizeObserver((pe) => {
      const me = pe[pe.length - 1].contentRect;
      wi(me.width, me.height);
    });
    ln.observe(y), wi(y.clientWidth, y.clientHeight);
    const $e = S.current.free?.current, cn = $e ? new ResizeObserver(() => {
      y.clientWidth === P.lastW && y.clientHeight === P.lastH && vi(!1);
    }) : null;
    $e && cn?.observe($e), P.watch = (pe) => cn?.observe(pe);
    const nc = P.report = () => {
      P.camTimer = null, P.controls && S.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray()
      });
    }, Io = () => {
      P.before && (P.before = null, S.current.onTurned?.());
    }, ic = () => {
      P.render(!0), !(P.quiet || !P.part && !P.sketch) && (P.touched = !0, Re(null), Io(), P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(nc, 250));
    };
    P.controls?.addEventListener("change", ic);
    function Ag(pe) {
      if (!P.controls || !(P.part || P.sketch)) return;
      const me = Dn(P), je = me.position.clone().sub(me.target);
      P.controls.stopMotion(), P.quiet = !0, Ii(P), pe && !Hl(P) ? or(P.camera, P.controls, P.box, je) : Gl(P), va(P), P.quiet = !1, P.touched = !0, Re(null), Io(), ri(P, me, P.report);
    }
    const rc = () => {
      P.hand = !0, P.nudgeRaf && (cancelAnimationFrame(P.nudgeRaf), P.nudgeRaf = 0, P.quiet = !1, Io());
    }, oc = () => {
      P.hand = !!P.controls?.hasPointer() || !!Yt?.holds();
    };
    P.controls?.addEventListener("start", rc), P.controls?.addEventListener("end", oc);
    const sc = new MutationObserver(() => {
      D.background = new Ae(li().stage), P.plate && mn(P, P.plateSize), P.sketch && sM(P.sketch), Kr(P, P.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), de.tint(), P.render();
    });
    return sc.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      sc.disconnect(), ln.disconnect(), cn?.disconnect(), P.freeRaf && cancelAnimationFrame(P.freeRaf), P.outline?.dispose(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), nc()), P.generation++, P.targetGeneration++;
      for (const pe of [P.rims, P.ruler, P.picks, P.hover, P.trail]) xe(pe);
      P.controls?.removeEventListener("change", ic), P.controls?.removeEventListener("start", rc), P.controls?.removeEventListener("end", oc), Kt?.(), Yt?.leave(), P.controls?.dispose(), Be.dispose(), de.dispose(), ka(P);
      for (const pe of Y.children) xe(pe);
      Ni(P), Yr(P), P.part && xe(P.part), P.sketch && xe(P.sketch), P.change && xe(P.change), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && xe(P.plate), Xe?.removeEventListener("webglcontextrestored", bi), P.renderer && Fm(P.renderer), delete y.__nurbViewer, T.current = null;
    };
  }, []), I(() => {
    const y = T.current;
    if (!y || !y.controls) return;
    const D = ++y.generation;
    Ni(y);
    const R = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), xe(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      Ud(y), R(), Si(y, null), qt(y, null), y.pieces = 0, S.current.onPieces?.([]), mn(y, S.current.bed), Gd(y), y.cut.detach(), Ai(y, [], null, null), xn(y, S.current.section);
      return;
    }
    const U = new fc();
    (e.comparison ? U.parseAsync(Uint8Array.from(atob(e.comparison.glb), ($) => $.charCodeAt(0)).buffer, "") : U.loadAsync(t)).then(($) => {
      if (D !== y.generation) {
        xe($.scene);
        return;
      }
      const X = Uk($.scene, y.plane, Ie);
      if (y.loaded = D, y.loadedUrl = t ?? void 0, !X.children.length) {
        R(), xe(X), y.cut.detach(), Ai(y, [], null, null), xn(y, S.current.section);
        return;
      }
      Ud(y);
      const te = y.part;
      te && y.ghost && te.remove(y.ghost), y.ghost && X.add(y.ghost), Ss(X, Ts(S.current)), S.current.comparison && Xd(X, S.current.comparison.layer), y.hardware = S.current.hardware ?? !0, S.current.seeThrough && hs(X, !0), y.root.add(X, y.rims), y.part = X, y.localBox = s4(X), Si(y, null), qt(y, null);
      const le = Xk(X);
      y.pieces = le.length, As(y, X, S.current.hiddenPieces ?? []), Hd(y, S.current.camera), bs(y, S.current.explode ?? 0, S.current.up), y.posed = "", ws(y, S.current.playback, { ...S.current, section: null }), Kr(y, S.current.playback, S.current.trail), S.current.onPieces?.(le), re((P) => P + 1), mn(y, S.current.bed), Yd(y, S.current.purge, A), N.current = S.current.camera ?? null, Si(y, S.current.change), y.cut.detach(), xn(y, S.current.section), Ms(y, S.current), Ai(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const ue = y.sketch;
      vs(y, S.current.sketch, null);
      const Be = te && ue ? new fe().add(te, ue) : te ?? ue;
      Be && (y.root.add(Be), ks(y, Be, X, !!S.current.instantSwap));
      const { inside: de } = S.current;
      de && de !== "soon" ? qd(y, de) : Yr(y), S.current.follow && (Wd(y, !0), _d(y, S.current.follow, S.current.onTurned)), y.render();
    }).catch(($) => {
      if (D !== y.generation) return;
      Si(y, S.current.change), S.current.comparison?.failed();
      const X = y.sketch;
      vs(y, S.current.sketch, null), ks(y, X, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, $);
    });
  }, [t, e.comparison?.glb]), I(() => {
    const y = T.current;
    !y || !e.comparison || (Xd(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), I(() => {
    const y = T.current;
    if (!y) return;
    const { sketch: D } = S.current;
    if (t && y.loaded !== y.generation || !D && !y.sketch) return;
    Ni(y);
    const R = y.sketch;
    vs(y, D, S.current.camera), y.part || mn(y, S.current.bed), ks(y, R, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const dr = JSON.stringify(e.change ?? null);
  I(() => {
    const y = T.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (Si(y, e.change), y.render());
  }, [dr]);
  const mt = (i ?? [0, 0, 0]).join(",");
  I(() => {
    const y = T.current;
    if (!y || !y.controls) return;
    const D = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new fc().loadAsync(n).then((R) => {
      if (D !== y.targetGeneration) {
        xe(R.scene);
        return;
      }
      const U = YM(R.scene);
      if (!U) return;
      U.attributes.normal || U.computeVertexNormals();
      const Y = new ie(
        U,
        new Pn({
          color: Ie.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: dt,
          clippingPlanes: [y.plane]
        })
      );
      Y.name = "target";
      const $ = mt.split(",").map(Number);
      Y.position.set($[0], $[1], $[2]), y.ghost = Y, y.part?.add(Y), y.render();
    }).catch(() => {
    });
  }, [n, mt]), Ge(() => {
    const y = T.current;
    y && Ms(y, S.current);
  }, [t, e.holes, e.activeSize]), Ge(() => {
    E.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Vn = e.follow?.id;
  Ge(() => {
    const y = T.current;
    y && Wd(y, !!Vn);
  }, [Vn]);
  const On = O(e.posedBy);
  Ge(() => {
    const y = T.current;
    if (!y) return;
    const D = y.loadedUrl === t ? e.playback : void 0, R = On.current !== e.posedBy;
    R && !On.current && (y.recut = y.cut.keep()), R && !e.posedBy && (y.recut?.(), y.recut = null), On.current = e.posedBy, ws(y, D, R ? { ...S.current, section: null } : S.current), Kr(y, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Ge(() => {
    const y = T.current;
    y && _m(y, e.measurement);
  }, [e.measurement]), Ge(() => {
    const y = T.current;
    y && Um(y, e.selected);
  }, [e.selected]), I(() => {
    const y = T.current;
    y && !e.measuring && yn(y, null);
  }, [e.measuring]), I(() => {
    const y = T.current;
    !y || y.loaded !== y.generation || Ai(y, r ?? [], s, o);
  }, [r, s, o]), I(() => {
    const y = T.current;
    y && (Ss(y.part, g), y.render());
  }, [g]), I(() => T.current?.render(!0), [e.motionHandles]), I(() => {
    const y = T.current;
    y && (y.hardware = e.hardware ?? !0, gi(y), y.render());
  }, [e.hardware]), I(() => {
    const y = T.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.openFloor = !!e.openFloor, y.keptClear = e.keptClear, y.tower = e.tower, y.floorGrid || ka(y), mn(y, a), Gd(y), y.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const fr = !!e.seeThrough;
  I(() => {
    const y = T.current;
    y?.part && (Ni(y), hs(y.part, fr), y.render());
  }, [fr]);
  const hr = typeof e.inside == "string" ? e.inside : e.inside?.id;
  I(() => {
    const y = T.current;
    if (!y || t && y.loaded !== y.generation) return;
    const { inside: D } = S.current;
    if (D && D !== "soon") return qd(y, D);
    if (!(!y.controls || !y.inside && !y.outside)) {
      if (Yr(y), y.part && (hs(y.part, !!S.current.seeThrough), As(y, y.part, S.current.hiddenPieces ?? []), Ss(y.part, Ts(S.current))), y.outside && !D) {
        const R = Dn(y);
        y.quiet = !0, y.camera.position.copy(y.outside.position), y.controls.target.copy(y.outside.target), y.controls.update(), y.quiet = !1, y.outside = null, ri(y, R);
      }
      y.render();
    }
  }, [hr]);
  const Gt = O(d);
  I(() => {
    const y = T.current, D = Gt.current;
    Gt.current = d, !(!y || d === void 0 || d === D || y.before) && i4(y);
  }, [d]), I(() => {
    const y = T.current;
    y && Yd(y, f, A);
  }, [f, a?.[0], a?.[1]]), I(() => {
    let y = null;
    const D = () => {
      b(!0), y && clearTimeout(y), y = setTimeout(() => b(!1), WM);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), y && clearTimeout(y);
    };
  }, []), I(() => {
    const y = T.current;
    y && (y.pitch = w ? jM : Id, mn(y, S.current.bed), y.render());
  }, [w]);
  const Xl = (l ?? [0, 0, 1]).join(",");
  I(() => {
    const y = T.current;
    if (!y) return;
    const D = new L(...Xl.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(D, new L(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (Hd(y, S.current.camera), bs(y, y.explode, S.current.up), mn(y, S.current.bed), xn(y, S.current.section), Ms(y, S.current), Ai(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), y.render();
  }, [Xl]), I(() => {
    const y = T.current;
    if (y) {
      y.measured.length && y.explode !== (p ?? 0) && S.current.onMeasure?.(null), bs(y, p ?? 0, S.current.up), !p && y.loadedUrl === t && ws(y, S.current.playback, { ...S.current, section: null });
      for (const D of y.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), I(() => {
    const y = T.current;
    y && xn(y, c);
  }, [c]);
  const Fo = e.screen ? JSON.stringify(e.screen) : null;
  I(() => {
    const y = T.current, D = Fo && y?.part ? xM(y.part, JSON.parse(Fo)) : null;
    if (!(!y || !D))
      return y.render(!0), () => {
        D(), T.current === y && y.render(!0);
      };
  }, [Fo, Z]);
  const an = e.flow ?? null;
  I(() => {
    const y = T.current, D = an && y?.part ? pM(y.part, an) : null;
    if (!y || !D || !an) return;
    let R = 0;
    const U = performance.now(), Y = Rn(), $ = () => {
      D(Y ? 1.01 : Math.min((performance.now() - U) / (an.seconds * 1e3), 1) * 1.01), y.render(), !Y && performance.now() - U < an.seconds * 1e3 && (R = requestAnimationFrame($));
    };
    $();
    const X = setTimeout(() => {
      D(0), y.render();
    }, an.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(R), clearTimeout(X), D(0), T.current === y && y.render();
    };
  }, [an?.key]);
  const vg = (e.hiddenPieces ?? []).join(",");
  I(() => {
    const y = T.current;
    y?.part && (As(y, y.part, S.current.hiddenPieces ?? []), xn(y, S.current.section));
  }, [vg]), I(() => {
    const y = T.current;
    y && _d(y, S.current.follow, S.current.onTurned);
  }, [Vn]), Ge(() => {
    const y = T.current;
    y && (Qd(y, e.piece?.index, B.current), y.render());
  }, [e.piece]);
  const Ql = !!e.onPick || !!e.measuring;
  I(() => {
    const y = T.current;
    y && Ql && qt(y, null);
  }, [Ql]), I(() => {
    const y = T.current;
    if (!y || !(y.part || y.sketch) || !u || KM(u, N.current) || (N.current = u, y.before)) return;
    y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const D = Wl(y, u, y.box);
    y.quiet = !1, D && y.render();
  }, [u]);
  function kg(y) {
    const D = T.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Ii(D), y === "home")
        Hm(D);
      else {
        const R = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(R).add(D.controls.target), D.controls.update();
      }
      va(D);
    }
  }
  function Mg(y) {
    const D = T.current;
    if (!D?.controls || !D.part) return;
    const R = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Ii(D);
    const { position: U, target: Y } = Bm(y, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(U), D.controls.target.copy(Y), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, S.current.onTurned?.()), ri(D, R, () => {
      Re(y.name), D.report();
    }), D.render(!0);
  }
  function Zl() {
    const y = T.current;
    y?.before && (y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !1, y.before = null, S.current.onTurned?.());
  }
  const xi = (y, D) => {
    const R = k.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const U = new l0();
    return U.setFromCamera(
      new ft((y.clientX - R.left) / R.width * 2 - 1, -((y.clientY - R.top) / R.height) * 2 + 1),
      D.camera
    ), U;
  };
  function pr(y, D, R, U = !1, Y = R) {
    const $ = (y.part?.children ?? []).filter((P) => P.isMesh && P.visible), X = (P) => !y.cut.on || y.plane.distanceToPoint(P.point) >= 0, te = D.intersectObjects($.filter((P) => !ut(P.name)), !1).find(X), le = Y ? D.intersectObjects($.filter((P) => P.name === "context"), !1).find(X) : void 0, ue = le && (!te || le.distance < te.distance) ? le : te, Be = (P) => 2 * Math.tan(Me.degToRad(y.camera.fov / 2)) * P / (y.free.height || y.lastH || 1);
    if (y.part && !y.cut.on) {
      const P = S3(D.ray.clone().applyMatrix4(y.part.matrixWorld.clone().invert()), $.filter((Kt) => !ut(Kt.name)));
      if (P && (!ue || ue.distance > P.far && P.found.feature.across < Be(P.far) * 40)) return P.found;
    }
    if (!ue?.face || ue.faceIndex == null) return null;
    const de = Be(y.camera.position.distanceTo(ue.point));
    return Ki(ue.object, ue.faceIndex, ue.object.worldToLocal(ue.point.clone()), ue.face.normal, R ? de * (U ? 14 : 7) : 0, ue === te ? "part" : "object");
  }
  function Jl(y, D, R) {
    const U = R ?? pr(y, D, !1, !1, !0);
    if (!U) return null;
    const Y = U.feature.on === "object" || ["spot", "curved"].includes(U.feature.kind), $ = Y ? M3(U) : U, X = Y ? [$] : A3($, y.part.children.filter((le) => le.isMesh && !ut(le.name))), te = `${$.mesh.uuid}:${$.shape.slice(0, 9).join()}`;
    return y.chosen = { id: te, found: X }, { ...$.feature, id: te, count: X.length };
  }
  function Sg(y, D, R) {
    if (pr(y, D, !1)?.feature.kind === "hole") return null;
    const U = (y.part?.children ?? []).filter((te) => te.isMesh && te.visible && !ut(te.name)), Y = (y.part?.children ?? []).filter((te) => te.isMesh && te.visible && te.name === "context"), $ = D.intersectObjects([...U, ...Y], !1).find((te) => !y.cut.on || y.plane.distanceToPoint(te.point) >= 0);
    if (!$?.face || $.faceIndex == null || $.object.name === "context") return null;
    const X = 2 * Math.tan(Me.degToRad(y.camera.fov / 2)) * y.camera.position.distanceTo($.point) / (y.free.height || y.lastH || 1);
    return F3(U, $.object, $.faceIndex, $.object.worldToLocal($.point.clone()), $.face.normal, X * (R ? 14 : 7));
  }
  function ec(y, D) {
    const R = (y.part?.children ?? []).filter(($) => $.isMesh && $.visible && !ut($.name)), U = D.intersectObjects(R, !1)[0];
    if (!U?.face) return;
    const Y = U.object.userData.piece?.index;
    return z3(R.filter(($) => $.userData.piece?.index === Y), {
      mesh: U.object,
      point: U.object.worldToLocal(U.point.clone()),
      normal: U.face.normal
    });
  }
  function tc(y, D) {
    const R = S.current.playback;
    if (!R || !D || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const U = D.intersectObjects(y.part.children.filter((X) => X.visible && X.isMesh), !1).find((X) => !y.cut.on || y.plane.distanceToPoint(X.point) >= 0), Y = U?.object.userData.piece;
    if (!U || !Y) return;
    const $ = R.tracks.findIndex((X) => X.pieces.includes(Y.index));
    if ($ >= 0) return { index: $, piece: Y, point: U.point };
  }
  const qt = (y, D, R, U = "") => {
    const Y = ae.current, $ = k.current?.getBoundingClientRect();
    if (Y && $ && D && R) {
      Y.textContent = rt(D) + U;
      const X = Math.min(R.clientX - $.left + 14, $.width - Y.offsetWidth - 8), te = Math.min(R.clientY - $.top + 14, $.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${X}px, ${te}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = D ? "pointer" : ""), !(D === y.lit || !y.part) && (y.lit = D, r3(y.part, D), y.render(!0));
  };
  return /* @__PURE__ */ M(
    "div",
    {
      ref: k,
      className: G("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (y) => {
        const D = T.current, R = S.current.playback;
        if (E.current = null, C.current = y.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !C.current || !R || !D?.part || y.target !== D.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const U = tc(D, xi(y, D));
        if (!U) return;
        D.controls?.stopMotion();
        const Y = R.tracks[U.index], { width: $, height: X } = y.currentTarget.getBoundingClientRect();
        E.current = {
          id: y.pointerId,
          origin: new ft(y.clientX, y.clientY),
          index: U.index,
          active: !1,
          start: Y === R.track ? R.frame : Y.positions.indexOf(Y.at),
          path: g3(Y, U.piece.index, U.point, D.part, D.camera, $, X)
        };
      },
      onLostPointerCapture: () => {
        E.current = null;
      },
      onPointerCancel: () => {
        E.current = C.current = null;
      },
      onPointerMove: (y) => {
        const D = T.current, R = E.current, { onPiece: U, onPick: Y, playback: $ } = S.current;
        if (R && $ && R.id === y.pointerId) {
          const le = new ft(y.clientX, y.clientY).sub(R.origin);
          if (!R.active) {
            if (le.length() <= 5) return y.stopPropagation();
            if (C.current = null, D && qt(D, null), Math.abs(le.cross(R.path)) > Math.abs(le.dot(R.path))) {
              E.current = null;
              return;
            }
            R.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const ue = $.tracks[R.index], Be = ue.positions.length - 1, de = Math.round(le.dot(R.path) / R.path.lengthSq() * Be);
          Zl(), $.seek(ue, Math.max(0, Math.min(Be, R.start + de)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!D?.part || y.buttons || y.target !== D.renderer?.domElement) return;
          const le = xi(y, D);
          return yn(D, le && ec(D, le) || null);
        }
        if (S.current.measuring) {
          if (!D?.part || y.buttons || y.target !== D.renderer?.domElement) return;
          const le = xi(y, D);
          return yn(D, le && pr(D, le, !0));
        }
        if (!D?.part || !D.pieces || !U && !$ || Y || y.buttons) return;
        const X = xi(y, D), te = tc(D, X);
        te ? (qt(D, te.piece.part || null, y, " · Drag to move"), y.currentTarget.style.cursor = "grab") : qt(D, X && U && dd(D.part, X, D.plane, D.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = T.current;
        y && (qt(y, null), yn(y, null));
      },
      onPointerUp: (y) => {
        E.current && (y.currentTarget.style.cursor = ""), E.current = null;
        const D = C.current;
        C.current = null;
        const R = T.current, { onHighlight: U, onPick: Y, onPiece: $, measuring: X, onMeasure: te, onSelect: le, onSide: ue, onHand: Be } = S.current;
        if (!D || !R || !U && !Y && !$ && !X && !le && !ue || Math.hypot(y.clientX - D[0], y.clientY - D[1]) > 5) return;
        const de = xi(y, R);
        if (!de) return;
        if (ue) {
          if (y.button !== 0 || R.loaded !== R.generation) return;
          const De = ec(R, de);
          return De === void 0 ? void 0 : (yn(R, null), ue(De && { normal: De.feature.normal, piece: De.feature.piece }));
        }
        if (X) {
          if (y.button !== 0 || R.loaded !== R.generation) return;
          const De = pr(R, de, !0, y.pointerType === "touch");
          if (!De) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], De] : [De], yn(R, null), te?.(D3(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (Y) {
          if (y.button !== 0 || R.loaded !== R.generation) return;
          const De = (R.part?.children ?? []).filter(($e) => $e.isMesh && $e.visible), wi = ($e) => !R.cut.on || R.plane.distanceToPoint($e.point) >= 0, vi = de.intersectObjects(De.filter(($e) => !ut($e.name)), !1).find(wi), ln = vi ?? de.intersectObjects(De.filter(($e) => $e.name === "context"), !1).find(wi);
          if (ln?.face) {
            const $e = ln.object.worldToLocal(ln.point.clone()), cn = ln.face.normal;
            Y({ point: [$e.x, $e.y, $e.z], normal: [cn.x, cn.y, cn.z], on: vi ? "part" : "object" });
          }
          return;
        }
        const P = R.marks.visible ? de.intersectObjects(R.glows, !1).find((De) => !R.cut.on || R.plane.distanceToPoint(De.point) >= 0) : void 0, Xe = y.shiftKey;
        if (P && !Xe) {
          U?.(P.object.userData.finding);
          return;
        }
        const Kt = $ && R.part ? dd(R.part, de, R.plane, R.cut.on) : null, Yt = Be && y.button === 0 && R.loaded === R.generation ? Sg(R, de, y.pointerType === "touch") : null;
        Be?.(!Xe && Yt?.spot || null, Kt);
        const bi = Yt?.spot.kind === "round" ? Yt.found : void 0;
        if (Kt && $ && !Xe) {
          qt(R, null), $(Kt, R.loaded === R.generation ? Jl(R, de, bi) : null);
          return;
        }
        if ($?.(null), le && y.button === 0 && R.loaded === R.generation) {
          const De = Jl(R, de, bi);
          (De || !Xe) && le(De, Xe);
        }
        U?.(null);
      },
      children: [
        Ht.map((y, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              V.current[D] = R;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        sn.some((y) => y.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: sn.map((y, D) => /* @__PURE__ */ M("g", { ref: (R) => {
          he.current[D] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, y.key)) }) : null,
        sn.map((y, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              z.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            onWheel: (R) => k.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
            children: y.node
          },
          y.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((y, D) => /* @__PURE__ */ M("g", { ref: (R) => {
          yi.current[D] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, y.key)) }) : null,
        e.rulers?.map((y, D) => /* @__PURE__ */ h("div", { ref: (R) => {
          Lt.current[D] = R;
        }, className: "pointer-events-none absolute top-0 left-0 z-10", style: { visibility: "hidden" }, children: y.node }, y.key)),
        e.piece ? /* @__PURE__ */ h(
          "div",
          {
            ref: B,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (y) => y.stopPropagation(),
            onPointerUp: (y) => y.stopPropagation(),
            onPointerMove: (y) => y.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        Mt.map(({ text: y }, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              Ut.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: y
          },
          y
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((y, D) => /* @__PURE__ */ h(
          w3,
          {
            ref: (R) => {
              _.current[D] = R;
            },
            track: y,
            frame: y === e.playback.track ? e.playback.frame : y.positions.indexOf(y.at),
            path: () => T.current ? Wm(T.current, y) : [],
            onSeek: (R) => {
              Zl(), S.current.playback?.seek(y, R, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          BM,
          {
            ref: H,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const y = T.current;
              return y ? y.cut.handle(y.camera, y.lastW, y.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ h(
          "div",
          {
            ref: ae,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ M(
          "div",
          {
            className: G("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              w && e.floorGrid !== !1 && /* @__PURE__ */ h("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ M("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ h("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ h(
                eM,
                {
                  cube: v,
                  snap: kg,
                  views: e.views,
                  at: ze,
                  onView: Mg,
                  onSave: e.onSaveView && t ? async (y) => {
                    const D = T.current;
                    !D?.controls || !D.part || (await e.onSaveView?.($M(y, D.part, D.camera, D.controls.target)), Re(y));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (y) => {
                    await e.onRemoveView?.(y), Re(null);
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
const Gn = [
  { smooth: !0, thin: !1, plain: !1, shadow: !0, pixels: 1 / 0 },
  { smooth: !1, thin: !0, plain: !1, shadow: !0, pixels: 13e5 },
  { smooth: !1, thin: !0, plain: !0, shadow: !1, pixels: 6e5 }
], [qm, m4] = [40, 120], g4 = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let Cr;
function y4() {
  if (Cr !== void 0) return Cr;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return Cr = !!t && g4.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), Cr;
}
let Zd = 0;
const Jd = /* @__PURE__ */ new Map();
async function x4(e, t) {
  const n = Jd.get(e);
  if (n !== void 0) return Gn[n];
  const i = Gn.length - 1;
  for (let r = y4() ? i : Zd; r <= i; r++) {
    const s = await t(Gn[r]);
    if (s === null) return Gn[r];
    if (!(s > (r < i ? qm : m4)))
      return Zd = r, Jd.set(e, r), Gn[r];
  }
  return null;
}
const ge = (e) => new L(e[0], e[1], e[2]);
function Km(e, t, n, i) {
  const r = (s, o, a) => 3 * (1 - s) * (1 - s) * s * o + 3 * (1 - s) * s * s * a + s * s * s;
  return (s) => {
    if (s <= 0) return 0;
    if (s >= 1) return 1;
    let [o, a] = [0, 1];
    for (let l = 0; l < 22; l++) {
      const c = (o + a) / 2;
      r(c, e, n) < s ? o = c : a = c;
    }
    return r((o + a) / 2, t, i);
  };
}
const Mn = Km(0.65, 0, 0.35, 1), Ei = Km(0.23, 1, 0.32, 1), Cs = (e) => e, oe = (e, t, n) => Me.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class b4 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = ge(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: ge(o), turn: a ? new bt().setFromAxisAngle(ge(a).normalize(), a[3]) : new bt(), give: l ?? 0 }));
    const { rows: i, at: r, stops: s } = this;
    for (let o = 1; o < i.length; o++) r.push(r[o - 1] + i[o].off.distanceTo(i[o - 1].off) + n * i[o].turn.angleTo(i[o - 1].turn));
    this.long = r[r.length - 1], this.axis = i[0].off.clone().normalize();
    for (let o = 1; o < i.length - 1; o++) {
      const [a, l, c] = i.slice(o - 1, o + 2);
      (a.turn.angleTo(c.turn) > 1e-4 || l.off.clone().sub(a.off).normalize().dot(c.off.clone().sub(l.off).normalize()) < 0.999) && s.push(r[o]);
    }
    s.push(this.long);
  }
  /** Where it is once it has gone this far. */
  pose(t) {
    const { rows: n, at: i, part: r } = this;
    let s = Math.min(1, n.length - 1);
    for (; s < n.length - 1 && i[s] < t; ) s++;
    const [o, a] = [n[Math.max(s - 1, 0)], n[s]], l = s ? oe(t, i[s - 1], i[s]) : 1, c = o.off.clone().lerp(a.off, l), u = o.turn.clone().slerp(a.turn, l);
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Me.lerp(o.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. */
  plan(t) {
    const n = [];
    let i = 0;
    const r = (f, p, m, g = Mn) => {
      n.push({ t0: i, t1: i += m, from: f, to: p, ease: g });
    }, s = (f) => Me.clamp(0.55 + 0.9 * f / t, 0.55, 1.35), { kind: o, held: a, threaded: l } = this.part, { rows: c, at: u, stops: d } = this;
    for (let f = 1; f < d.length; f++) {
      const [p, m] = [d[f - 1], d[f]];
      f > 1 && (i += 0.14);
      const g = Math.max(p, m - Math.max(a ?? 0, 0.03 * t));
      if (f < d.length - 1) r(p, m, s(m - p));
      else if (o === "screw")
        r(p, g, 0.4), i += 0.04, r(g, m, 1.3, Cs);
      else if (o === "thread") {
        const x = Math.max(p, m - (l ?? 0));
        r(p, x, 0.7), i += 0.08, r(x, m, 1.6);
      } else if (o === "heat")
        r(p, g, 0.5), i += 0.2, r(g, m, 1.3, Cs);
      else if (o === "snap" && c.some((x) => x.give)) {
        const x = c.flatMap((v, k) => v.give ? [k] : []), [b, w] = [Math.max(p, u[Math.max(x[0] - 1, 0)]), u[Math.min(x[x.length - 1] + 1, u.length - 1)]];
        r(p, b, s(b - p)), i += 0.1, r(b, w, 0.75, Cs), r(w, m, 0.16, Ei);
      } else o === "press" ? (r(p, g, s(g - p)), i += 0.14, r(g, m, 0.45)) : r(p, m, s(m - p));
    }
    return { legs: n, seconds: i || (o === "there" ? 0.9 : 0.5) };
  }
}
function w4(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Me.lerp(r.from, r.to, r.ease(oe(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const v4 = (e) => {
  const [t, n] = [ge(e.along), ge(e.out)];
  return { ...e, at: ge(e.at), along: t, out: n, side: new L().crossVectors(t, n) };
};
function k4(e, t, n) {
  const i = new L();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [s, o] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -o);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, s * Me.clamp(1 - o / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(o) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (o >= r.long * 1.5) continue;
      {
        const u = Me.clamp(o / r.long, 0, 1);
        c = u * u * (3 - u) / 2 + 1.5 * Math.max(o / r.long - 1, 0);
      }
    }
    e.addScaledVector(r.out, -c * s);
  }
  return e;
}
function M4(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: s }) => ge(s[0]).add(ge(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(ge(s[0]).distanceTo(ge(s[1])) / 2, 1e-6), r = Math.acos(Me.clamp(ge(e.toward).normalize().dot(ge(t.toward).normalize()), -1, 1));
  return Me.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const S4 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), A4 = 4, Ma = ["screw", "heat"];
function T4(e, t) {
  const n = e.looks.flatMap((u, d) => {
    const f = e.parts.filter(({ part: p }) => p.group === d).map((p) => ({ ...p, box: u.box }));
    return f.length ? [{ look: u, items: f }] : [];
  }), i = ({ look: u }) => ge(u.toward).normalize(), r = (u, d) => u.items[0].part.kind === d.items[0].part.kind && u.items[0].part.name === d.items[0].part.name && u.look.over === d.look.over, s = (u) => {
    const d = u.map((m) => u.filter((g) => i(m).dot(i(g)) > 0.9).length), { look: f } = u[d.indexOf(Math.max(...d))], p = (m, g) => [0, 1, 2].map((x) => g(...u.map((b) => b.look.box[m][x])));
    return { look: { ...f, box: [p(0, Math.min), p(1, Math.max)], pale: [...new Set(u.flatMap((m) => m.look.pale ?? []))] }, items: u.flatMap(({ items: m }) => m) };
  }, o = [];
  for (let u = 0; u < n.length; ) {
    let d = u + 1;
    for (; d < n.length && r(n[u], n[d]); ) d++;
    if (d - u <= A4) for (d = u + 1; d < n.length && r(n[u], n[d]) && i(n[u]).dot(i(n[d])) > 0.9; ) d++;
    o.push(d - u > 1 ? s(n.slice(u, d)) : n[u]), u = d;
  }
  if (!t) return o;
  const a = o.filter(({ items: u }) => u.every(({ part: d }) => Ma.includes(d.kind))), l = o[o.indexOf(a[0]) - 1];
  if (!a.length || a.length < 2 && (!l || l.look.over === a[0].look.over)) return o;
  const c = a.filter((u) => !l || u.look.over === l.look.over).sort((u, d) => d.items.length - u.items.length)[0];
  return c ? o.flatMap((u) => u === c ? [{ look: u.look, items: [...u.items, ...a.filter((d) => d !== c).flatMap(({ items: d }) => d)] }] : a.includes(u) ? [] : [u]) : o.flatMap((u) => u === l ? [{ look: u.look, items: [...u.items, ...a.flatMap(({ items: d }) => d.map((f) => ({ ...f, later: !0 })))] }] : a.includes(u) ? [] : [u]);
}
const Xr = 0.7, Ym = 0.3;
function C4(e, t, n, i, r = !1) {
  let s = 0;
  const o = [];
  return T4(e, r).forEach(({ look: a, items: l }, c) => {
    const u = s, d = M4(n, a);
    n = a;
    const f = l.some(({ part: k }) => k.glue?.length) ? [u + d * 0.8, u + d * 0.8 + 0.6] : null, p = f ? f[1] + (i ? 0.2 : 1.2) : u + d + (i ? 0.2 : 0.5), m = new Set(l.filter(({ later: k }) => !k).map(({ part: k }) => k.group)).size > 1, x = m || l.length > 1 && ["screw", "heat", "press"].includes(l[0].part.kind) && !(e.first && c === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / l.length) : 0, b = [];
    let w = 0;
    const v = l.map(({ part: k, way: T, box: E, later: C }, N) => {
      const { legs: S, seconds: A } = T.plan(t), V = Math.max(p + N * (C ? 0.04 : x), C ? w + 0.1 : 0, ...b.filter((z) => z.group !== k.group && !S4(z.box, E)).map(({ end: z }) => z));
      return b.push({ box: E, group: k.group, end: V + A }), C || (w = Math.max(w, V + A)), { part: k, way: T, legs: S, shown: Math.max(u + d * (e.first && c === 0 ? 0.4 : 0.7) + N * Math.min(x, 0.06), m || C ? V - 0.4 : 0), start: V, end: V + A };
    });
    s = Math.max(...v.map(({ end: k }) => k)) + (i ? 0.1 : 0.3), o.push({ look: a, from: u, until: s, travel: d, items: v, glue: f });
  }), { phases: o, seconds: s + (i ? 0.1 : Xr + Ym) };
}
const Pr = Math.tan(Me.degToRad(12)), P4 = Math.tan(Me.degToRad(0.75)), ef = 0.3, tf = 0.45, Ps = 2.2, N4 = 0.5, [Sa, Aa, E4] = [1.1, 4.2, 39], D4 = 1.6, L4 = [0.589, -0.631, 0.505], { lerp: qn, clamp: Di } = Me;
function Nr(e, t, n, i = 0) {
  const r = new bt().slerpQuaternions(new bt(), new bt().setFromUnitVectors(e.dir, t.dir), n), s = (c) => qn(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = Di(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: qn(e.over, t.over, n),
    low: qn(e.low, t.low, n),
    lens: qn(e.lens, t.lens, n),
    scale: Math.exp(qn(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function R4(e) {
  const t = () => e.film.map((a) => e.timeline(a, !0).seconds), n = (a) => a.reduce((l, c) => l + c, 0) / (E4 - Sa - Aa);
  n(t()) > D4 && e.shorten();
  const i = t(), r = Math.max(1.15, n(i));
  let s = Sa;
  const o = i.map((a) => {
    const l = s;
    return s += a / r, l;
  });
  return { rate: r, marks: o, end: s, seconds: s + Aa };
}
async function JS(e, t, n) {
  let i = null;
  const r = (s) => i?.grade === s ? i : (i?.dispose(), i = t(s));
  try {
    const s = await x4(e, async (o) => n() ? r(o).takes() : null);
    if (s && n()) return r(s);
  } catch {
  }
  return i?.dispose(), null;
}
class eA {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, s = Gn[0]) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = s, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new eo(), this.lens = new Vf(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.onLost = () => this.heard.lost(), this.frame = (l) => {
      this.raf = 0;
      const c = this.last ? Math.min((l - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = l, this.advance(c)) {
        const p = performance.now();
        this.draw(), this.spent.push(performance.now() - p), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: u, paused: d, mode: f } = this.state;
      f !== "off" && !this.raf && (u && !d || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = R4(i), i.draw(s), this.renderer = Om(s.smooth), this.renderer.setClearColor(0, 0);
    const o = this.renderer.domElement;
    o.className = "block h-full w-full", o.addEventListener("webglcontextlost", this.onLost), t.appendChild(o), t.__nurbSteps = this, this.studio = new Vm(this.scene), this.studio.furnish(this.renderer, !s.plain), this.studio.simple(this.renderer, s), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const a = i.told.whole;
    this.studio.cast(this.renderer, new Le(new L(-a / 2, -a / 2, 0), new L(a / 2, a / 2, a * 0.8))), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
      this.studio.tint(), this.wake(!0);
    }), this.theme.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  }
  /** How many ms one picture of the whole thing takes here until it is really drawn, or null when the page was hidden meanwhile. Nobody sees it. */
  async takes() {
    const t = this.renderer.getContext();
    let n = 1 / 0;
    for (let i = 0; i < 4; i++) {
      if (document.hidden) return null;
      const r = performance.now();
      this.thing.finish(Ps), this.renderer.shadowMap.needsUpdate = !0, this.eye = null, this.draw(this.whole());
      const s = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      for (t.flush(); t.getSyncParameter(s, t.SYNC_STATUS) !== t.SIGNALED && !t.isContextLost(); ) await new Promise((o) => setTimeout(o, 1));
      if (t.deleteSync(s), i && (n = Math.min(n, performance.now() - r)), n <= qm) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.setClearColor(0, 1), Fm(this.renderer);
  }
  // ---- what it shows ----
  /** Plays a step, from the picture that the page shows or from where the eye is. */
  play(t, n) {
    const i = this.state.mode === "off" && !n;
    this.begin(n), this.step = t, i && (this.from = this.through(t, this.thing.timeline(t, !1).phases[0].travel, !1, this.whole())), this.say({ mode: "step", playing: !0, paused: !1, seen: 0 });
  }
  /** The finished thing. It gets its colors back when it was being put together here. */
  end(t) {
    const n = this.state.mode === "off";
    this.begin(t), n && !t && (this.from = null), this.step = null, this.bare = n, this.say({ mode: "end", playing: !0, paused: !1, seen: 0 });
  }
  watchFilm(t = 0) {
    this.begin(null), this.from = this.was = null, this.step = null, this.at = t, this.say({ mode: "film", playing: !0, paused: !1, beat: this.beatAt(t) });
  }
  /** Goes over to a drawn picture, and calls `done` when it stands just like it. */
  leave(t, n) {
    const i = () => {
      this.say({ mode: "off", playing: !1 }), this.there = null, n();
    };
    if (this.turnBack(), !t || !this.eye) return i();
    this.from = this.eye, this.going = { to: this.seenAs(t), t: 0, done: i }, this.wake();
  }
  /** The one button: pauses, goes on, or plays the step again, slower from the second time on. */
  press() {
    const { playing: t, paused: n, mode: i } = this.state;
    if (i === "film" && this.at >= this.film.seconds) return this.watchFilm();
    if (t) return this.say({ paused: !n });
    this.from = this.eye, this.was = null, this.crosses = !1, this.t = this.wait = 0, this.say({ playing: !0, paused: !1 });
  }
  seek(t) {
    this.at = Di(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  turn(t, n) {
    this.hand.home = !1, this.hand.yaw -= t * 9e-3, this.hand.pitch += n * 7e-3, this.handed();
  }
  slide(t, n) {
    this.hand.home = !1, this.hand.x += t, this.hand.y += n, this.handed();
  }
  /** Goes in or out at a point of the canvas. */
  zoom(t, n, i) {
    const { hand: r, eye: s } = this;
    if (!s) return;
    const o = Di(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
    r.x = n - l - (n - l - r.x) * a, r.y = i - c - (i - c - r.y) * a, r.zoom = o, r.home = !1, this.handed();
  }
  turnBack() {
    this.hand.home = !0, this.say({ turned: !1 });
  }
  handed() {
    this.state.turned || this.say({ turned: !0 }), this.wake();
  }
  // ---- time ----
  say(t) {
    const n = { ...this.state, ...t }, i = Object.keys(n).some((r) => n[r] !== this.state[r]);
    this.state = n, i && this.heard.state(n), this.wake(!0);
  }
  begin(t) {
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? ef : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
  }
  beatAt(t) {
    return t >= this.film.end ? this.film.marks.length : this.film.marks.filter((n) => t >= n).length - 1;
  }
  wake(t = !1) {
    t && (this.posed = !1), !(this.raf || this.state.mode === "off") && (this.last = 0, this.raf = requestAnimationFrame(this.frame));
  }
  advance(t) {
    const { hand: n, going: i } = this;
    if (n.home) {
      const l = Math.exp(-t * 9);
      n.yaw *= l, n.pitch *= l, n.x *= l, n.y *= l, n.zoom **= l, Math.abs(n.yaw) + Math.abs(n.pitch) + Math.abs(Math.log(n.zoom)) < 2e-3 && Math.abs(n.x) + Math.abs(n.y) < 0.5 && Object.assign(n, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 });
    }
    if (i)
      return i.t += t, i.t < tf ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (o === "step" && a > 1 ? N4 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : Ps) && this.say({ playing: !1, seen: a + 1 }), !0;
  }
  // ---- the eye ----
  live() {
    const [t, n] = [this.host.getBoundingClientRect(), (this.region() ?? this.host).getBoundingClientRect()];
    return { left: n.left - t.left, top: n.top - t.top, width: Math.max(n.width, 40), height: Math.max(n.height, 40) };
  }
  /** Where a point of the design is once it lies on the table, turned over or on its way there. */
  onTable(t, n, i) {
    const { middle: r } = this.thing, [s, o, a] = [n * Math.PI, t.y - r.y, t.z - r.z];
    return new L(t.x - r.x, o * Math.cos(s) - a * Math.sin(s), o * Math.sin(s) + a * Math.cos(s) + r.z - i);
  }
  /** How the eye stands for a look: as near as everything that moves in it allows, and never nearer than a fifth of the thing. */
  seen({ toward: t, box: n }, { over: i, low: r }) {
    const s = this.live(), o = Array.from({ length: 8 }, (g, x) => this.onTable(new L(n[x & 1][0], n[x >> 1 & 1][1], n[x >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, x) => g.add(x), new L()).multiplyScalar(1 / 8), l = ge(t).normalize(), c = new L(-l.y, l.x, 0).normalize(), u = new L().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [Pr * s.width / d, Pr * s.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of o)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * Pr / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: L4, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: ge(t.toward).normalize(), at: this.onTable(ge(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = Mn(oe(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(c.look, this.thing.stood(t, a, c));
      s = u < 1 ? Nr(o, d, u, l) : d, o = d;
    }
    return s;
  }
  lastOf(t) {
    const n = this.thing.timeline(t, !0), i = n.phases[n.phases.length - 1];
    return this.seen(i.look, this.thing.stood(t, n, i));
  }
  // ---- a frame ----
  /** Poses the pieces when they moved, and says how the eye stands now. */
  set() {
    const { thing: t, going: n, state: i } = this, r = !this.posed;
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Nr(this.from, n.to, Mn(oe(n.t, 0, tf)));
    const s = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), o = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rate: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (m, g) => ({ ...m, dir: m.dir.clone().applyAxisAngle(new L(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const m = u < 0 ? 99 : this.at - c;
        return r && t.finish(m, u < 0 ? null : s(d[u - 1])), this.there = o, u < 0 ? f(this.whole(), (1 - this.at / Sa) * -0.25) : f(Nr(this.lastOf(d[u - 1]), this.whole(), Mn(oe(m, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(m / Aa, 1) * Math.PI)));
      }
      const p = (this.at - a[u]) * l;
      return r && t.pose(d[u], p, !0, 0, u ? s(d[u - 1]) : o), this.there = s(d[u]), this.through(d[u], p, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / ef : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? Ps : this.t, this.was), this.there = o, this.from ? Nr(this.from, this.whole(), Mn(oe(this.t, 0, 1.1))) : this.whole());
  }
  draw(t) {
    const { renderer: n, lens: i, hand: r, host: s, thing: o } = this, [a, l] = [s.clientWidth, s.clientHeight];
    if (!a || !l) return;
    (this.size.w !== a || this.size.h !== l) && (this.size = { w: a, h: l }, n.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(this.grade.pixels / (a * l)))), n.setSize(a, l, !1));
    const c = this.eye = t ?? this.set(), u = Math.sin(c.over * Math.PI) * o.told.whole * 0.22, { middle: d } = o;
    o.root.matrix.makeTranslation(-d.x, -d.y, -d.z), o.root.matrix.premultiply(new et().makeRotationX(c.over * Math.PI)).premultiply(new et().makeTranslation(0, 0, d.z - c.low + u)), o.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(Di(c.dir.z, -1, 1)), p = r.pitch ? Di(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = p - f);
    const m = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new L(Math.cos(p) * Math.cos(m), Math.cos(p) * Math.sin(m), Math.sin(p)), x = qn(P4, Pr, c.lens), b = c.scale * l / (2 * x), w = o.told.whole;
    i.fov = Me.radToDeg(Math.atan(x) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(b - w * 3, b * 0.02), i.far = b + w * 6, i.position.copy(c.at).addScaledVector(g, b), i.lookAt(c.at);
    const { room: v } = c;
    i.setViewOffset(a, l, a / 2 - (v.left + v.width / 2 + r.x), l / 2 - (v.top + v.height / 2 + r.y), a, l), i.updateProjectionMatrix(), n.render(this.scene, i);
  }
}
const V4 = Math.cos(0.5);
function nf(e, t) {
  const n = new Uint16Array(t, e.corners[0], e.corners[1] * 3), i = new Float32Array(n.length);
  for (let g = 0; g < n.length; g++) i[g] = n[g] / 65535 * e.size;
  const r = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), s = r.length / 3, o = new Float32Array(r.length), a = new Uint32Array(i.length / 3 + 1);
  for (let g = 0; g < s; g++) {
    const [x, b, w] = [r[g * 3] * 3, r[g * 3 + 1] * 3, r[g * 3 + 2] * 3], [v, k, T] = [i[b] - i[x], i[b + 1] - i[x + 1], i[b + 2] - i[x + 2]], [E, C, N] = [i[w] - i[x], i[w + 1] - i[x + 1], i[w + 2] - i[x + 2]], [S, A, V] = [k * N - T * C, T * E - v * N, v * C - k * E], z = Math.hypot(S, A, V) || 1;
    o[g * 3] = S / z, o[g * 3 + 1] = A / z, o[g * 3 + 2] = V / z;
    for (let W = 0; W < 3; W++) a[r[g * 3 + W] + 1]++;
  }
  for (let g = 1; g < a.length; g++) a[g] += a[g - 1];
  const [l, c] = [a.slice(), new Uint32Array(r.length)];
  for (let g = 0; g < r.length; g++) c[l[r[g]]++] = Math.floor(g / 3);
  const [u, d] = [new Float32Array(r.length * 3), new Float32Array(r.length * 3)];
  for (let g = 0; g < r.length; g++) {
    const [x, b] = [r[g], Math.floor(g / 3) * 3];
    let [w, v, k] = [0, 0, 0];
    for (let E = a[x]; E < a[x + 1]; E++) {
      const C = c[E] * 3;
      o[b] * o[C] + o[b + 1] * o[C + 1] + o[b + 2] * o[C + 2] < V4 && b !== C || (w += o[C], v += o[C + 1], k += o[C + 2]);
    }
    const T = Math.hypot(w, v, k) || 1;
    u.set(i.subarray(x * 3, x * 3 + 3), g * 3), d[g * 3] = w / T, d[g * 3 + 1] = v / T, d[g * 3 + 2] = k / T;
  }
  const f = new Nt();
  f.setAttribute("position", new tt(u, 3)), f.setAttribute("normal", new tt(d, 3));
  const p = new Nt();
  p.setAttribute("position", new tt(i, 3)), p.setIndex(new tt(r, 1));
  const m = um(p, 25);
  return { mesh: f, edges: new tn().setPositions(m), lines: m };
}
const Qr = 10726841, O4 = 16183780, rf = 1.15, Er = 0.26, F4 = 6, of = new L(0, 0, 1), sf = 0.5, I4 = { during: [], after: [] }, Ns = 0.3, Dr = (e) => e.clone().multiplyScalar(Et() ? 0.45 : 0.62);
function z4(e) {
  if (!e) return new Ae(Qr);
  const t = new Ae(e);
  if (t.getHex() === cm || t.getHex() === ha) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new Ae(Qr) : t.lerp(new Ae(Qr), 0.55);
}
class tA {
  constructor(t, n, i) {
    this.told = t, this.numbers = n, this.root = new fe(), this.box = new Le(), this.steps = [], this.film = [], this.shapes = /* @__PURE__ */ new Map(), this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new d0(new di(1, 10, 8), new Pn({ color: O4, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1;
    for (const r of t.shapes) if (r.corners[0] + r.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: r, at: s, color: o, soft: a }) => {
      const { corners: l, size: c } = t.shapes[r], u = new Uint16Array(n, l[0], l[1] * 3), [d, f] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let m = 0; m < u.length; m++)
        u[m] < d[m % 3] && (d[m % 3] = u[m]), u[m] > f[m % 3] && (f[m % 3] = u[m]);
      const p = ge(s);
      return { at: p, box: new Le(ge(d).multiplyScalar(c / 65535).add(p), ge(f).multiplyScalar(c / 65535).add(p)), color: new Ae(o ?? bn), calm: z4(o), soft: !!a, drawn: null };
    });
    for (const r of i) {
      const s = t.steps[r];
      if (!s || !("parts" in s)) continue;
      const { before: o } = s, a = s.parts.filter(({ objects: c }) => c.length);
      for (const { gives: c } of a) for (const { objects: u, springs: d } of c ?? []) for (const f of u) this.bends.set(f, d.map(v4));
      const l = {
        id: r,
        before: o,
        parts: a.map((c) => ({ part: c, way: new b4(c, this.around(c.objects).getSize(new L()).length() / 2) })),
        looks: s.looks.map((c, u) => this.placed(c, a, u, o)),
        first: !o.length,
        wires: s.wires ?? I4
      };
      for (const { part: c, way: u } of l.parts) c.kind === "screw" && c.held && /screw|bolt/i.test(c.name) && this.screws.set(c.objects[0], { way: u.axis, held: c.held, kind: /hex|socket/i.test(c.name) ? "hex" : /slot/i.test(c.name) ? "slot" : "cross" });
      a.length && (s.still !== "looking" && this.steps.push(l), this.film.push(l));
    }
    this.box = this.around(this.end), this.middle = this.box.getCenter(new L()), this.glue.count = 0, this.glue.frustumCulled = !1, this.root.add(this.glue), this.root.matrixAutoUpdate = !1;
  }
  get end() {
    return this.told.end;
  }
  has(t) {
    return this.steps.some((n) => n.id === t);
  }
  /** All that is in the picture once a step is done. */
  after(t) {
    return [...t.before, ...t.parts.flatMap(({ part: n }) => n.objects)];
  }
  /** The look at screws with a corner of the piece they hold in it. Close behind a large board nobody could tell where they are. */
  placed(t, n, i, r) {
    if (n.some((u) => u.group === i && !Ma.includes(u.kind))) return t;
    const s = n.filter((u) => !Ma.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new Le(ge(t.box[0]), ge(t.box[1])), c = l.getCenter(new L());
    return l.expandByPoint(new L(...[0, 1, 2].map((u) => (Math.abs(o.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? o : a).getComponent(u)))), { ...t, box: [l.min.toArray(), l.max.toArray()] };
  }
  /** All that has to be made before a step can be shown, or the finished thing without one. A wire's number comes after those of all pieces. */
  needs(t) {
    const n = t ? [...t.wires.during, ...t.wires.after] : this.told.laid ?? [];
    return [...t ? this.after(t) : this.end, ...n.map((i) => this.pieces.length + i)];
  }
  made(t) {
    return t < this.pieces.length ? !!this.pieces[t].drawn : !!this.wires[t - this.pieces.length];
  }
  around(t) {
    return t.reduce((n, i) => n.union(this.pieces[i].box), new Le());
  }
  timeline(t, n) {
    const i = `${t.id}`;
    if (!this.lines.has(i)) {
      const r = (o) => {
        const a = o.indexOf(t);
        return a > 0 ? o[a - 1].looks.at(-1) ?? null : null;
      }, s = (o, a) => C4(t, this.told.whole, r(o), a, a && this.short);
      this.lines.set(i, { slow: s(this.steps, !1), brisk: s(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** From now on the film shows only the main things. */
  shorten() {
    this.short = !0, this.lines.clear();
  }
  /** How it stands on the table in a phase: turned over or not, and its lowest point then. */
  stood(t, n, i) {
    const r = [...t.before, ...n.phases.slice(0, n.phases.indexOf(i)).flatMap(({ items: s }) => s.flatMap(({ part: o }) => o.objects))];
    return { over: i.look.over, low: this.lowest(r.length ? r : i.items.flatMap(({ part: s }) => s.objects), i.look.over) };
  }
  lowest(t, n) {
    const i = this.around(t);
    return n ? 2 * this.middle.z - i.max.z : i.min.z;
  }
  // ---- making its pieces ----
  /** Makes what these need, a little at a time so that the page stays usable. `false` when it was thrown away meanwhile. */
  async prepare(t, n = () => !0) {
    let i = performance.now();
    for (const r of t)
      if (!this.made(r)) {
        if (performance.now() - i > F4) {
          if (await new Promise((s) => setTimeout(s)), this.gone || !n()) return !1;
          i = performance.now();
        }
        r < this.pieces.length ? this.make(r) : this.lead(r - this.pieces.length);
      }
    return !this.gone;
  }
  ready(t) {
    return t.every((n) => this.made(n));
  }
  lit(t, n) {
    return this.grade.plain ? new f0(n) : new Pn({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new Nt().setAttribute("position", new tt(t.lines.slice(), 3)), new oi(t.thin, new Tt({ toneMapped: !1 }))) : new ht(t.edges, new Ft({ linewidth: rf, toneMapped: !1 }));
  }
  /** From now on it is drawn like this, with all that is made already. */
  draw(t) {
    t.thin === this.grade.thin && t.plain === this.grade.plain || (this.grade = t, this.pieces.forEach(({ drawn: n }, i) => {
      n && (n.mesh.material.dispose(), n.mesh.material = this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), n.line && (n.line.removeFromParent(), n.line.material.dispose(), n.line = this.edged(n.rest?.shape ?? this.shapes.get(this.told.objects[i].shape)), n.rest && (n.line.frustumCulled = !1), n.mesh.add(n.line)));
    }), this.wires.forEach(({ mesh: n }) => {
      n.material.dispose(), n.material = this.lit(0.7, { side: dt });
    }));
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let s = this.shapes.get(i);
    s || this.shapes.set(i, s = nf(this.told.shapes[i], this.numbers));
    const o = r ? nf(this.told.shapes[i], this.numbers) : s, a = new ie(o.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft ? this.edged(o) : null, c = new ie(s.mesh, new Se({ transparent: !0, depthWrite: !1, toneMapped: !1, color: bn, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })), u = new ie(o.mesh, new Se({ transparent: !0, depthWrite: !1, depthFunc: Cf, toneMapped: !1, color: bn }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], s = new Ef(r.map(ge)), o = new Ae(n), a = new ie(new Df(s, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: dt }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: o, calm: o.clone().lerp(new Ae(Qr), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
  }
  /** Shows wires, each as much as this says, from its quiet color at 0 to its own at 1. */
  laid(t, n) {
    this.wires.forEach(({ mesh: i, color: r, calm: s, high: o }, a) => {
      const l = t(a);
      if (i.visible = l > 4e-3, !i.visible) return;
      const { material: c } = i;
      c.color.copy(s).lerp(r, n(o)), c.opacity = l, c.transparent !== l < 0.996 && (c.transparent = l < 0.996, c.needsUpdate = !0);
    });
  }
  /** The drive on a screw's head, because one that is drawn as a plain cylinder doesn't show that it turns. */
  markOf(t) {
    const n = this.screws.get(t);
    if (!n) return null;
    const { way: i, held: r, kind: s } = n;
    if (!this.marks.has(s)) {
      const d = new Rf(), [f, p] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, x) => [0.55 * Math.cos(x * Math.PI / 3), 0.55 * Math.sin(x * Math.PI / 3)]) : s === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, x], b) => b ? d.lineTo(g, x) : d.moveTo(g, x)), this.marks.set(s, new Lf(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new L()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new ie(this.marks.get(s), new Se({ toneMapped: !1, side: dt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new L()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new bt().setFromUnitVectors(of, i), new L(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i), a = new Set(t.before), l = /* @__PURE__ */ new Map();
    for (const b of o) for (const w of b.items) for (const v of w.part.objects) l.set(v, [w, b]);
    this.pieces.forEach((b, w) => {
      if (!b.drawn) return;
      const v = l.get(w);
      if (v) return this.move(w, v[0], n, i, v[1] === o[0] ? r : 0);
      let k = 0, T = Dr(b.calm);
      const E = b.calm.clone();
      if (a.has(w)) {
        k = !s || s.all.has(w) ? 1 : Ei(oe(n, 0, Er)), s?.fresh.has(w) && (T = new Ae(bn).lerp(T, oe(n, 0, Er)));
        for (const C of o) {
          const N = Math.min(oe(n, C.from + C.travel * 0.5, C.from + C.travel), 1 - oe(n, C.until - 0.1, C.until + 0.25));
          C.look.pale?.includes(w) && (k = Math.min(k, Me.lerp(1, 0.16, N)));
          const S = C.items.find(({ part: A }) => A.aside?.includes(w));
          S && (k = Math.min(k, 1 - Math.min(oe(n, C.from, C.from + 0.3), 1 - oe(n, S.end, S.end + 0.3))));
        }
      } else s?.all.has(w) && (k = 1 - oe(n, 0, Er));
      if (s?.own) {
        const C = a.has(w) ? oe(n, 0, Er) : 0;
        E.lerp(b.color, 1 - C), T = Dr(E);
      }
      this.wear(w, { color: E, edge: T, alpha: k, veil: k < 0.996 });
    }), this.glueOn(o, n);
    const c = o.flatMap((b) => b.items), [u, d] = [Math.min(...c.map(({ start: b }) => b)), Math.max(...c.map(({ end: b }) => b)) + (i ? 0 : Xr)], f = i ? 0.2 : Ns, [p, m] = [oe(n, 0, Math.min(f, u)), oe(n, d, d + f)], { during: g, after: x } = t.wires;
    this.laid((b) => {
      const w = g.includes(b) ? !s || s.wires.includes(b) ? 1 : p : s?.wires.includes(b) ? 1 - p : 0;
      return Me.lerp(w, x.includes(b) ? 1 : 0, m);
    }, () => s?.own ? 1 - p : 0);
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), s = (a) => Mn(oe(t, 0.35 + a * 0.8, 0.95 + a * 0.8)), o = this.told.laid ?? [];
    this.laid((a) => o.includes(a) ? !n || n.wires.includes(a) ? 1 : oe(t, 0, Ns) : n?.wires.includes(a) ? 1 - oe(t, 0, Ns) : 0, (a) => s((a - this.box.min.z) / r)), this.pieces.forEach((a, l) => {
      if (!a.drawn) return;
      const c = (a.box.min.z / 2 + a.box.max.z / 2 - this.box.min.z) / r, u = a.calm.clone().lerp(a.color, s(c));
      this.wear(l, { color: u, edge: Dr(u), alpha: i.has(l) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(Ei(u), p ? Mn(oe(l, s, s + sf)) : Ei(oe(l, s, s + 0.24))), { off: g, turn: x, give: b } = i.pose(w4(r, l - o, i.long)), w = p ? oe(l, s + sf, a + 0.2) : c ? oe(l, a, a + 0.2) : oe(l, a + Xr, a + Xr + Ym), v = new Ae(bn);
    this.wear(t, { color: v.clone().lerp(d.calm, w), edge: Dr(v).lerp(v, w), alpha: m, veil: !1, heavy: w > 0.5, through: 0.35 * (1 - w) * m, ghost: i.long ? m * (1 - oe(oe(l, o, a), 0.55, 0.95)) * (Et() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new et().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new et().makeRotationFromQuaternion(x)), f.matrix.premultiply(new et().makeTranslation(i.about.clone().add(g)));
    for (const { objects: k } of n.gives ?? []) for (const T of k) this.bend(T, b);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u } = this.pieces[t], { mesh: d, line: f, mark: p, ghost: m, through: g } = u;
    if (d.visible = r > 4e-3, m.visible = l > 0.01, !d.visible) return;
    d.matrix.makeTranslation(c);
    const x = r < 0.996 || a > 0.01;
    for (const b of [d.material, f?.material])
      b && (b.opacity = r, b.transparent !== x && (b.transparent = x, b.needsUpdate = !0), b.depthWrite = !s);
    d.material.color.copy(n), d.renderOrder = s ? 0.5 : x ? 2 : 0, d.castShadow = r > 0.6, f && (f.renderOrder = d.renderOrder, f.material.color.copy(i), this.grade.thin || (f.material.linewidth = o ? 2 : rf)), g.visible = a > 0.01, g.material.opacity = a, m.material.opacity = l, p && (p.visible = r > 0.5, p.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [s, o] = [r?.rest, this.bends.get(t)];
    if (!s || !o || s.bent === n) return;
    s.bent = n;
    const a = new L(), l = (d, f) => {
      for (let p = 0; p < d.length; p += 3)
        k4(a.set(d[p], d[p + 1], d[p + 2]).add(i), o, n).sub(i), f[p] = a.x, f[p + 1] = a.y, f[p + 2] = a.z;
      return f;
    }, c = s.shape.mesh.attributes.position;
    if (l(s.mesh, c.array), c.needsUpdate = !0, !s.lines.length) return;
    const u = l(s.lines, new Float32Array(s.lines.length));
    if (!s.shape.thin) return void s.shape.edges.setPositions(u);
    s.shape.thin.attributes.position.array.set(u), s.shape.thin.attributes.position.needsUpdate = !0;
  }
  /** Which way the side of a piece looks that this point lies on, so that a drop lies flat on it. */
  faces(t, n) {
    const i = t.objects.map((s) => this.pieces[s].box).reduce((s, o) => o.distanceToPoint(n) < s.distanceToPoint(n) ? o : s), r = [0, 1, 2].map((s) => Math.min(Math.abs(n.getComponent(s) - i.min.getComponent(s)), Math.abs(n.getComponent(s) - i.max.getComponent(s))));
    return new L().setComponent(r.indexOf(Math.min(...r)), 1);
  }
  glueOn(t, n) {
    let i = 0;
    for (const { glue: r, items: s } of t) {
      if (!r) continue;
      const o = this.told.whole * 0.016;
      for (const { part: a, end: l } of s) (a.glue ?? []).forEach((c, u, d) => {
        const f = u / d.length * 0.7, p = o * Ei(oe(oe(n, ...r), f, f + 0.3)), m = oe(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new et().compose(ge(c), new bt().setFromUnitVectors(of, this.faces(a, ge(c))), new L(g, g, p * 0.1 * (1 - 0.8 * m))));
      });
    }
    this.glue.count = i, i && (this.glue.instanceMatrix.needsUpdate = !0);
  }
  dispose() {
    this.gone = !0;
    for (const { drawn: t } of this.pieces)
      if (t) {
        for (const n of [t.mesh, t.line, t.ghost, t.through, t.mark]) n?.material.dispose();
        t.rest?.shape.mesh.dispose(), t.rest?.shape.edges.dispose(), t.rest?.shape.thin?.dispose();
      }
    for (const { mesh: t, edges: n, thin: i } of this.shapes.values())
      t.dispose(), n.dispose(), i?.dispose();
    for (const t of this.marks.values()) t.dispose();
    this.wires.forEach(({ mesh: t }) => {
      t.geometry.dispose(), t.material.dispose();
    }), this.glue.geometry.dispose(), this.glue.material.dispose(), this.glue.dispose(), this.root.clear(), this.root.removeFromParent();
  }
}
function nA(e, t, n) {
  const i = new AbortController(), { signal: r } = i;
  let s = null, o = 1;
  const a = (u) => {
    const d = t.getBoundingClientRect();
    return [u.clientX - d.left, u.clientY - d.top];
  }, l = (u, d, f = !0) => e.addEventListener(u, d, { signal: r, passive: f });
  l("pointerdown", (u) => {
    s || !n() || u.button > 2 || u.target.closest("button, a, input") || (s = { id: u.pointerId, x: u.clientX, y: u.clientY, slides: u.button > 0 || u.shiftKey }, e.setPointerCapture(u.pointerId));
  }), l("pointermove", (u) => {
    if (s?.id !== u.pointerId) return;
    const [d, f] = [u.clientX - s.x, u.clientY - s.y];
    !d && !f || (Object.assign(s, { x: u.clientX, y: u.clientY }), s.slides ? n()?.slide(d, f) : n()?.turn(d, f));
  });
  const c = (u) => {
    s?.id === u.pointerId && (s = null);
  };
  return l("pointerup", c), l("pointercancel", c), l("contextmenu", (u) => n() && u.preventDefault(), !1), l("wheel", (u) => {
    if (!n()) return;
    u.preventDefault();
    const d = u.deltaMode === 1 ? 16 : 1;
    n()?.zoom(Math.exp(-Math.max(-60, Math.min(60, u.deltaY * d)) * (u.ctrlKey ? 0.012 : 25e-4)), ...a(u));
  }, !1), l("gesturestart", (u) => {
    u.preventDefault(), o = u.scale;
  }, !1), l("gesturechange", (u) => {
    u.preventDefault(), n()?.zoom(u.scale / o, ...a(u)), o = u.scale;
  }, !1), () => i.abort();
}
const B4 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function $4(e, t) {
  return `${Rp(e, t)} ${t ?? "mm"}`;
}
function j4(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function iA({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ M("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(af, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(af, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ M("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${B4[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(Te, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ M("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        j4(e.meshes)
      ] })
    ) : null
  ] });
}
function af({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ M("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: $4(t, n) })
  ] });
}
const Xm = Ea(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = O(null);
  return Tf(l, () => c.current), Am(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Oa(
    /* @__PURE__ */ h(
      "div",
      {
        ref: c,
        style: { width: n },
        className: G("fixed overflow-y-auto", s),
        ...a,
        children: o
      }
    ),
    document.body
  );
}), Qm = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Zm = "nurb.exportFormat";
function W4() {
  try {
    const e = localStorage.getItem(Zm);
    if (Qm.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function rA({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = F(W4), [c, u] = F(!1), [d, f] = F(null), [p, m] = F(null), g = O(null), x = O(null), b = O(null), w = O(null), v = O(0);
  Tf(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = O({ partId: t, revision: r, runId: s });
  I(() => {
    const N = k.current;
    N.partId === t && Object.is(N.revision, r) && Object.is(N.runId, s) || (k.current = { partId: t, revision: r, runId: s }, v.current += 1, f(null), m(null));
  }, [t, r, s]), I(() => {
    if (!c) return;
    const N = (A) => {
      const V = A.target;
      g.current?.contains(V) || w.current?.contains(V) || u(!1);
    }, S = (A) => {
      if (A.key === "Escape") {
        u(!1), x.current?.focus();
        return;
      }
      if (A.key !== "ArrowDown" && A.key !== "ArrowUp") return;
      const V = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (V.length === 0) return;
      A.preventDefault();
      const z = A.key === "ArrowDown" ? 1 : -1, W = V.indexOf(document.activeElement), he = W === -1 ? z === 1 ? 0 : V.length - 1 : (W + z + V.length) % V.length;
      V[he].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", S);
    };
  }, [c]);
  const T = async (N, S) => {
    const A = ++v.current;
    f(N), m(null);
    try {
      await S(), A === v.current && u(!1);
    } catch (V) {
      if (A !== v.current) return;
      m(V instanceof Error ? V.message : "The download did not finish."), u(!0);
    } finally {
      A === v.current && f(null);
    }
  }, E = (N) => T(N, () => n(N)), C = (N) => {
    l(N);
    try {
      localStorage.setItem(Zm, N);
    } catch {
    }
    E(N);
  };
  return /* @__PURE__ */ M("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ M("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ M(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? T("slicer", o.open) : E(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ h(J, { name: "download" }),
            d ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ h(
        "button",
        {
          ref: x,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => u((N) => !N),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ h(J, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ M(
      Xm,
      {
        ref: w,
        anchor: x,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ h("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Cl(r) }) : null
          ] }),
          p ? /* @__PURE__ */ M("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ h("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ h("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ M(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Qm.map((N) => {
                  const S = d === N.format, A = !o && a === N.format;
                  return /* @__PURE__ */ M(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": A || void 0,
                      onClick: () => C(N.format),
                      className: G(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        A && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ M("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: N.format.toUpperCase() }),
                          A ? /* @__PURE__ */ h(J, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          S ? /* @__PURE__ */ M("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : N.recommended ? /* @__PURE__ */ h("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: N.caption })
                      ]
                    },
                    N.format
                  );
                }),
                /* @__PURE__ */ M(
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
                      /* @__PURE__ */ M("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ h("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ M("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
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
function oA({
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
  return I(() => {
    const u = (f) => {
      const p = f.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ M(
    Xm,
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
        /* @__PURE__ */ M("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ h("span", { children: "Print on" }),
          /* @__PURE__ */ h("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((u) => {
          const d = u.name === n;
          return /* @__PURE__ */ M(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => r(u.name),
              className: G(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(J, { name: "check" }) : null }),
                /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: u.label }),
                u.name === i ? /* @__PURE__ */ h("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            u.name
          );
        }),
        /* @__PURE__ */ h("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ M(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        o ? /* @__PURE__ */ M(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ h("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ h(J, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Jm({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ M(
    "div",
    {
      className: `chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${n === 14 ? "px-3.5" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ h("div", { className: "text-label shrink-0 font-semibold text-ink", children: e }),
        t ? /* @__PURE__ */ h("div", { className: "text-caption min-w-0 text-muted tabular-nums", children: t }) : null
      ]
    }
  );
}
const lf = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", jn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Lr = "text-caption text-muted";
function sA({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = Bf(), [l, c] = F("catalog"), [u, d] = F(""), [f, p] = F(null), [m, g] = F(""), [x, b] = F("256"), [w, v] = F("256"), [k, T] = F("256"), [E, C] = F(""), [N, S] = F(""), [A, V] = F(null);
  I(() => {
    const B = (H) => {
      H.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const z = vt(() => {
    const B = u.trim().toLowerCase(), H = B ? e.filter(
      (re) => re.label.toLowerCase().includes(B) || re.brand.toLowerCase().includes(B) || lf(re.bed).toLowerCase().includes(B)
    ) : e, _ = [], Z = /* @__PURE__ */ new Map();
    for (const re of H)
      Z.has(re.brand) || (Z.set(re.brand, []), _.push(re.brand)), Z.get(re.brand).push(re);
    return _.map((re) => ({ brand: re, rows: Z.get(re) }));
  }, [e, u]), W = (B) => {
    B && !m.trim() && g(B.trim()), V(null), c("custom");
  }, he = () => {
    if (!s) return;
    const B = m.trim();
    if (!B) {
      V("Give this printer a name.");
      return;
    }
    const H = [Number(x), Number(w), Number(k)];
    if (H.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      V("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    V(null), s({
      label: B,
      bed: [H[0], H[1], H[2]],
      ...E.trim() ? { slicer: E.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, ae = A || i;
  return Oa(
    /* @__PURE__ */ h(
      "div",
      {
        ref: a,
        className: "modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
        onClick: (B) => B.target === B.currentTarget && o(),
        children: /* @__PURE__ */ M(
          "div",
          {
            className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Add a printer",
            children: [
              /* @__PURE__ */ h(
                Jm,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(Vo, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ M("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ M("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    fa,
                    {
                      label: "Printer source",
                      options: [
                        { value: "catalog", label: "Catalog" },
                        { value: "custom", label: "Custom" }
                      ],
                      value: l,
                      onValueChange: (B) => {
                        V(null), c(B);
                      },
                      className: "shrink-0"
                    }
                  ) : null
                ] }),
                l === "catalog" ? /* @__PURE__ */ M("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                  /* @__PURE__ */ h("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ h(J, { name: "search" }) }),
                  /* @__PURE__ */ h(
                    "input",
                    {
                      name: "printer-search",
                      "aria-label": "Search printers",
                      placeholder: "Search printers or bed size",
                      value: u,
                      onChange: (B) => d(B.target.value),
                      autoFocus: !0,
                      className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                    }
                  )
                ] }) : null
              ] }),
              l === "catalog" ? /* @__PURE__ */ M(q, { children: [
                /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: z.length === 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  s ? /* @__PURE__ */ M(
                    "button",
                    {
                      type: "button",
                      onClick: () => W(u),
                      className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                      children: [
                        "+ Add ",
                        u.trim() ? `"${u.trim()}"` : "a custom printer"
                      ]
                    }
                  ) : null
                ] }) : z.map((B) => /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
                  /* @__PURE__ */ h("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: B.brand }),
                  B.rows.map((H) => {
                    const _ = f === H.name;
                    return /* @__PURE__ */ M(
                      "button",
                      {
                        type: "button",
                        disabled: n,
                        "aria-pressed": _,
                        onClick: () => p(H.name),
                        className: G(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          _ ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: _ ? /* @__PURE__ */ h(J, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: H.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: lf(H.bed) })
                        ]
                      },
                      H.name
                    );
                  })
                ] }, B.brand)) }),
                ae ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
                /* @__PURE__ */ M("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  s ? /* @__PURE__ */ M("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                    "Not listed?",
                    " ",
                    /* @__PURE__ */ h(
                      "button",
                      {
                        type: "button",
                        onClick: () => W(u),
                        className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                        children: "Add a custom printer"
                      }
                    )
                  ] }) : /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                  /* @__PURE__ */ h(Te, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                  /* @__PURE__ */ h(
                    Te,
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
              ] }) : /* @__PURE__ */ M(
                "form",
                {
                  className: "flex min-h-0 flex-1 flex-col",
                  onSubmit: (B) => {
                    B.preventDefault(), he();
                  },
                  children: [
                    /* @__PURE__ */ M("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Lr, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: jn,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: m,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ M("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Lr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ M("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${jn} font-mono tabular-nums`,
                                value: x,
                                onChange: (B) => b(B.target.value)
                              }
                            )
                          ] }),
                          /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-y",
                                inputMode: "decimal",
                                className: `${jn} font-mono tabular-nums`,
                                value: w,
                                onChange: (B) => v(B.target.value)
                              }
                            )
                          ] }),
                          /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-z",
                                inputMode: "decimal",
                                className: `${jn} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => T(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Lr, children: "Preferred slicer" }),
                        /* @__PURE__ */ M(
                          "select",
                          {
                            name: "slicer-app",
                            className: jn,
                            value: N,
                            onChange: (B) => S(B.target.value),
                            children: [
                              /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                              t.map((B) => /* @__PURE__ */ h("option", { value: B.name, children: B.label }, B.name))
                            ]
                          }
                        )
                      ] }) : null,
                      /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Lr, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: jn,
                            placeholder: "e.g. Voron 2.4 300",
                            value: E,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    ae ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
                    /* @__PURE__ */ M("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(Te, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                      /* @__PURE__ */ h(Te, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
                    ] })
                  ]
                }
              )
            ]
          }
        )
      }
    ),
    document.body
  );
}
function _4(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -U4(e));
  return { lo: cf(Math.floor(n / r) * r, r), hi: cf(Math.ceil(i / r) * r, r), step: r };
}
function aA(e, t) {
  const n = _4(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function eg(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Ta = 25.4;
function Zr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? eg(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Ta);
}
function ql(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Ta, s = i === "int" ? 1 : (t === "mm" ? 1 : Ta / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Po(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Zr(l, t) === Zr(a(c), t),
    read: (l) => {
      const c = o(Zr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function lA(e, t) {
  const n = ql(e);
  if (n) return n.read(t);
  const i = eg(t);
  return Number.isFinite(i) || ng(e) || ig(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Zr(t, "mm").toFixed(6);
}
function cA(e, t) {
  const n = e && ql(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function U4(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function cf(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const H4 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function tg(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : H4.has(e.kind);
}
function uA(e, t) {
  const n = {};
  for (const i of e) {
    if (!tg(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function dA(e, t, n, i) {
  const r = e.filter(tg), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const G4 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, ng = (e) => e.kind === "int" && !G4.test(e.name);
function fA(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const q4 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, K4 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, Y4 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function ig(e) {
  const t = ql(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return Y4.test(n) || n.endsWith("_mm") ? "mm" : q4.test(n) ? "°" : K4.test(n) ? "" : "mm";
}
const hA = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !ng(e) && ["mm", "in"].includes(ig(e)), X4 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, pA = (e) => rt(X4(e)), Q4 = [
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
function rg(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const Z4 = Q4.map(([e, t]) => ({ name: e, at: rg(t) }));
function mA(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = rg(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return Z4.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const J4 = "" + new URL("nurb-lockup.svg", import.meta.url).href, e6 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, t6 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, n6 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, i6 = "" + new URL("favicon.svg", import.meta.url).href, r6 = "" + new URL("auth-plane.svg", import.meta.url).href, o6 = "" + new URL("ghost-bracket.svg", import.meta.url).href, s6 = "" + new URL("404-squiggle.svg", import.meta.url).href, Kl = { lockup: J4, mark: e6, markOutline: t6, markSmall: n6, favicon: i6, authPlane: r6, ghostBracket: o6, squiggle: s6 }, Yl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Ti = 240, Rr = 148;
function Zt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function og({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((A) => A > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((A) => A / s), c = [
    Zt(0, 0, 0),
    Zt(o, 0, 0),
    Zt(o, a, 0),
    Zt(0, a, 0),
    Zt(0, 0, l),
    Zt(o, 0, l),
    Zt(o, a, l),
    Zt(0, a, l)
  ], u = c.map((A) => A[0]), d = c.map((A) => A[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), x = Math.min((Ti - 60) / (p - f), (Rr - 40) / (g - m)), b = Ti / 2 - (f + p) / 2 * x, w = Rr / 2 - (m + g) / 2 * x, v = (A) => `${(c[A][0] * x + b).toFixed(1)},${(c[A][1] * x + w).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, T = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, E = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = Ti / 2, N = Math.max(...c.map((A) => A[1])) * x + w + 6, S = (p - f) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${Ti} ${Rr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ M("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: T }),
    /* @__PURE__ */ h("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ M("svg", { viewBox: `0 0 ${Ti} ${Rr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: N, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ M("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const sg = ce.out, ag = 2.5, Vr = 20, a6 = 10;
function l6({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = O("idle"), l = O(!1), c = O(0), u = O(0), d = O(0), f = O(null), p = O(e);
  p.current = e;
  const m = ve((v) => {
    a.current = v, o(v);
  }, []), g = ve(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), x = ve(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), si("press"), d.current)) return;
      u.current = performance.now();
      const k = (T) => {
        const E = Math.max(0, Math.min(64, T - u.current));
        if (u.current = T, c.current += l.current ? E : -E * ag, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(Vr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Vr, Math.floor(c.current / t * Vr));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), b = ve(() => {
    a.current === "holding" && (l.current = !1, f.current = null, m("releasing"));
  }, [m]);
  return I(() => {
    const v = () => b(), k = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", k), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", k), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), x({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const k = f.current;
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > a6 && b();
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
  }, phase: s, progress: i / Vr, reset: g };
}
function c6({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = l6({ onConfirm: i, holdMs: n, disabled: s }), u = be(), d = pt(), f = l === "committed", p = Math.round(n / 100) / 10, m = ho(0), g = Hr(m, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return I(() => {
    if (!f) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [f, c]), I(() => {
    if (u) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = ii(m, 1, { duration: Q.tick, ease: "linear" });
      return () => w.stop();
    }
    const x = m.get();
    if (l === "holding") {
      const w = ii(m, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const b = ii(m, 0, { duration: n * x / ag / 1e3, ease: sg });
    return () => b.stop();
  }, [l, n, u, m]), /* @__PURE__ */ M(
    Te,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(uf, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(uf, { committed: f, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ M("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f ? t : "" })
      ]
    }
  );
}
function uf({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: sg };
  return /* @__PURE__ */ M("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ h(
      K.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ M(
      K.span,
      {
        initial: !1,
        animate: { opacity: e ? 1 : 0 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
        children: [
          /* @__PURE__ */ h(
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
              children: /* @__PURE__ */ h("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
function gA({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = Bf(), a = O(null);
  return I(() => {
    a.current?.focus();
  }, []), /* @__PURE__ */ M(
    "dialog",
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      onCancel: (l) => {
        l.preventDefault(), s();
      },
      onClick: (l) => {
        l.target === l.currentTarget && s();
      },
      "data-tauri-drag-region": "false",
      className: "modal panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30",
      children: [
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ h("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ M("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ h(Te, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(c6, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(Te, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const u6 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', d6 = u6.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function yA({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: d6 }
    }
  );
  return t ? /* @__PURE__ */ h(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ h("div", { className: "inline-flex", children: i });
}
const f6 = ce.out, h6 = { duration: 0 }, p6 = typeof window > "u" ? I : Ge;
function m6({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = O(null), [r, s] = F({ status: "loading", instant: !1 }), o = O(t);
  o.current = t;
  const a = O(n);
  return a.current = n, p6(() => {
    const l = i.current, c = (m, g) => s((x) => x.status === m && x.instant === g ? x : { status: m, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, f = () => {
      u && (c("ready", d), o.current?.());
    }, p = () => {
      u && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? f() : p(), () => {
      u = !1;
    }) : (c("loading", !1), l.addEventListener("load", f), l.addEventListener("error", p), () => {
      u = !1, l.removeEventListener("load", f), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function g6({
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
  const d = be() === !0, { ref: f, status: p, instant: m } = m6({ src: e, onReady: l, onError: c }), g = p === "ready", x = d || m, b = x ? h6 : { duration: Q.arrive, ease: f6 };
  return /* @__PURE__ */ M(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: G("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ h(
          K.img,
          {
            ref: f,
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
              x ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        p === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(J, { name: "image" }) }) : null
      ]
    }
  );
}
const df = 3e4;
function y6(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return I(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + df - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < df : !1;
}
const lg = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function cg({ says: e, seen: t }) {
  return /* @__PURE__ */ M("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(J, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
function xA({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Rp(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Lp(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = y6(c, e.buildingSince), f = Tm(), p = zf(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ M(
    "div",
    {
      onContextMenu: (g) => f.open(g, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        f.menu,
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ h(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${u ? "bg-raised/60" : "bg-ground"}`,
            children: u ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ h(
                g6,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(og, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          jl,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(x6, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(J, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ h("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ M("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${lg(!!e.mark && !l)}`, children: [
          u ? /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(cg, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : Cl(e.revision)) })
        ] })
      ]
    }
  );
}
function x6({ name: e, onDone: t }) {
  const [n, i] = F(e), r = O(!1), s = (o) => {
    r.current || (r.current = !0, t(o && o.trim() && o.trim() !== e ? o.trim() : null));
  };
  return /* @__PURE__ */ h(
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
function bA({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Tm(), r = zf(), s = Lp(e.builtAt), o = e.pictures.slice(0, 4);
  return /* @__PURE__ */ M("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ M("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ h(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      /* @__PURE__ */ h(
        "div",
        {
          className: G(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(J, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...o, ...o.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ h("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ h(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ h(og, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        jl,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(J, { name: "folder" }) }),
          /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ M("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ M("div", { className: G("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", lg(!!e.mark)), children: [
        /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(cg, { ...e.mark }) : /* @__PURE__ */ h("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function wA({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ M("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Yl(Kl.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Te, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Te, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function vA({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ M("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Yl(Kl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const b6 = 300, ug = "nurb.odd-drawer", ff = 40, dg = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function w6() {
  try {
    return localStorage.getItem(ug) !== dg();
  } catch {
    return !1;
  }
}
function kA({ query: e, onAsk: t }) {
  const [n, i] = F(null), [r] = F(w6), s = n !== null;
  I(() => {
    const l = setTimeout(() => i(e.trim()), b6);
    return () => clearTimeout(l);
  }, [e]), I(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(ug, dg());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > ff ? `${o.slice(0, ff).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(v6, {}) : null,
    /* @__PURE__ */ M("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(Te, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ M("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const en = "#2B3748", fg = "#CBD3DE", Or = "#8E6D3C", hf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Fr({ shaft: e, head: [t, n], slot: i, color: r = fg }) {
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: en, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: en }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: en, strokeWidth: "0.9" }) : null
  ] });
}
function v6() {
  return /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ M("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Or }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Fr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Fr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: en, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: fg, stroke: en }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Or, stroke: en }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: en }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Or, stroke: en }),
    /* @__PURE__ */ h("path", { d: hf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: hf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Or, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Fr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Fr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
    /* @__PURE__ */ M("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6", fill: "#D5AC6C" }),
      /* @__PURE__ */ h("polygon", { points: "184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7", fill: "#B28B4E" })
    ] }),
    /* @__PURE__ */ M("g", { stroke: "#A32409", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9", fill: "#FF7050" }),
      /* @__PURE__ */ h("polygon", { points: "43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9", fill: "#F0421F" }),
      /* @__PURE__ */ h("polygon", { points: "73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5", fill: "#C42D12" })
    ] })
  ] });
}
function MA({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ M(
    "div",
    {
      className: G("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...s ? { "data-tauri-drag-region": !0 } : {},
      children: [
        s ? /* @__PURE__ */ h("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ h("div", { className: "relative ml-[var(--side-bar,0px)] flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function k6({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ h(
    "div",
    {
      onContextMenu: n,
      className: G("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function SA({ children: e, className: t }) {
  return /* @__PURE__ */ h(k6, { className: G("items-center justify-center", t), children: e });
}
const pf = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, hg = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function pg(e, t) {
  return hg.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const AA = (e, t) => hg.has(e.kind) && pg(e, t), M6 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function TA({ items: e, saved: t, onManage: n, plain: i, using: r, places: s }) {
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((o) => {
      const a = !!t?.length && !pg(o, t);
      return /* @__PURE__ */ M("li", { "aria-current": r?.includes(o.name) ? "step" : void 0, className: i ? M6(!!r?.includes(o.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: o.kind === "oring" ? { border: `2px solid ${pf.oring}` } : { backgroundColor: pf[o.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ M("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ h("span", { className: "text-[13px] leading-[18px]", children: o.name }),
          o.note ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: o.note }) : null,
          s?.[o.name] ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: s[o.name] }) : null,
          a ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ M("span", { className: i ? `text-label shrink-0 text-ink ${r?.includes(o.name) ? "font-semibold" : ""}` : "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          o.count
        ] })
      ] }, o.name);
    }) }),
    n ? /* @__PURE__ */ h(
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
function CA(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function PA({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ M(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ M(q, { children: [
          /* @__PURE__ */ h("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function NA() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function S6({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function EA({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(S6, { className: n, children: /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function DA({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const A6 = jt(null);
function LA({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = ke(A6);
  return /* @__PURE__ */ M("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      Jm,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ M("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(Vo, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const T6 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function RA({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ M("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ M("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ M("div", { className: "min-h-0 overflow-y-auto", style: T6, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function VA({ children: e, plain: t }) {
  return /* @__PURE__ */ M("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const mf = ce.out;
function OA({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(C6, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function C6({ expected: e, label: t, onStop: n }) {
  const i = be(), [r] = F(() => performance.now()), [s, o] = F(0), [a, l] = F(!1);
  return I(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ M(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: mf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: mf },
      className: "panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ h(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: pi(s) }),
        n ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            title: "Stop, and put the old value back",
            onClick: n,
            className: "text-label pointer-events-auto -mr-1.5 rounded-[4px] px-1.5 py-0.5 font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-accent",
            children: "Stop"
          }
        ) : null,
        e ? /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ h(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${a ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: i ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const P6 = ce.out, N6 = ce.inOut, Jt = 31, Jr = 226, Ca = Jr - Jt, E6 = 700, D6 = 7;
function L6(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Ca / e * i >= D6) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: Jt - 1 + (r + 1) * n * Ca / e, long: (r + 1) % 5 === 0 }));
}
function R6({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = be() === !0, o = pt(), a = ho(Jt), l = ho(0), c = O(r);
  c.current = r;
  const [u, d] = F(t), f = Jt + Ca * Math.min(1, Math.max(0, e / t)), p = O({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = O(Jt), g = O(void 0);
  I(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : ii(a, m.current, k ? { duration: Q.arrive, ease: N6 } : { duration: Q.settle, ease: P6 });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), E6);
  }, [f, t, i, s]), I(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), I(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = Jt, s) return c.current?.();
    let v;
    const k = ii(a, Jt, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        v = ii(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), v?.stop();
    };
  }, [i, s]);
  const x = Hr(a, (v) => Math.min(v + 4, Jr)), b = Hr(a, (v) => Math.max(0, v - 24)), w = Hr(a, (v) => v > Jt + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ M("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(K.line, { x1: x, x2: Jr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${Jr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(K.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ M(K.g, { style: { opacity: w }, children: [
      /* @__PURE__ */ h(K.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: L6(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ M(K.g, { style: { x: a }, children: [
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ M(K.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const V6 = 12, O6 = 700;
function FA({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(F6, { ...t }, "waiting") : null });
}
function F6({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Ml(), [a] = F(() => performance.now()), [l, c] = F(0);
  I(() => {
    const w = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(w);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = F(null), [p, m] = F(!1);
  I(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const w = setTimeout(() => m(!0), O6);
    return () => clearTimeout(w);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, x = O(!1), b = () => {
    if (!s) return o();
    x.current = !0, f(null);
  };
  return I(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ M("div", { "aria-hidden": s ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Yl(Kl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ M("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ M("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(R6, { ...g, label: e, over: !s || p && !u, onGone: b }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ M(K.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: pi(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= V6 ? r : null })
    ] })
  ] });
}
const mg = ce.out, I6 = 3e3;
function IA({ on: e }) {
  const t = be();
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: mg },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function zA({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = be(), a = O(e), [l, c] = F(!1), [u, d] = F(!1), f = u || r;
  I(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const x = setTimeout(() => c(!1), I6);
    return () => clearTimeout(x);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Q.settle, ease: mg }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(Ye, { mode: "popLayout", initial: !1, children: p ? /* @__PURE__ */ h(
    K.div,
    {
      ...m,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: p === "working" ? /* @__PURE__ */ M(q, { children: [
        /* @__PURE__ */ h(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ M("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ M(q, { children: [
          /* @__PURE__ */ h("span", { className: "truncate text-muted", children: t.where }),
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              onClick: t.onOpen,
              className: "shrink-0 rounded-[3px] font-medium whitespace-nowrap text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              children: t.open
            }
          )
        ] }) : n ? /* @__PURE__ */ h("span", { className: "truncate text-muted max-sm:hidden", children: n }) : null,
        s ? /* @__PURE__ */ M(
          "button",
          {
            type: "button",
            disabled: f,
            onClick: () => {
              d(!0), s();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              f ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ h("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ M(q, { children: [
        /* @__PURE__ */ h("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ h("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    p
  ) : null }) });
}
const z6 = ce.out;
function BA({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = be() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ M(
    K.div,
    {
      ...o,
      transition: { duration: s ? 0 : Q.settle, ease: z6 },
      className: G("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ M("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ M("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ h(Te, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Te, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const B6 = ce.out, $6 = { duration: Q.settle, ease: B6 }, j6 = { duration: 0 };
function W6({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = O("idle"), s = O(0), o = O(null), a = O(!0), l = O(e);
  l.current = e;
  const c = ve(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = ve(() => {
    if (r.current === "pending") return;
    c();
    const d = ++s.current;
    r.current = "pending", i("pending");
    const f = (p) => {
      !a.current || d !== s.current || (r.current = p, i(p), o.current = setTimeout(() => {
        !a.current || d !== s.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => f("success"),
      () => f("error")
    );
  }, [c, t]);
  return I(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
function _6({ still: e }) {
  return /* @__PURE__ */ M(
    K.svg,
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
        /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ h("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function gf({ d: e, extra: t }) {
  return /* @__PURE__ */ M(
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
        /* @__PURE__ */ h("path", { d: e }),
        t ? /* @__PURE__ */ h("path", { d: t }) : null
      ]
    }
  );
}
function $A({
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
  const c = be(), { status: u, run: d, pending: f } = W6({ action: r, resetAfter: s }), p = c ? j6 : $6, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(_6, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(gf, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(gf, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((x) => x.key === u) ?? m[0];
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h(
      Te,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (si("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((x) => /* @__PURE__ */ M(
          K.span,
          {
            initial: !1,
            animate: x.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const yf = ce.out;
function U6(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = O(e), s = O(null);
  return I(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), I(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function jA({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = U6(e, i), l = be(), c = t ? t(e) : String(e), [u, d] = F(c);
  I(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: yf }, p = { duration: l ? 0 : Q.tick * 2, ease: yf };
  return /* @__PURE__ */ M(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: G(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: f,
            className: G(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(Ye, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
          K.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: s === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: s === "down" ? "0.7em" : "-0.7em", transition: p },
            transition: p,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(Ye, { initial: !1, children: o && s ? /* @__PURE__ */ h(
          K.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: f },
            transition: f,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: s === "up" ? /* @__PURE__ */ h("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ h("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${s}`
        ) : null }) }),
        /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${u}` : u })
      ]
    }
  );
}
const H6 = ce.out, xf = [100, 93, 97, 88, 95, 91];
function G6(e, t) {
  return t > 1 && e === t - 1 ? 62 : xf[(e * 7 + 3) % xf.length];
}
function q6({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), s = O(0);
  return I(() => {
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
function WA({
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
  const { showSkeleton: c } = q6({ loading: e, delay: s, minVisible: o }), u = be(), d = O(null), f = O(null), [p, m] = F(!1), g = r ?? n * i, x = { duration: u ? 0 : Q.settle, ease: H6 };
  return I(() => {
    const b = d.current;
    if (!b || typeof ResizeObserver > "u") return;
    const w = () => m(b.scrollHeight - b.clientHeight > 1);
    w();
    const v = new ResizeObserver(w);
    return v.observe(b), f.current && v.observe(f.current), () => v.disconnect();
  }, []), /* @__PURE__ */ M(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: g },
      className: G("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ h(
          K.div,
          {
            ref: f,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: x,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ h(Ye, { initial: !1, children: c ? /* @__PURE__ */ h(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, w) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${G6(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const bf = ce.out, wf = 0.35, K6 = 2200;
function _A({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = be(), l = pt(), [c, u] = F(0), d = e === null;
  I(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function T() {
      const E = wf * (1 - Math.exp(-(performance.now() - v) / K6));
      u((C) => Math.max(C, E)), wf - E > 2e-3 && (k = requestAnimationFrame(T));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), x = !d && m >= 1, b = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : Q.settle, ease: bf };
  return /* @__PURE__ */ M("div", { className: G("w-full", o), children: [
    /* @__PURE__ */ M("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ h("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ M("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ h(
          K.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: w,
            children: r
          }
        ),
        /* @__PURE__ */ M(
          K.span,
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
    /* @__PURE__ */ h(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...b,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ h("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, k) => /* @__PURE__ */ h(
          K.span,
          {
            "data-lit": k < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: bf }
          },
          k
        )) }) : /* @__PURE__ */ h(
          K.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: w
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: x ? s : d ? r : "" })
  ] });
}
const Es = ce.out, vf = { duration: 0 }, kf = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Y6({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = F(t), o = e ?? r, a = O(n);
  a.current = n;
  const l = O(i);
  l.current = i;
  const c = ve((m) => {
    s(m), a.current?.(m);
  }, []), u = ve(() => c("folded"), [c]), d = ve(() => c("open"), [c]), f = ve(() => c(o === "open" ? "folded" : "open"), [c, o]), p = ve(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: o,
    open: o === "open",
    folded: o === "folded",
    dismissed: o === "dismissed",
    fold: u,
    expand: d,
    toggle: f,
    dismiss: p
  };
}
function UA({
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
  const f = be() === !0, p = pt(), m = `${p}-body`, g = `${p}-title`, { state: x, open: b, dismissed: w, toggle: v, fold: k, dismiss: T } = Y6({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: f ? 0 : Q.settle, ease: Es };
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h(
      K.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ M(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: G("rounded-[12px] border", kf[r].surface, d),
            children: [
              /* @__PURE__ */ M("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", kf[r].mark), children: /* @__PURE__ */ h(J, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ M(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (N) => {
                      N.key !== "Escape" || !b || (N.stopPropagation(), k());
                    },
                    "aria-expanded": b,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ h(
                        K.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: f ? vf : { duration: Q.tick, ease: Es },
                          children: /* @__PURE__ */ h(J, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(Vo, { icon: "xmark", label: u, onClick: T }) : null
              ] }),
              E ? /* @__PURE__ */ h(
                K.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: f ? vf : { height: C, opacity: { duration: Q.tick, ease: Es, delay: b ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ M("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ h("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ h("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: x === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const X6 = ce.out, gg = { duration: 0 }, Q6 = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function HA({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = O(0), r = O(null), s = ve(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = ve(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = ve((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = ve(() => {
    s(), n(null);
  }, [s]), c = ve(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = ve(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return I(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function GA({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = be() === !0, s = Z6(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = O(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return I(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ M("div", { role: "region", "aria-label": n, className: G("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ M(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? gg : { duration: Q.settle, ease: X6 },
        style: { transformOrigin: "50% 0%" },
        className: G(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(J6, { tone: u, reduced: r }),
          /* @__PURE__ */ M("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ h("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ h(
              "span",
              {
                className: G(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ h(Vo, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function Z6(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), I(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function J6({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(J, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : /* @__PURE__ */ h(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? gg : Q6,
      children: /* @__PURE__ */ h(J, { name: "loader" })
    }
  );
}
const eS = ce.out, Mf = { duration: 0 }, tS = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function qA({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = tS,
  className: r
}) {
  const s = be() === !0, [o, a] = F(0);
  I(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const u = setTimeout(() => a(e), 700);
    return () => clearTimeout(u);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ M(
    "div",
    {
      className: G(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ h(Ye, { initial: !1, children: e > 0 ? /* @__PURE__ */ M(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Mf } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Mf : { duration: Q.settle, ease: eS },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(J, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const yg = ce.out, Kn = { duration: 0 };
function nS({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function iS({ reduced: e }) {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h(
    K.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: yg }
    }
  ) });
}
function rS() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function oS({ reduced: e }) {
  return /* @__PURE__ */ M(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Kn : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const sS = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function KA({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = nS({ steps: e, current: t, failed: n }), l = be() === !0, [c, u] = F("");
  I(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: yg };
  return /* @__PURE__ */ M("div", { className: G("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ M(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(Ye, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kn },
              transition: d,
              children: /* @__PURE__ */ h(iS, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kn },
              transition: d,
              children: /* @__PURE__ */ h(rS, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kn },
              transition: d,
              children: /* @__PURE__ */ h(oS, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Kn },
              transition: Kn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", sS[f.status]), children: f.label }),
          f.meta ? /* @__PURE__ */ h(
            "span",
            {
              "aria-hidden": f.status !== "done",
              className: G(
                "text-caption shrink-0 text-faint transition-opacity",
                f.status === "done" ? "opacity-100" : "opacity-0"
              ),
              children: f.meta
            }
          ) : null
        ]
      },
      f.id
    )) }),
    /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: c }),
    /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": o || n ? "polite" : "off", children: o ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const aS = ce.out, xg = /-?\d*\.?\d+/g, lS = "12", cS = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function uS(e) {
  const t = e.match(xg);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function dS(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(xg, lS);
    return { key: s, d: l, visible: !uS(l) };
  });
}
function YA({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = cS[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = vt(() => dS(o, a), [o, a]), u = be() ? { duration: 0 } : { duration: Q.settle, ease: aS };
  return /* @__PURE__ */ h(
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
      children: l.map((d) => /* @__PURE__ */ h(
        K.path,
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
const bg = ce.out;
function fS({ value: e }) {
  const t = be() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(Ye, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: bg },
      children: e
    },
    e
  ) }) });
}
function XA({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), s = O(!1), o = e.length;
  I(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, si("scan"));
  }, [o]);
  const a = Pl(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ M("div", { className: G("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ M("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ M("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(fS, { value: u }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ M("span", { className: "sr-only", children: [
        "Question ",
        u,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ h(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(Ye, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ M(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: bg },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(Te, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const hS = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function pS(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Sf(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(hS);
  if (!n) return t;
  for (const i of pS(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function mS(e, t) {
  const n = Sf(e), i = Sf(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function gS(e, t) {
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
function yS(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Af = 12;
function QA({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = Pl(n !== null), a = yS(e), l = a?.before !== void 0 ? mS(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = gS(a.before ?? "", a.after), d = r ? u : u.slice(0, Af);
  return /* @__PURE__ */ M("div", { className: G("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((p) => p === f ? null : f),
        className: G(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ h(K.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, p) => /* @__PURE__ */ M(
        "span",
        {
          className: G(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            f.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            f.sign,
            " ",
            f.text
          ]
        },
        p
      )),
      !r && u.length > Af ? /* @__PURE__ */ h(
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
const wg = ce.out;
function ZA({ active: e, label: t = "Drop the photo here" }) {
  const n = be() === !0;
  return /* @__PURE__ */ h(Ye, { initial: !1, children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: wg },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function JA({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = F(0), o = be() === !0;
  return I(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(Ye, { initial: !1, children: /* @__PURE__ */ h(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Q.settle, ease: wg },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function e7(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  J5 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  sA as AddPrinterDialog,
  XA as ApprovalCard,
  $S as AssistantMarkdown,
  g6 as BlurUpImage,
  BS as BuildCard,
  Te as Button,
  LA as ChatPanel,
  UA as CollapsibleBanner,
  gA as ConfirmDialog,
  JA as CyclingPlaceholder,
  US as DesignsCard,
  ZA as DropHint,
  QA as EditChips,
  vA as EmptyProject,
  wA as EmptyShelf,
  rA as ExportMenu,
  Xm as Floating,
  PA as FloatingHeader,
  A6 as FoldChatContext,
  TA as HardwareList,
  S6 as HeaderCell,
  NA as HeaderDivider,
  DA as HeaderIcons,
  EA as HeaderStack,
  c6 as HoldToConfirm,
  J as Icon,
  Vo as IconButton,
  YA as IconMorph,
  og as IsoBox,
  GA as LiveActivity,
  $A as LoadingButton,
  yA as Lockup,
  WS as MeasurementCard,
  jl as Menu,
  tk as MessageLink,
  ek as MessageLinks,
  qA as NewItemsPill,
  kA as NothingMatches,
  qS as PRINTER,
  Jm as PanelStrip,
  xA as PartCard,
  RA as PartRail,
  iA as PartSize,
  oA as PrinterMenu,
  _A as ProgressBar,
  bA as ProjectCard,
  fa as SegmentedControl,
  GS as SizeCard,
  WA as SkeletonSwap,
  jS as SpecCard,
  MA as Stage,
  OA as StageBuilding,
  k6 as StageColumn,
  SA as StageEmpty,
  VA as StageNotice,
  FA as StageWaiting,
  zA as StageWorking,
  eA as StepStage,
  KA as TaskSteps,
  tA as Thing,
  Fp as ToolStepCard,
  k2 as ToolStepGroup,
  sk as UnitContext,
  BA as UpdateCard,
  jA as ValueFlash,
  ZS as ViewerIsland,
  IA as WorkingFrame,
  HS as askedSizes,
  lf as bedLine,
  Kl as brand,
  gS as changedLines,
  dk as changedSize,
  Dp as clock,
  mA as colorName,
  fA as countName,
  si as cue,
  dA as currentVariant,
  U4 as decimals,
  mS as diffDefaults,
  ck as dimensionSource,
  uA as dirtyValues,
  Q as duration,
  ce as ease,
  pi as elapsedLabel,
  Rp as formatBbox,
  nA as handOn,
  Zr as heardMm,
  Po as inches,
  zS as initials,
  ng as isCount,
  Et as isDark,
  hA as isLength,
  Sf as keywordDefaults,
  m3 as motionUnit,
  AA as owned,
  pA as paramWords,
  e7 as photoDescription,
  M6 as plainRow,
  YS as plug,
  aA as rangeFor,
  lA as readSize,
  ES as readSoundPrefs,
  E0 as readThemeChoice,
  Lp as relativeTime,
  Cl as rev,
  ql as saidIn,
  DS as setSoundEnabled,
  LS as setSoundVolume,
  RS as setThemeChoice,
  _S as settledDesigns,
  p2 as sizeIn,
  cA as sizeSaid,
  yS as sourceEdit,
  IS as stackLabel,
  JS as stageFor,
  VS as startTheme,
  XS as steer,
  QS as step,
  cf as tidy,
  KS as toolUnits,
  CA as totalHardware,
  eg as typedNumber,
  ig as unitOf,
  W6 as useAsyncAction,
  Pl as useAutoHeight,
  Am as useBeside,
  m6 as useBlurUpImage,
  Y6 as useCollapsibleBanner,
  Tm as useContextMenu,
  OS as useCopyToClipboard,
  l6 as useHoldToConfirm,
  zf as useIsDark,
  HA as useLiveActivity,
  Bf as useModal,
  Ro as useSizeSaid,
  q6 as useSkeletonSwap,
  nS as useTaskSteps,
  ak as useUnit,
  U6 as useValueFlash,
  rt as words
};
