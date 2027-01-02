import * as es from "react";
import { useSyncExternalStore as s1, useRef as V, useLayoutEffect as st, useState as z, useEffect as $, useCallback as Ie, createContext as on, useId as Ct, useContext as Oe, useInsertionEffect as yl, useMemo as Ft, Children as a1, isValidElement as l1, Fragment as xl, createElement as c1, forwardRef as wl, Component as u1, useImperativeHandle as Ih } from "react";
import { jsx as m, jsxs as E, Fragment as Y } from "react/jsx-runtime";
import K from "clsx";
import d1 from "react-markdown";
import { MathUtils as Fe, Vector3 as D, Float32BufferAttribute as bl, Mesh as re, Ray as f1, Matrix4 as et, Group as xe, MeshStandardMaterial as Gt, MeshBasicMaterial as Ee, GreaterDepth as Oh, DoubleSide as Tt, BufferGeometry as kt, Quaternion as wt, IncrementWrapStencilOp as ks, BackSide as h1, AlwaysStencilFunc as p1, DecrementWrapStencilOp as Ms, FrontSide as m1, Color as ge, LineBasicMaterial as Wt, BufferAttribute as qe, PlaneGeometry as Sr, BoxGeometry as ts, SphereGeometry as Xn, LineSegments as Li, EdgesGeometry as vl, Box3 as De, Frustum as g1, SRGBColorSpace as kl, Vector2 as pt, CylinderGeometry as Fh, Triangle as Vh, Euler as ba, RingGeometry as y1, WebGLRenderTarget as Ml, NearestFilter as Po, Scene as Ri, Raycaster as zh, PerspectiveCamera as Sl, MeshDepthMaterial as x1, NoBlending as w1, RGBADepthPacking as b1, LatheGeometry as v1, CanvasTexture as k1, OrthographicCamera as M1, ShaderMaterial as $h, TextureLoader as S1, CatmullRomCurve3 as Bh, TubeGeometry as jh, ExtrudeGeometry as A1, ShapeGeometry as Wh, Shape as _h, Plane as Al, DirectionalLight as T1, ShadowMaterial as C1, AmbientLight as E1, NeutralToneMapping as N1, PCFShadowMap as P1, PMREMGenerator as D1, WebGLRenderer as L1, ReplaceStencilOp as Ss, NotEqualStencilFunc as R1, Box2 as I1, Sphere as O1, InstancedMesh as F1, MeshLambertMaterial as V1 } from "three";
import { LineMaterial as vn } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as bt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as kn } from "three/addons/lines/LineSegmentsGeometry.js";
import { ConvexGeometry as z1 } from "three/addons/geometries/ConvexGeometry.js";
import { OrbitControls as $1 } from "three/addons/controls/OrbitControls.js";
import { createPortal as Tl } from "react-dom";
import { GLTFLoader as hu } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as B1 } from "three/addons/environments/RoomEnvironment.js";
const Uh = {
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
function j1(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Uh, e);
}
const Cl = 0.05, W1 = 0.05, _1 = 1e-3, U1 = 4;
function H1(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Cl);
}
function G1(e, t, n, i) {
  const r = n.attack + n.decay + Cl, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function q1(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function K1(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Cl));
}
function Y1(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(_1) / Math.log(e.feedback)));
}
let As = null;
function X1(e) {
  if (As)
    return As;
  const t = e.createGain();
  t.gain.value = U1;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), As = t, t;
}
function pu(e, t, n) {
  const i = e.currentTime, r = X1(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? q1(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? H1(e, s, l, c) : G1(e, s, l, c);
  }
  const a = (K1(t) + Y1(t.shimmer) + W1) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let _r = null, va = !0, ka = 1;
function Hh(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Z1(e) {
  typeof e == "boolean" && (va = e);
}
function Q1(e) {
  ka = Hh(e, ka);
}
function J1() {
  if (_r)
    return _r;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    _r = new e();
  } catch {
    return null;
  }
  return _r;
}
function ey(e = "chime", t) {
  if (!va || !j1(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ka * Hh(t?.volume, 1);
  if (n === 0)
    return;
  const i = J1();
  if (!i)
    return;
  const r = Uh[e];
  if (i.state === "running")
    pu(i, r, n);
  else
    try {
      i.resume().then(() => {
        va && i.state === "running" && pu(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Ci = "nurb-sound-enabled", El = "nurb-sound-volume", mu = "nurb-completion-sound", Nl = 0.6;
function $n(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Do(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Pl(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Nl;
}
function N7() {
  const e = $n(mu);
  e !== null && (e === "off" && $n(Ci) === null && Do(Ci, "off"), Do(mu, null));
  const t = $n(Ci) !== "off", n = $n(El), i = n === null ? Nl : Pl(Number(n));
  return Dl(t, i), { enabled: t, volume: i };
}
function P7(e) {
  Do(Ci, e ? null : "off"), Dl(e, ty());
}
function D7(e) {
  const t = Pl(e);
  Do(El, String(t)), Dl($n(Ci) !== "off", t);
}
function ty() {
  const e = $n(El);
  return e === null ? Nl : Pl(Number(e));
}
function Dl(e, t) {
  try {
    Z1(e), Q1(t);
  } catch {
  }
}
function Ii(e, t) {
  if (!(typeof window > "u") && $n(Ci) !== "off")
    try {
      ey(e, t);
    } catch {
    }
}
const Ma = "nurb-theme", Gh = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function ny() {
  let e = null;
  try {
    e = localStorage.getItem(Ma);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Sa() {
  const e = ny(), t = e === "dark" || e === "system" && !!Gh?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function L7(e) {
  try {
    e === "system" ? localStorage.removeItem(Ma) : localStorage.setItem(Ma, e);
  } catch {
  }
  Sa();
}
function R7() {
  Sa(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Gh?.addEventListener("change", Sa);
}
const qt = () => document.documentElement.dataset.theme === "dark", iy = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, qh = () => s1(iy, qt, () => !1), Kh = "input, textarea, [contenteditable='true']";
function Yh(e) {
  const t = getComputedStyle(e);
  return (t.webkitUserSelect || t.userSelect) === "none";
}
function Xh(e) {
  const t = e instanceof Text ? e.parentElement : e;
  return !(t instanceof Element) || Yh(t) ? !1 : [...t.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim());
}
function I7(e) {
  const t = getSelection();
  return !!t?.toString() && Xh(e) && t.getRangeAt(0).intersectsNode(e);
}
function gu() {
  document.activeElement?.matches(Kh) || getSelection()?.removeAllRanges();
}
function O7() {
  document.addEventListener("selectstart", (e) => {
    const t = e.target instanceof Element ? e.target : e.target?.parentElement;
    t?.closest(Kh) || Xh(e.target) || (e.preventDefault(), t !== document.body && t !== document.documentElement && gu());
  }), document.addEventListener("pointerdown", (e) => {
    e.button === 0 && e.target instanceof Element && Yh(e.target) && gu();
  }, !0);
}
const J = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ye = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, ry = 140;
function Zh() {
  const e = V(null);
  return st(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = oy() ? sy(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || ay(t, n);
      });
    };
  }, []), e;
}
const oy = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function sy(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function ay(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const o = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: ry, easing: "ease-out", fill: "forwards" }).finished.then(o, o);
}
function F7({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = z("idle"), s = V(null);
  $(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = Ie(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Ie(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!ly(l)) throw new Error("clipboard unavailable");
        Ii("success"), t?.(l), o("copied");
      } catch (c) {
        Ii("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function ly(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const cy = {
  section: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ m("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ m("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ m("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ m("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ m("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ m("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ m("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ m("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ m("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  play: /* @__PURE__ */ m("polygon", { points: "3.5 2 10 6 3.5 10" }),
  "chevron-right": /* @__PURE__ */ m("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ m("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ m("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ m("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ m("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ m("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ m("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ m("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ m("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ m("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ m("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ m("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ m("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ m("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ m("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ m("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ m("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ m("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ m("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ m("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ m("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ m("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ m("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ m("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ m("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ m("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ m("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ m("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ m("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ m("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ m("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ m("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ m("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ m(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ m("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ m("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ m("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ m("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ m("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ m("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ m("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ m("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ m("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ m("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ m("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ m("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ m("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ m("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ m("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ m("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ m("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ m("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ m("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ m("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ m("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ m("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ m("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ m("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ m("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ m("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ m("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ m("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ m("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ m("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ m("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ m("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ m("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ m("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function ie({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ m(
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
      children: cy[e]
    }
  );
}
const Ll = on({});
function Ar(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const uy = typeof window < "u", dr = uy ? st : $, Tr = /* @__PURE__ */ on(null);
function Rl(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Hn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Vt = (e, t, n) => n > t ? t : n < e ? e : n;
function Aa(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Zn = () => {
}, Mt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Zn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Aa(t, n));
}, Mt = (e, t, n) => {
  if (!e)
    throw new Error(Aa(t, n));
});
const en = {}, Il = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Ol = (e) => typeof e == "object" && e !== null, Fl = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Qh(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const It = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Cr = (...e) => e.reduce((t, n) => (i) => n(t(i))), Oi = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Lo {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Rl(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Hn(this.subscriptions, t);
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
const mt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, xt = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Jh = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, yu = /* @__PURE__ */ new Set();
function ns(e, t, n) {
  e || yu.has(t) || (console.warn(Aa(t, n)), yu.add(t));
}
const dy = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, ep = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, fy = 1e-7, hy = 12;
function py(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = ep(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > fy && ++a < hy);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Er(e, t, n, i) {
  if (e === t && n === i)
    return It;
  const r = (s) => py(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : ep(r(s), t, i);
}
const tp = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Vl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), np = /* @__PURE__ */ Er(0.33, 1.53, 0.69, 0.99), zl = /* @__PURE__ */ Vl(np), ip = /* @__PURE__ */ tp(zl), rp = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * zl(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), $l = (e) => 1 - Math.sin(Math.acos(e)), op = /* @__PURE__ */ Vl($l), sp = /* @__PURE__ */ tp($l), my = /* @__PURE__ */ Er(0.42, 0, 1, 1), gy = /* @__PURE__ */ Er(0, 0, 0.58, 1), ap = /* @__PURE__ */ Er(0.42, 0, 0.58, 1), lp = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function cp(e, t) {
  return /* @__PURE__ */ lp(e) ? e[dy(0, e.length, t)] : e;
}
const up = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", xu = {
  linear: It,
  easeIn: my,
  easeInOut: ap,
  easeOut: gy,
  circIn: $l,
  circInOut: sp,
  circOut: op,
  backIn: zl,
  backInOut: ip,
  backOut: np,
  anticipate: rp
}, yy = (e) => typeof e == "string", wu = (e) => {
  if (/* @__PURE__ */ up(e)) {
    Mt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Er(t, n, i, r);
  } else if (yy(e))
    return Mt(xu[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), xu[e];
  return e;
}, Ur = [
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
function xy(e) {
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
      const h = d && i ? t : n;
      return u && s.add(c), h.add(c), c;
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
const wy = 40;
function dp(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Ur.reduce((b, k) => (b[k] = xy(s), b), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: h, postRender: p } = o, g = () => {
    const b = en.useManualTiming, k = b ? r.timestamp : performance.now();
    n = !1, b || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, wy), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), h.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Ur.reduce((b, k) => {
    const M = o[k];
    return b[k] = (T, C = !1, N = !1) => (n || y(), M.schedule(T, C, N)), b;
  }, {}), cancel: (b) => {
    for (let k = 0; k < Ur.length; k++)
      o[Ur[k]].cancel(b);
  }, state: r, steps: o };
}
const { schedule: le, cancel: tn, state: _e, steps: Ts } = /* @__PURE__ */ dp(typeof requestAnimationFrame < "u" ? requestAnimationFrame : It, !0);
let fo;
function by() {
  fo = void 0;
}
const tt = {
  now: () => (fo === void 0 && tt.set(_e.isProcessing || en.useManualTiming ? _e.timestamp : performance.now()), fo),
  set: (e) => {
    fo = e, queueMicrotask(by);
  }
}, Ei = (e) => Math.round(e * 1e5) / 1e5, fp = (e) => (t) => typeof t == "string" && t.startsWith(e), hp = /* @__PURE__ */ fp("--"), vy = /* @__PURE__ */ fp("var(--"), Bl = (e) => vy(e) ? ky.test(e.split("/*")[0].trim()) : !1, ky = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function bu(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const $i = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, fr = {
  ...$i,
  transform: (e) => Vt(0, 1, e)
}, Hr = {
  ...$i,
  default: 1
}, jl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function My(e) {
  return e == null;
}
const Sy = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Wl = (e, t) => (n) => !!(typeof n == "string" && Sy.test(n) && n.startsWith(e) || t && !My(n) && Object.prototype.hasOwnProperty.call(n, t)), pp = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(jl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Ay = (e) => Vt(0, 255, e), Cs = {
  ...$i,
  transform: (e) => Math.round(Ay(e))
}, Bn = {
  test: /* @__PURE__ */ Wl("rgb", "red"),
  parse: /* @__PURE__ */ pp("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Cs.transform(e) + ", " + Cs.transform(t) + ", " + Cs.transform(n) + ", " + Ei(fr.transform(i)) + ")"
};
function Ty(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Ta = {
  test: /* @__PURE__ */ Wl("#"),
  parse: Ty,
  transform: Bn.transform
}, Nr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Zt = /* @__PURE__ */ Nr("deg"), Ut = /* @__PURE__ */ Nr("%"), _ = /* @__PURE__ */ Nr("px"), Cy = /* @__PURE__ */ Nr("vh"), Ey = /* @__PURE__ */ Nr("vw"), vu = {
  ...Ut,
  parse: (e) => Ut.parse(e) / 100,
  transform: (e) => Ut.transform(e * 100)
}, ki = {
  test: /* @__PURE__ */ Wl("hsl", "hue"),
  parse: /* @__PURE__ */ pp("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ut.transform(Ei(t)) + ", " + Ut.transform(Ei(n)) + ", " + Ei(fr.transform(i)) + ")"
}, Ue = {
  test: (e) => Bn.test(e) || Ta.test(e) || ki.test(e),
  parse: (e) => Bn.test(e) ? Bn.parse(e) : ki.test(e) ? ki.parse(e) : Ta.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Bn.transform(e) : ki.transform(e),
  getAnimatableNone: (e) => {
    const t = Ue.parse(e);
    return t.alpha = 0, Ue.transform(t);
  }
}, Ny = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, mp = /* @__PURE__ */ new RegExp(jl.source), gp = /* @__PURE__ */ new RegExp(Ny.source, "i");
function Py(e) {
  return isNaN(e) && typeof e == "string" && (mp.test(e) || gp.test(e));
}
const yp = "number", xp = "color", Dy = "var", Ly = "var(", ku = "${}", Ry = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Iy(e) {
  const t = e.toString();
  return mp.test(t) || gp.test(t);
}
function hr(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Ry, (l) => (Ue.test(l) ? (i.color.push(s), r.push(xp), n.push(Ue.parse(l))) : l.startsWith(Ly) ? (i.var.push(s), r.push(Dy), n.push(l)) : (i.number.push(s), r.push(yp), n.push(parseFloat(l))), ++s, ku)).split(ku);
  return { values: n, split: a, indexes: i, types: r };
}
function Oy(e) {
  return hr(e).values;
}
function wp({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === yp ? r += Ei(i[s]) : o === xp ? r += Ue.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Fy(e) {
  return wp(hr(e));
}
const Vy = (e) => typeof e == "number" ? 0 : Ue.test(e) ? Ue.getAnimatableNone(e) : e, zy = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Vy(e);
function $y(e) {
  const t = hr(e);
  return wp(t)(t.values.map((i, r) => zy(i, t.split[r])));
}
const vt = {
  test: Py,
  parse: Oy,
  createTransformer: Fy,
  getAnimatableNone: $y
};
function Es(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function By({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Es(l, a, e + 1 / 3), s = Es(l, a, e), o = Es(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function Ro(e, t) {
  return (n) => n > 0 ? t : e;
}
const he = (e, t, n) => e + (t - e) * n, Ns = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, jy = [Ta, Bn, ki], Wy = (e) => jy.find((t) => t.test(e));
function Mu(e) {
  const t = Wy(e);
  if (!t)
    return Zn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === ki && (n = By(n)), n;
}
const Su = (e, t) => {
  const n = Mu(e), i = Mu(t);
  if (!n || !i)
    return Ro(e, t);
  const r = { ...n };
  return (s) => (r.red = Ns(n.red, i.red, s), r.green = Ns(n.green, i.green, s), r.blue = Ns(n.blue, i.blue, s), r.alpha = he(n.alpha, i.alpha, s), Bn.transform(r));
}, Ca = /* @__PURE__ */ new Set(["none", "hidden"]);
function _y(e, t) {
  return Ca.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Uy(e, t) {
  return (n) => he(e, t, n);
}
function _l(e) {
  return typeof e == "number" ? Uy : typeof e == "string" ? Bl(e) ? Ro : Ue.test(e) ? Su : qy : Array.isArray(e) ? bp : typeof e == "object" ? Ue.test(e) ? Su : Hy : Ro;
}
function bp(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => _l(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function Hy(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = _l(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function Gy(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const qy = (e, t) => {
  const n = vt.createTransformer(t), i = hr(e), r = hr(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Ca.has(e) && !r.values.length || Ca.has(t) && !i.values.length ? _y(e, t) : Cr(bp(Gy(i, r), r.values), n) : (Zn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Ro(e, t));
}, Au = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Ky(e, t) {
  const n = Au.exec(e);
  if (!n)
    return;
  const i = Au.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Ei(he(s, o, a)) + r;
}
function Ul(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return he(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Ky(e, t);
    if (r)
      return r;
  }
  return _l(e)(e, t);
}
const Yy = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => le.update(t, n),
    stop: () => tn(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => _e.isProcessing ? _e.timestamp : tt.now()
  };
}, vp = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Hl = 2e4;
function Gl(e, t = 50, n = Hl, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function kp(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Gl(i), Hl);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ xt(r)
  };
}
const Te = {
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
function Ea(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Xy = 12;
function Zy(e, t, n) {
  let i = n;
  for (let r = 1; r < Xy; r++)
    i = i - e(i) / t(i);
  return i;
}
const Ps = 1e-3;
function Qy({ duration: e = Te.duration, bounce: t = Te.bounce, velocity: n = Te.velocity, mass: i = Te.mass }) {
  let r, s;
  Zn(e <= /* @__PURE__ */ mt(Te.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Vt(Te.minDamping, Te.maxDamping, o), e = Vt(Te.minDuration, Te.maxDuration, /* @__PURE__ */ xt(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, h = Ea(c, o), p = Math.exp(-d);
    return Ps - f / h * p;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, h = o * o * c * c * e, p = Math.exp(-d), g = Ea(c * c, o);
    return (-r(c) + Ps > 0 ? -1 : 1) * ((f - h) * p) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -Ps + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = Zy(r, s, a);
  if (e = /* @__PURE__ */ mt(e), isNaN(l))
    return {
      stiffness: Te.stiffness,
      damping: Te.damping,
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
const Mp = ["duration", "bounce"], Sp = ["stiffness", "damping", "mass"];
function Io(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Jy(e) {
  let t = {
    velocity: Te.velocity,
    stiffness: Te.stiffness,
    damping: Te.damping,
    mass: Te.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Io(e, Sp) && Io(e, Mp))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Vt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: Te.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Qy({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: Te.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function pr(e = Te.visualDuration, t = Te.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = Jy({
    ...n,
    velocity: -/* @__PURE__ */ xt(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), h = /* @__PURE__ */ xt(Math.sqrt(o / l)), p = f * h, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? Te.restSpeed.granular : Te.restSpeed.default), g.restDelta = n.restDelta || (C ? Te.restDelta.granular : Te.restDelta.default);
  };
  y();
  let x, w, b;
  if (f < 1) {
    const C = Ea(h, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    b = () => {
      N.A = (g.velocity + p * g.delta) / C, N.sinC = p * N.A + g.delta * C, N.cosC = p * g.delta - N.A * C;
    };
    const S = (A) => {
      A !== N.t && (N.t = A, N.env = Math.exp(-p * A), N.sin = Math.sin(C * A), N.cos = Math.cos(C * A));
    };
    x = (A) => (S(A), g.target - N.env * (N.A * N.sin + g.delta * N.cos)), w = (A) => (S(A), N.env * (N.sinC * N.sin + N.cosC * N.cos));
  } else if (f === 1) {
    x = (N) => g.target - Math.exp(-h * N) * (g.delta + (g.velocity + h * g.delta) * N);
    const C = { C: 0 };
    b = () => {
      C.C = g.velocity + h * g.delta;
    }, w = (N) => Math.exp(-h * N) * (h * C.C * N - g.velocity);
  } else {
    const C = h * Math.sqrt(f * f - 1);
    x = (S) => {
      const A = Math.exp(-p * S), R = Math.min(C * S, 300);
      return g.target - A * ((g.velocity + p * g.delta) * Math.sinh(R) + C * g.delta * Math.cosh(R)) / C;
    };
    const N = { P: 0, sinh: 0, cosh: 0 };
    b = () => {
      N.P = (g.velocity + p * g.delta) / C, N.sinh = p * N.P - g.delta * C, N.cosh = p * g.delta - N.P * C;
    }, w = (S) => {
      const A = Math.exp(-p * S), R = Math.min(C * S, 300);
      return A * (N.sinh * Math.sinh(R) + N.cosh * Math.cosh(R));
    };
  }
  b();
  const k = !Io(n, Sp) && Io(n, Mp), M = d && c || null, T = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ xt(N), n.restSpeed && n.restDelta || y(), T.calculatedDuration = M, s.done = !1, b();
    },
    velocity: (C) => /* @__PURE__ */ mt(w(C)),
    next: (C) => {
      const N = x(C);
      if (d)
        s.done = C >= c;
      else {
        const S = /* @__PURE__ */ mt(w(C));
        s.done = Math.abs(S) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return s.value = s.done ? g.target : N, s;
    },
    toString: () => {
      const C = Math.min(Gl(T), Hl), N = vp((S) => T.next(C * S).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return T;
}
pr.applyToOptions = (e) => {
  const t = kp(e, 100, pr);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ mt(t.duration), e.type = "keyframes", e;
};
function Na({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, h = (C) => C < a || C > l, p = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = d + g, x = o === void 0 ? y : o(y);
  x !== y && (g = x - d);
  const w = (C) => -g * Math.exp(-C / i), b = (C) => {
    const N = w(C);
    f.done = Math.abs(N) <= c, f.value = f.done ? x : x + N;
  };
  let k, M;
  const T = (C) => {
    h(f.value) && (k = C, M = pr({
      keyframes: [f.value, p(f.value)],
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
  return T(0), {
    calculatedDuration: null,
    next: (C) => {
      let N = !1;
      return !M && k === void 0 && (N = !0, b(C), T(C)), k !== void 0 && C >= k ? M.next(C - k) : (!N && b(C), f);
    }
  };
}
function ex(e, t, n) {
  const i = [], r = n || en.mix || Ul, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || It : t;
      a = Cr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Ap(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (Mt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = ex(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ Oi(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Vt(e[0], e[s - 1], u)) : c;
}
function Tp(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Oi(0, t, i);
    e.push(he(n, 1, r));
  }
}
function Cp(e) {
  const t = [0];
  return Tp(t, e.length - 1), t;
}
function tx(e, t) {
  return e.map((n) => n * t);
}
function nx(e, t) {
  return e.map(() => t || ap).splice(0, e.length - 1);
}
function Mi({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ lp(i) ? i.map(wu) : wu(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (en.mix || Ul)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? Vt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = tx(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Cp(t),
    e
  ), a = Ap(o, t, {
    ease: Array.isArray(r) ? r : nx(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const ix = 5;
function rx(e, t, n) {
  const i = Math.max(t - ix, 0);
  return /* @__PURE__ */ Jh(n - e(i), t - i);
}
function ox(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : rx((i) => e.next(i).value, t, e.next(t).value);
}
const sx = (e) => e !== null;
function is(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(sx), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const ax = {
  decay: Na,
  inertia: Na,
  tween: Mi,
  keyframes: Mi,
  spring: pr
};
function Ep(e) {
  typeof e.type == "string" && (e.type = ax[e.type]);
}
function Np(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: tt.now(),
    frameTimestamp: _e.timestamp,
    frameIsProcessing: _e.isProcessing
  };
}
function Pp(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Np("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function lx(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Np("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ql {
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
const cx = (e) => e / 100;
class Oo extends ql {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== tt.now() && this.tick(tt.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Pp(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Ep(t);
    const { type: n = Mi, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Mi;
    process.env.NODE_ENV !== "production" && l !== Mi && Mt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Mi && typeof a[0] != "number" && (this.mixKeyframes = Cr(cx, Ul(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Gl(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: h, type: p, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const x = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? x < 0 : x > r;
    this.currentTime = Math.max(x, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let b = this.currentTime, k = i;
    if (d) {
      const N = Math.min(this.currentTime, r) / a;
      let S = Math.floor(N), A = N % 1;
      !A && N >= 1 && (A = 1), A === 1 && S--, S = Math.min(S, d + 1), S % 2 && (f === "reverse" ? (A = 1 - A, h && (A -= h / a)) : f === "mirror" && (k = o)), b = Vt(0, 1, A) * a;
    }
    let M;
    w ? (this.delayState.value = u[0], M = this.delayState) : M = k.next(b), s && !w && (M.value = s(M.value));
    let { done: T } = M;
    !w && l !== null && (T = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && T);
    return C && p !== Na && (M.value = is(u, this.options, y, this.speed)), g && g(M.value), C && this.finish(), M;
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
    return /* @__PURE__ */ xt(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ xt(t);
  }
  get time() {
    return /* @__PURE__ */ xt(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ mt(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return ox(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(tt.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ xt(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Yy, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(tt.now()), this.holdTime = this.currentTime;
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
const ux = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function dx(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(jl) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = ux.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const fx = /\b([a-z-]*)\(.*?\)/gu, Pa = {
  ...vt,
  getAnimatableNone: (e) => {
    const t = e.match(fx);
    return t ? t.map(dx).join(" ") : e;
  }
}, Da = {
  ...vt,
  getAnimatableNone: (e) => {
    const t = vt.parse(e);
    return vt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Tu = {
  ...$i,
  transform: Math.round
}, La = {
  rotate: Zt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Zt,
  rotateX: Zt,
  rotateY: Zt,
  rotateZ: Zt,
  scale: Hr,
  scaleX: Hr,
  scaleY: Hr,
  scaleZ: Hr,
  skew: Zt,
  skewX: Zt,
  skewY: Zt,
  distance: _,
  translateX: _,
  translateY: _,
  translateZ: _,
  x: _,
  y: _,
  z: _,
  perspective: _,
  transformPerspective: _,
  opacity: fr,
  originX: vu,
  originY: vu,
  originZ: _
}, Ht = {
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
  ...La,
  zIndex: Tu,
  // SVG
  fillOpacity: fr,
  strokeOpacity: fr,
  numOctaves: Tu
}, hx = {
  ...Ht,
  // Color props
  color: Ue,
  backgroundColor: Ue,
  outlineColor: Ue,
  fill: Ue,
  stroke: Ue,
  // Border props
  borderColor: Ue,
  borderTopColor: Ue,
  borderRightColor: Ue,
  borderBottomColor: Ue,
  borderLeftColor: Ue,
  filter: Pa,
  WebkitFilter: Pa,
  mask: Da,
  WebkitMask: Da
}, Dp = (e) => hx[e], px = /* @__PURE__ */ new Set([Pa, Da]);
function Kl(e, t) {
  let n = Dp(e);
  return px.has(n) || (n = vt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function mx(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const jn = (e) => e * 180 / Math.PI, Ra = (e) => {
  const t = jn(Math.atan2(e[1], e[0]));
  return Ia(t);
}, gx = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ra,
  rotateZ: Ra,
  skewX: (e) => jn(Math.atan(e[1])),
  skewY: (e) => jn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Ia = (e) => (e = e % 360, e < 0 && (e += 360), e), Cu = Ra, Eu = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Nu = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), yx = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Eu,
  scaleY: Nu,
  scale: (e) => (Eu(e) + Nu(e)) / 2,
  rotateX: (e) => Ia(jn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Ia(jn(Math.atan2(-e[2], e[0]))),
  rotateZ: Cu,
  rotate: Cu,
  skewX: (e) => jn(Math.atan(e[4])),
  skewY: (e) => jn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Oa(e) {
  return e.includes("scale") ? 1 : 0;
}
function Fa(e, t) {
  if (!e || e === "none")
    return Oa(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = yx, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = gx, r = a;
  }
  if (!r)
    return Oa(t);
  const s = i[t], o = r[1].split(",").map(xx);
  return typeof s == "function" ? s(o) : o[s];
}
const Lp = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Fa(n, t);
};
function xx(e) {
  return parseFloat(e.trim());
}
const Mn = [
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
], sn = /* @__PURE__ */ new Set([...Mn, "pathRotation"]), Pu = (e) => e === $i || e === _, wx = /* @__PURE__ */ new Set(["x", "y", "z"]), bx = Mn.filter((e) => !wx.has(e));
function vx(e) {
  const t = [];
  return bx.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const kx = /* @__PURE__ */ new Set(["bottom", "right"]);
function Du(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Wn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Du(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Du(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Fa(e, "x"),
  y: ({ transform: e }) => Fa(e, "y")
};
Wn.translateX = Wn.x;
Wn.translateY = Wn.y;
const _n = /* @__PURE__ */ new Set();
let Va = !1, za = !1, $a = !1;
function Rp() {
  if (za) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    _n.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), kx.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = vx(r);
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
  za = !1, Va = !1, _n.forEach((e) => e.complete($a)), _n.clear();
}
function Ip() {
  _n.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (za = !0);
  });
}
function Mx() {
  $a = !0, Ip(), Rp(), $a = !1;
}
function Sx(e, t, n) {
  if (typeof e == "string") {
    if (Il(e) || Fl(e))
      return parseFloat(e);
    if (!vt.test(e) && vt.test(n))
      return Kl(t, n);
  }
  return e ?? void 0;
}
class Yl {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (_n.add(this), Va || (Va = !0, le.read(Ip), le.resolveKeyframes(Rp))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = Sx(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    mx(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), _n.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (_n.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Xl = (e) => e.startsWith("--");
function Op(e, t, n) {
  Xl(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Ax = {};
function Fp(e, t) {
  const n = /* @__PURE__ */ Qh(e);
  return () => Ax[t] ?? n();
}
const Tx = /* @__PURE__ */ Fp(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Vp = /* @__PURE__ */ Fp(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), tr = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Lu = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ tr([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ tr([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ tr([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ tr([0.33, 1.53, 0.69, 0.99])
};
function zp(e, t) {
  if (e)
    return typeof e == "function" ? Vp() ? vp(e, t) : "ease-out" : /* @__PURE__ */ up(e) ? tr(e) : Array.isArray(e) ? e.map((n) => zp(n, t) || Lu.easeOut) : Lu[e];
}
function Cx(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = zp(a, r);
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
function Zl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Ex({ type: e, ...t }) {
  return Zl(e) && Vp() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class $p extends ql {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, Mt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Ex(t);
    this.animation = Cx(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = is(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Op(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Pp(this, t, c);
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
    return /* @__PURE__ */ xt(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ xt(t);
  }
  get time() {
    return /* @__PURE__ */ xt(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ mt(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Tx() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), It) : r(this);
  }
}
const Bp = {
  anticipate: rp,
  backInOut: ip,
  circInOut: sp
};
function Nx(e) {
  return e in Bp;
}
function Px(e) {
  typeof e.ease == "string" && Nx(e.ease) && (e.ease = Bp[e.ease]);
}
const Ds = 10;
class Dx extends $p {
  constructor(t) {
    Px(t), Ep(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Oo({
      ...o,
      autoplay: !1
    }), l = Math.max(Ds, tt.now() - this.startTime), c = Vt(0, Ds, l - Ds), u = a.sample(l).value, { name: d } = this.options;
    s && d && Op(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Ru = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(vt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Lx(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Rx(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Ru(r, t), a = Ru(s, t);
  return !o || !a ? (o !== a && Zn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Lx(e) || (n === "spring" || Zl(n)) && i;
}
function Ba(e) {
  e.duration = 0, e.type = "keyframes";
}
const ja = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Ix = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Ox(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Ix.test(e[t]))
      return !0;
  return !1;
}
const Iu = /* @__PURE__ */ new Set([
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
]), Fx = /* @__PURE__ */ Qh(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Vx(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(ja.has(n) || Iu.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return Fx() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (ja.has(n) || Iu.has(n) && Ox(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const zx = 40;
class $x extends ql {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = tt.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || Yl;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = tt.now();
    let d = !0;
    Rx(t, s, o, a) || (d = !1, (en.instantAnimations || !l) && u?.(is(t, i, n)), t[0] = t[t.length - 1], Ba(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > zx ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: h } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      h?.(), this.notifyFinished();
    };
    const p = d && !c && Vx(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Dx(i);
      } catch {
        g = new Oo(i);
      }
    } else
      g = new Oo(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Mx()), this._animation;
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
class Bx {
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
    return Ou(this.animations, "duration");
  }
  get iterationDuration() {
    return Ou(this.animations, "iterationDuration");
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
function Ou(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class jx extends Bx {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function jp(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Fu = 30, Wx = (e) => !isNaN(parseFloat(e)), or = {
  current: void 0
};
class sr {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = tt.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = tt.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Wx(this.current));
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
    return process.env.NODE_ENV !== "production" && ns(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Lo())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Lo(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return or.current && or.current.push(this), this.current;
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
    const t = tt.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Fu)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Fu);
    return /* @__PURE__ */ Jh(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function nn(e, t) {
  return new sr(e, t);
}
function Wp(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Ql(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Wp(n, e) : n;
}
const _x = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Ux = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Hx = {
  type: "keyframes",
  duration: 0.8
}, Gx = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, qx = (e, { keyframes: t }) => t.length > 2 ? Hx : sn.has(e) ? e.startsWith("scale") ? Ux(t[1]) : _x : Gx, Kx = /* @__PURE__ */ new Set([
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
function Yx(e) {
  for (const t in e)
    if (!Kx.has(t))
      return !0;
  return !1;
}
const rs = (e, t, n, i = {}, r, s) => (o) => {
  const a = Ql(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ mt(l);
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
  Yx(a) || Object.assign(u, qx(e, u)), u.duration && (u.duration = /* @__PURE__ */ mt(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ mt(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (Ba(u), u.delay === 0 && (d = !0)), (en.instantAnimations || en.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, Ba(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = is(u.keyframes, a);
    if (f !== void 0) {
      le.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Oo(u) : new $x(u);
}, Xx = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Zx(e) {
  const t = Xx.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Qx = 4;
function _p(e, t, n = 1) {
  Mt(n <= Qx, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Zx(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return Il(o) ? parseFloat(o) : o;
  }
  return Bl(r) ? _p(r, t, n + 1) : r;
}
function Vu(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Jl(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Vu(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Vu(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function Un(e, t, n) {
  const i = e.getProps();
  return Jl(i, t, n !== void 0 ? n : i.custom, e);
}
const ec = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Mn
]), Wa = (e) => Array.isArray(e);
function Jx(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, nn(n));
}
function ew(e) {
  return Wa(e) ? e[e.length - 1] || 0 : e;
}
function tw(e, t) {
  const n = Un(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = ew(s[o]);
    Jx(e, o, a);
  }
}
const He = (e) => !!(e && e.getVelocity);
function nw(e) {
  return !!(He(e) && e.add);
}
function _a(e, t) {
  const n = e.getValue("willChange");
  if (nw(n))
    return n.add(t);
  if (!n && en.WillChange) {
    const i = new en.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Pr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const iw = "framerAppearId", Up = "data-" + Pr(iw);
function Hp(e) {
  return e.props[Up];
}
const rw = typeof window < "u";
function ow({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Gp(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Wp(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], h = s?.path;
  h && h.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || f && ow(f, p))
      continue;
    const x = {
      delay: n,
      ...Ql(s || {}, p)
    };
    u && (x.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === w && !x.velocity) {
      le.update(() => g.set(y));
      continue;
    }
    let b = !1;
    if (rw && window.MotionHandoffAnimation) {
      const T = Hp(e);
      if (T) {
        const C = window.MotionHandoffAnimation(T, p, le);
        C !== null && (x.startTime = C, b = !0);
      }
    }
    _a(e, p);
    const k = c ?? e.shouldReduceMotion;
    g.start(rs(p, g, y, k && ec.has(p) ? { type: !1 } : x, e, b));
    const M = g.animation;
    M && d.push(M);
  }
  if (o) {
    const p = () => le.update(() => {
      o && tw(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function Ua(e, t, n = {}) {
  const i = Un(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Gp(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return sw(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function sw(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Ua(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + jp(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function aw(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Ua(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Ua(e, t, n);
  else {
    const r = typeof t == "function" ? Un(e, t, n.custom) : t;
    i = Promise.all(Gp(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const lw = {
  test: (e) => e === "auto",
  parse: (e) => e
}, cw = (e) => (t) => t.test(e), uw = [$i, _, Ut, Zt, Ey, Cy, lw], zu = (e) => uw.find(cw(e));
function dw(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Fl(e) : !0;
}
const fw = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function hw(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !fw.has(s) && Iy(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Kl(n, r));
}
class qp extends Yl {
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
      if (typeof d == "string" && (d = d.trim(), Bl(d))) {
        const f = _p(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !ec.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = zu(r), a = zu(s), l = bu(r), c = bu(s);
    if (l !== c && Wn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Pu(o) && Pu(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Wn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || dw(t[r])) && i.push(r);
    i.length && hw(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Wn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const tc = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], nc = [];
function pw(e) {
  Mt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Kp(e), nc.unshift(e);
}
function Kp(e) {
  Hn(nc, e);
}
function mw(e) {
  return nc.find((t) => t.test(e));
}
function Yp(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !s) {
      le.update(() => u.set(c));
      continue;
    }
    u.start(rs(l, u, c, o && ec.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Xp(e, t, n, i, r) {
  return Yp((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = gw(l) ?? e.read(t, s, l), Mt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = nn(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function gw(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Ni(e) {
  return Ol(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Bi(e) {
  return Ol(e) && "ownerSVGElement" in e;
}
const rn = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function ic(e, t, n) {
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
class yw {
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
function rc(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new yw(t);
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
const xw = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, $u = {};
function ww(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + ($u[o] || ($u[o] = (xw[o] || o) + "(")) + rn(a, La[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + rn(r, La.pathRotation) + ")"), t || "none";
}
const bw = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Ls = (e, t) => rn(e.get(t)?.get(), Ht[t]), oc = (e, t, n, i) => {
  let r, s;
  if (sn.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Mn.indexOf(a) - Mn.indexOf(l)));
    }
    t.get("transform") || (!Ni(e) && !t.get("transformBox") && oc(e, t, "transformBox", new sr("fill-box")), t.set("transform", new sr("none"), () => {
      e.style.transform = ww(t);
    })), s = t.get("transform");
  } else bw.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new sr(""), () => {
    const o = Ls(t, "originX") ?? "50%", a = Ls(t, "originY") ?? "50%", l = Ls(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : Xl(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = rn(i.get(), Ht[n]);
  };
  return t.set(n, i, r, s);
}, vw = (e) => Ni(e) || Bi(e), Zp = (e, t) => {
  if (sn.has(t))
    return Lp(e, t);
  const n = getComputedStyle(e), i = Xl(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, kw = /* @__PURE__ */ rc(oc, {
  test: vw,
  read: Zp
}), Mw = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Sw = Mn.length;
function Aw(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < Sw; o++) {
    const a = Mn[o], l = e[a];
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
      const u = rn(l, Ht[a]);
      if (!c) {
        r = !1;
        const d = Mw[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${rn(s, Ht.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function sc(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (sn.has(l)) {
      o = !0;
      continue;
    } else if (hp(l)) {
      r[l] = c;
      continue;
    } else {
      const u = rn(c, Ht[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = Aw(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const Tw = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Cw = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Ew(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? Tw : Cw;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const ac = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Qp(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (sc(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const h of ac)
    d[h] !== void 0 && (f[h] = d[h], delete d[h]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && Ew(d, r, s, o, !1);
}
function Nw(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Bu = (e, t, n, i, r = n) => {
  const s = Nw(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Pr(r));
  const o = Ht[n] || Ht[r], a = s ? () => {
    e[r] = rn(i.get(), Ht[n]);
  } : () => {
    const l = rn(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Pw(e, t, n, i) {
  return le.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new sr("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Dw = (e, t, n, i) => n.startsWith("path") ? Pw(e, t, n, i) : n.startsWith("attr") ? Bu(e, t, n, i, Jp(n)) : (n in e.style ? oc : Bu)(e, t, n, i), Lw = (e, t) => sn.has(t) ? Ht[t]?.default || 0 : ac.includes(t) ? Zp(e, t) : (t = Jp(t), e.getAttribute(Pr(t)) ?? e.getAttribute(t) ?? void 0), Rw = /* @__PURE__ */ rc(Dw, {
  test: Bi,
  read: Lw
});
function Jp(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function em({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Iw({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Ow(e, t) {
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
function Rs(e) {
  return e === void 0 || e === 1;
}
function Ha({ scale: e, scaleX: t, scaleY: n }) {
  return !Rs(e) || !Rs(t) || !Rs(n);
}
function On(e) {
  return Ha(e) || tm(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function tm(e) {
  return ju(e.x) || ju(e.y);
}
function ju(e) {
  return e && e !== "0%";
}
function Fo(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Wu(e, t, n, i, r) {
  return r !== void 0 && (e = Fo(e, r, i)), Fo(e, n, i) + t;
}
function Ga(e, t = 0, n = 1, i, r) {
  e.min = Wu(e.min, t, n, i, r), e.max = Wu(e.max, t, n, i, r);
}
function nm(e, { x: t, y: n }) {
  Ga(e.x, t.translate, t.scale, t.originPoint), Ga(e.y, n.translate, n.scale, n.originPoint);
}
const _u = 0.999999999999, Uu = 1.0000000000001;
function Fw(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (jt(e.x, -s.scroll.offset.x), jt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, nm(e, o)), i && On(s.latestValues) && ho(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < Uu && t.x > _u && (t.x = 1), t.y < Uu && t.y > _u && (t.y = 1);
}
function jt(e, t) {
  e.min += t, e.max += t;
}
function Hu(e, t, n, i, r = 0.5) {
  const s = he(e.min, e.max, r);
  Ga(e, t, n, s, i);
}
function Gu(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function ho(e, t, n) {
  const i = n ?? e;
  Hu(e.x, Gu(t.x, i.x), t.scaleX, t.scale, t.originX), Hu(e.y, Gu(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function lc(e, t) {
  return em(Ow(e.getBoundingClientRect(), t));
}
function Vw(e, t, n) {
  const i = lc(e, n), { scroll: r } = t;
  return r && (jt(i.x, r.offset.x), jt(i.y, r.offset.y)), i;
}
const zw = {}, $w = (e) => Bi(e) ? Rw : kw;
class Bw {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = qp;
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
    return lc(this.current);
  }
  getProps() {
    return zw;
  }
}
function jw(e, t, n, i) {
  if (i)
    return Yp((s) => i.getValue(s, null), t, n, i);
  const r = $w(e);
  return Xp(r, e, t, n, new Bw(r, e));
}
const Ww = /* @__PURE__ */ rc((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Ol(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: cc } = /* @__PURE__ */ dp(queueMicrotask, !1), Lt = {
  x: !1,
  y: !1
};
function im() {
  return Lt.x || Lt.y;
}
function _w(e) {
  return e === "x" || e === "y" ? Lt[e] ? null : (Lt[e] = !0, () => {
    Lt[e] = !1;
  }) : Lt.x || Lt.y ? null : (Lt.x = Lt.y = !0, () => {
    Lt.x = Lt.y = !1;
  });
}
function rm(e, t) {
  const n = ic(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Uw(e) {
  return !(e.pointerType === "touch" || im());
}
function Hw(e, t, n = {}) {
  const [i, r, s] = rm(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", p);
    }, d = (y) => {
      c && (c(y), c = void 0), u();
    }, f = (y) => {
      a = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), l && (l = !1, d(y));
    }, h = () => {
      a = !0, window.addEventListener("pointerup", f, r), window.addEventListener("pointercancel", f, r);
    }, p = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(y);
      }
    }, g = (y) => {
      if (!Uw(y))
        return;
      l = !1;
      const x = t(o, y);
      typeof x == "function" && (c = x, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", h, r);
  }), s;
}
const om = (e, t) => t ? e === t ? !0 : om(e, t.parentElement) : !1, uc = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Gw = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function qw(e) {
  return Gw.has(e.tagName) || e.isContentEditable === !0;
}
const Kw = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Yw(e) {
  return Kw.has(e.tagName) || e.isContentEditable === !0;
}
const po = /* @__PURE__ */ new WeakSet();
function qu(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Is(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Xw = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = qu(() => {
    if (po.has(n))
      return;
    Is(n, "down");
    const r = qu(() => {
      Is(n, "up");
    }), s = () => Is(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Ku(e) {
  return uc(e) && !im();
}
const Yu = /* @__PURE__ */ new WeakSet();
function Zw(e, t, n = {}) {
  const [i, r, s] = rm(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!Ku(a) || Yu.has(a))
      return;
    po.add(l), n.stopPropagation && Yu.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", h, u), po.has(l) && po.delete(l), Ku(p) && typeof c == "function" && c(p, { success: g });
    }, f = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || om(l, p.target));
    }, h = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", h, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Ni(a) && (a.addEventListener("focus", (c) => Xw(c, r)), !qw(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const mo = /* @__PURE__ */ new WeakMap();
let go;
const sm = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Bi(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Qw = /* @__PURE__ */ sm("inline", "width", "offsetWidth"), Jw = /* @__PURE__ */ sm("block", "height", "offsetHeight");
function eb({ target: e, borderBoxSize: t }) {
  mo.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Qw(e, t);
      },
      get height() {
        return Jw(e, t);
      }
    });
  });
}
function tb(e) {
  e.forEach(eb);
}
function nb() {
  typeof ResizeObserver > "u" || (go = new ResizeObserver(tb));
}
function ib(e, t) {
  go || nb();
  const n = ic(e);
  return n.forEach((i) => {
    let r = mo.get(i);
    r || (r = /* @__PURE__ */ new Set(), mo.set(i, r)), r.add(t), go?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = mo.get(i);
      r?.delete(t), r?.size || go?.unobserve(i);
    });
  };
}
const yo = /* @__PURE__ */ new Set();
let Si;
function rb() {
  Si = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    yo.forEach((t) => t(e));
  }, window.addEventListener("resize", Si);
}
function ob(e) {
  return yo.add(e), Si || rb(), () => {
    yo.delete(e), !yo.size && typeof Si == "function" && (window.removeEventListener("resize", Si), Si = void 0);
  };
}
function Xu(e, t) {
  return typeof e == "function" ? ob(e) : ib(e, t);
}
function sb(e) {
  return Bi(e) && e.tagName === "svg";
}
function ab(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Ap(r, s, o);
  return t ? a(i) : a;
}
const Zu = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Ai = () => ({
  x: Zu(),
  y: Zu()
}), Qu = () => ({ min: 0, max: 0 }), We = () => ({
  x: Qu(),
  y: Qu()
}), am = /* @__PURE__ */ new WeakMap();
function os(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function mr(e) {
  return typeof e == "string" || Array.isArray(e);
}
const dc = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Vo = ["initial", ...dc];
function ss(e) {
  if (os(e.animate))
    return !0;
  for (let t = 0; t < Vo.length; t++)
    if (mr(e[Vo[t]]))
      return !0;
  return !1;
}
function lm(e) {
  return !!(ss(e) || e.variants);
}
function lb(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (He(r))
      e.addValue(i, r);
    else if (He(s))
      e.addValue(i, nn(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, nn(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const zo = { current: null }, fc = { current: !1 }, cb = typeof window < "u";
function cm() {
  if (fc.current = !0, !!cb)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => zo.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      zo.current = !1;
}
const Ju = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let $o = {};
function um(e) {
  $o = e;
}
function ub() {
  return $o;
}
class db {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Yl, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const h = tt.now();
      this.renderScheduledAt < h && (this.renderScheduledAt = h, le.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = ss(n), this.isVariantNode = lm(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const h in f) {
      const p = f[h];
      c[h] !== void 0 && He(p) && p.set(c[h]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, am.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (fc.current || cm(), this.shouldReduceMotion = zo.current), process.env.NODE_ENV !== "production" && ns(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), tn(this.notifyUpdate), tn(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && ja.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new $p({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ mt(u)
      }), f = o(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = sn.has(t);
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
    for (t in $o) {
      const n = $o[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : We();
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
    for (let i = 0; i < Ju.length; i++) {
      const r = Ju[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = lb(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = nn(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Il(i) || Fl(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !vt.test(i) && vt.test(n) && (i = Kl(t, n))
    ), this.setBaseTarget(t, He(i) ? i.get() : i)), He(i) ? i.get() : i;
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
      const s = Jl(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !He(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Lo()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    cc.render(this.render);
  }
}
class dm extends db {
  constructor() {
    super(...arguments), this.KeyframeResolver = qp;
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
    He(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class Sn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function fm(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function ed(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Ki = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (_.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = ed(e, t.target.x), i = ed(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, fb = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = vt.parse(e);
    if (r.length > 5)
      return i;
    const s = vt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = he(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, qa = {
  borderRadius: {
    ...Ki,
    applyTo: [...tc]
  },
  borderTopLeftRadius: Ki,
  borderTopRightRadius: Ki,
  borderBottomLeftRadius: Ki,
  borderBottomRightRadius: Ki,
  boxShadow: fb
};
function hm(e, { layout: t, layoutId: n }) {
  return sn.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!qa[e] || e === "opacity");
}
function hc(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (He(i[o]) || r && He(r[o]) || hm(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function hb(e) {
  return window.getComputedStyle(e);
}
class pb extends dm {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = fm;
  }
  mount(t) {
    Mt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (sn.has(n))
      return this.projection?.isProjecting ? Oa(n) : Lp(t, n);
    {
      const i = hb(t), r = (hp(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return lc(t, n);
  }
  build(t, n, i) {
    sc(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return hc(t, n, i);
  }
}
const pm = /* @__PURE__ */ new Set([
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
]), mm = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function mb(e, t, n, i) {
  fm(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(pm.has(r) ? r : Pr(r), t.attrs[r]);
}
function gm(e, t, n) {
  const i = hc(e, t, n);
  for (const r in e)
    if (He(e[r]) || He(t[r])) {
      const s = Mn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class gb extends dm {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = We;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (sn.has(n)) {
      const i = Dp(n);
      return i && i.default || 0;
    }
    if (ac.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = pm.has(n) ? n : Pr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return gm(t, n, i);
  }
  build(t, n, i) {
    Qp(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    mb(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = mm(t.tagName), super.mount(t);
  }
}
const yb = Vo.length;
function ym(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? ym(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < yb; n++) {
    const i = Vo[n], r = e.props[i];
    (mr(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function xm(e, t) {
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
const xb = [...dc].reverse(), wb = dc.length;
function bb(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => aw(e, n, i)));
}
function vb(e) {
  let t = bb(e), n = td(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = Un(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: h, transitionEnd: p, ...g } = f;
      u = { ...u, ...g, ...p };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = ym(e.parent) || {}, f = [], h = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let x = 0; x < wb; x++) {
      const w = xb[x], b = n[w], k = u[w] !== void 0 ? u[w] : d[w], M = mr(k), T = w === c ? b.isActive : null;
      T === !1 && (g = x);
      let C = k === d[w] && k !== u[w] && M;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), b.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !b.isActive && T === null || // If we didn't and don't have any defined prop for this animation type
      !k && !b.prevProp || // Or if the prop doesn't define an animation
      os(k) || typeof k == "boolean")
        continue;
      if (w === "exit" && b.isActive && T !== !0) {
        b.prevResolvedValues && (p = {
          ...p,
          ...b.prevResolvedValues
        });
        continue;
      }
      const N = kb(b.prevProp, k);
      let S = N || // If we're making this variant active, we want to always make it active
      w === c && b.isActive && !C && M || // If we removed a higher-priority variant (i is in reverse order)
      x > g && M, A = !1;
      const R = Array.isArray(k) ? k : [k];
      let O = R.reduce(s(w), {});
      T === !1 && (O = {});
      const { prevResolvedValues: F = {} } = b, ee = {
        ...F,
        ...O
      }, q = (j) => {
        S = !0, h.has(j) && (A = !0, h.delete(j)), b.needsAnimating[j] = !0;
        const H = e.getValue(j);
        H && (H.liveStyle = !1);
      };
      for (const j in ee) {
        const H = O[j], ue = F[j];
        if (p.hasOwnProperty(j))
          continue;
        let pe = !1;
        Wa(H) && Wa(ue) ? pe = !xm(H, ue) || N : pe = H !== ue, pe ? H != null ? q(j) : h.add(j) : H !== void 0 && h.has(j) ? q(j) : b.protectedKeys[j] = !0;
      }
      b.prevProp = k, b.prevResolvedValues = O, b.isActive && (p = { ...p, ...O }), (i || r) && e.blockInitialAnimation && (S = !1);
      const B = C && N;
      S && (!B || A) && f.push(...R.map((j) => {
        const H = { type: w };
        if (typeof j == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ue } = e, pe = Un(ue, j);
          if (ue.enteringChildren && pe) {
            const { delayChildren: ne } = pe.transition || {};
            H.delay = jp(ue.enteringChildren, e, ne);
          }
        }
        return {
          animation: j,
          options: H
        };
      }));
    }
    if (h.size) {
      const x = {};
      if (typeof u.initial != "boolean") {
        const w = Un(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        w && w.transition && (x.transition = w.transition);
      }
      h.forEach((w) => {
        const b = e.getBaseTarget(w), k = e.getValue(w);
        k && (k.liveStyle = !0), x[w] = b ?? null;
      }), f.push({ animation: x });
    }
    let y = !!f.length;
    return i && (u.initial === !1 || u.initial === u.animate) && !e.manuallyAnimateOnMount && (y = !1), i = !1, r = !1, y ? t(f) : Promise.resolve();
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
      n = td(), r = !0;
    }
  };
}
function kb(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !xm(t, e) : !1;
}
function Nn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function td() {
  return {
    animate: Nn(!0),
    whileInView: Nn(),
    whileHover: Nn(),
    whileTap: Nn(),
    whileDrag: Nn(),
    whileFocus: Nn(),
    exit: Nn()
  };
}
function Ka(e, t) {
  e.min = t.min, e.max = t.max;
}
function Dt(e, t) {
  Ka(e.x, t.x), Ka(e.y, t.y);
}
function nd(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const wm = 1e-4, Mb = 1 - wm, Sb = 1 + wm, bm = 0.01, Ab = 0 - bm, Tb = 0 + bm;
function ct(e) {
  return e.max - e.min;
}
function Cb(e, t, n) {
  return Math.abs(e - t) <= n;
}
function id(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = he(t.min, t.max, e.origin), e.scale = ct(n) / ct(t), e.translate = he(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Mb && e.scale <= Sb || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Ab && e.translate <= Tb || isNaN(e.translate)) && (e.translate = 0);
}
function ar(e, t, n, i) {
  id(e.x, t.x, n.x, i ? i.originX : void 0), id(e.y, t.y, n.y, i ? i.originY : void 0);
}
function rd(e, t, n, i = 0) {
  const r = i ? he(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + ct(t);
}
function Eb(e, t, n, i) {
  rd(e.x, t.x, n.x, i?.x), rd(e.y, t.y, n.y, i?.y);
}
function od(e, t, n, i = 0) {
  const r = i ? he(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + ct(t);
}
function Bo(e, t, n, i) {
  od(e.x, t.x, n.x, i?.x), od(e.y, t.y, n.y, i?.y);
}
function sd(e, t, n, i, r) {
  return e -= t, e = Fo(e, 1 / n, i), r !== void 0 && (e = Fo(e, 1 / r, i)), e;
}
function Nb(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Ut.test(t) && (t = parseFloat(t), t = he(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = he(s.min, s.max, i);
  e === s && (a -= t), e.min = sd(e.min, t, n, a, r), e.max = sd(e.max, t, n, a, r);
}
function ad(e, t, [n, i, r], s, o) {
  Nb(e, t[n], t[i], t[r], t.scale, s, o);
}
const Pb = ["x", "scaleX", "originX"], Db = ["y", "scaleY", "originY"];
function ld(e, t, n, i) {
  ad(e.x, t, Pb, n ? n.x : void 0, i ? i.x : void 0), ad(e.y, t, Db, n ? n.y : void 0, i ? i.y : void 0);
}
function cd(e) {
  return e.translate === 0 && e.scale === 1;
}
function vm(e) {
  return cd(e.x) && cd(e.y);
}
function ud(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Lb(e, t) {
  return ud(e.x, t.x) && ud(e.y, t.y);
}
function dd(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function km(e, t) {
  return dd(e.x, t.x) && dd(e.y, t.y);
}
function fd(e) {
  return ct(e.x) / ct(e.y);
}
function hd(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Bt(e) {
  return [e("x"), e("y")];
}
function Rb(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: h, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), h && (i += `rotateY(${h}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Ib = tc.length, pd = (e) => typeof e == "string" ? parseFloat(e) : e, md = (e) => typeof e == "number" || _.test(e);
function Ob(e, t, n, i, r, s) {
  r ? (e.opacity = he(0, n.opacity ?? 1, Fb(i)), e.opacityExit = he(t.opacity ?? 1, 0, Vb(i))) : s && (e.opacity = he(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Ib; o++) {
    const a = tc[o];
    let l = gd(t, a), c = gd(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || md(l) === md(c) ? (e[a] = Math.max(he(pd(l), pd(c), i), 0), (Ut.test(c) || Ut.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = he(t.rotate || 0, n.rotate || 0, i));
}
function gd(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Fb = /* @__PURE__ */ Mm(0, 0.5, op), Vb = /* @__PURE__ */ Mm(0.5, 0.95, It);
function Mm(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Oi(e, t, i));
}
function Sm(e, t, n) {
  const i = He(e) ? e : nn(e);
  return i.start(rs("", i, t, n)), i.animation;
}
function gr(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const zb = (e, t) => e.depth - t.depth;
class $b {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Rl(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Hn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(zb), this.isDirty = !1, this.children.forEach(t);
  }
}
function Bb(e, t) {
  const n = tt.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (tn(i), e(s - t));
  };
  return le.setup(i, !0), () => tn(i);
}
function xo(e) {
  return He(e) ? e.get() : e;
}
class jb {
  constructor() {
    this.members = [];
  }
  add(t) {
    Rl(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Hn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Hn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const wo = {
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
}, Os = ["", "X", "Y", "Z"], Wb = 1e3;
let _b = 0;
function Fs(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Am(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Hp(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", le, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Am(i);
}
function Tm({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = _b++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Gb), this.nodes.forEach(Qb), this.nodes.forEach(Jb), this.nodes.forEach(qb);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new $b());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Lo()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Bi(o) && !sb(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        le.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const h = window.innerWidth;
          h !== d && (d = h, this.root.updateBlockedByResize = !0, u && u(), u = Bb(f, 250), wo.hasAnimatedSinceResize && (wo.hasAnimatedSinceResize = !1, this.nodes.forEach(wd)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: h }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || r2, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), x = !this.targetLayout || !km(this.targetLayout, h), w = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || w || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const b = {
            ...Ql(p, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (b.delay = 0, b.type = !1), this.startAnimation(b), this.setAnimationOrigin(u, w, b.path);
        } else
          d || wd(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = h;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), tn(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(e2), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Am(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Yb), this.nodes.forEach(yd);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(xd);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Xb), this.nodes.forEach(Zb), this.nodes.forEach(Ub), this.nodes.forEach(Hb)) : this.nodes.forEach(xd), this.clearAllSnapshots();
      const a = tt.now();
      _e.delta = Vt(0, 1e3 / 60, a - _e.timestamp), _e.timestamp = a, _e.isProcessing = !0, Ts.update.process(_e), Ts.preRender.process(_e), Ts.render.process(_e), _e.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, cc.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Kb), this.sharedNodes.forEach(t2);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !ct(this.snapshot.measuredBox.x) && !ct(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = We()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !vm(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || On(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), o2(l), {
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
        return We();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(s2))) {
        const { scroll: c } = this.root;
        c && (jt(a.x, c.offset.x), jt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = We();
      if (Dt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && Dt(a, o), jt(a.x, u.offset.x), jt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || We();
      Dt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (jt(c.x, -d.scroll.offset.x), jt(c.y, -d.scroll.offset.y)), On(d.latestValues) && ho(c, d.latestValues, d.layout?.layoutBox);
      }
      return On(this.latestValues) && ho(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = We();
      Dt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!On(c.latestValues))
          continue;
        let u;
        c.instance && (Ha(c.latestValues) && c.updateSnapshot(), u = We(), Dt(u, c.measurePageBox())), ld(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return On(this.latestValues) && ld(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== _e.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = _e.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = We(), this.targetWithTransforms = We()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Eb(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Dt(this.target, this.layout.layoutBox), nm(this.target, this.targetDelta)) : Dt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ha(this.parent.latestValues) || tm(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = We(), this.relativeTargetOrigin = We(), Bo(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Dt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === _e.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      Dt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      Fw(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = We());
      const { target: h } = o;
      if (!h) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (nd(this.prevProjectionDelta.x, this.projectionDelta.x), nd(this.prevProjectionDelta.y, this.projectionDelta.y)), ar(this.projectionDelta, this.layoutCorrected, h, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !hd(this.projectionDelta.x, this.prevProjectionDelta.x) || !hd(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", h));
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
      this.prevProjectionDelta = Ai(), this.projectionDelta = Ai(), this.projectionDeltaWithTransform = Ai();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = Ai();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const h = We(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = p !== g, x = this.getStack(), w = !x || x.members.length <= 1, b = !!(y && !w && this.options.crossfade === !0 && !this.path.some(i2));
      this.animationProgress = 0;
      let k;
      const M = l?.interpolateProjection(o);
      this.mixTargetDelta = (T) => {
        const C = T / 1e3, N = M?.(C);
        N ? (f.x.translate = N.x, f.x.scale = he(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = N.y, f.y.scale = he(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (bd(f.x, o.x, C), bd(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Bo(h, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), n2(this.relativeTarget, this.relativeTargetOrigin, h, C), k && Lb(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = We()), Dt(k, this.relativeTarget)), y && (this.animationValues = d, Ob(d, u, this.latestValues, C, b, w)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (tn(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = le.update(() => {
        wo.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = nn(0)), this.motionValue.jump(0, !1), this.currentAnimation = Sm(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), lx(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Wb), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && Cm(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || We();
          const d = ct(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = ct(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        Dt(a, u), ho(a, c), ar(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new jb()), this.sharedNodes.get(o).add(a);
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
      l.z && Fs("z", o, c, this.animationValues);
      for (let u = 0; u < Os.length; u++)
        Fs(`rotate${Os[u]}`, o, c, this.animationValues), Fs(`skew${Os[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = xo(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = xo(a?.pointerEvents) || ""), this.hasProjected && !On(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Rb(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: h } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${h.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const p in qa) {
        if (u[p] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: x } = qa[p], w = d === "none" ? u[p] : g(u[p], c);
        if (y) {
          const b = y.length;
          for (let k = 0; k < b; k++)
            o[y[k]] = w;
        } else
          x ? this.options.visualElement.renderState.vars[p] = w : o[p] = w;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? xo(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(yd), this.root.sharedNodes.clear();
    }
  };
}
function Ub(e) {
  e.updateLayout();
}
function Hb(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Bt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = ct(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Ka(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Cm(r, t.layoutBox, n) && Bt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = ct(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = Ai();
    ar(o, n, t.layoutBox);
    const a = Ai();
    s ? ar(a, e.applyTransform(i, !0), t.measuredBox) : ar(a, n, t.layoutBox);
    const l = !vm(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const h = e.options.layoutAnchor || void 0, p = We();
          Bo(p, t.layoutBox, d.layoutBox, h);
          const g = We();
          Bo(g, n, f.layoutBox, h), km(p, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function Gb(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function qb(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Kb(e) {
  e.clearSnapshot();
}
function yd(e) {
  e.clearMeasurements();
}
function Yb(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function xd(e) {
  e.isLayoutDirty = !1;
}
function Xb(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Zb(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function wd(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Qb(e) {
  e.resolveTargetDelta();
}
function Jb(e) {
  e.calcProjection();
}
function e2(e) {
  e.resetSkewAndRotation();
}
function t2(e) {
  e.removeLeadSnapshot();
}
function bd(e, t, n) {
  e.translate = he(t.translate, 0, n), e.scale = he(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function vd(e, t, n, i) {
  e.min = he(t.min, n.min, i), e.max = he(t.max, n.max, i);
}
function n2(e, t, n, i) {
  vd(e.x, t.x, n.x, i), vd(e.y, t.y, n.y, i);
}
function i2(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const r2 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, kd = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Md = kd("applewebkit/") && !kd("chrome/") ? Math.round : It;
function Sd(e) {
  e.min = Md(e.min), e.max = Md(e.max);
}
function o2(e) {
  Sd(e.x), Sd(e.y);
}
function Cm(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Cb(fd(t), fd(n), 0.2);
}
function s2(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const a2 = Tm({
  attachResizeListener: (e, t) => gr(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Vs = {
  current: void 0
}, Em = Tm({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Vs.current) {
      const e = new a2({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Vs.current = e;
    }
    return Vs.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), as = on({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Ad(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function l2(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Ad(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Ad(e[r], null);
        }
      };
  };
}
function c2(...e) {
  return es.useCallback(l2(...e), e);
}
class u2 extends es.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Ni(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Ni(i) && i.offsetWidth || 0, s = Ni(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function d2({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = Ct(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Oe(as), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = c2(a, u);
  return yl(() => {
    const { width: f, height: h, top: p, left: g, right: y, bottom: x, direction: w } = l.current;
    if (t || s === !1 || !a.current || !f || !h)
      return;
    const b = w === "rtl", k = n === "left" ? b ? `right: ${y}` : `left: ${g}` : b ? `left: ${g}` : `right: ${y}`, M = i === "bottom" ? `bottom: ${x}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const T = document.createElement("style");
    c && (T.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(T), T.sheet && T.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${h}px !important;
            ${k}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(T) && C.removeChild(T);
    };
  }, [t]), m(u2, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : es.cloneElement(e, { ref: d }) });
}
const f2 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Ar(h2), d = Ct(), f = V(n), h = V(i);
  dr(() => {
    f.current = n, h.current = i;
  });
  let p = !0, g = Ft(() => (p = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (y) => {
      u.set(y, !0);
      for (const x of u.values())
        if (!x)
          return;
      i && i();
    },
    register: (y) => (u.set(y, !1), () => {
      u.delete(y), !f.current && !u.size && h.current?.();
    })
  }), [n, u, i]);
  return s && p && (g = { ...g }), Ft(() => {
    u.forEach((y, x) => u.set(x, !1));
  }, [n]), es.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = m(d2, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), m(Tr.Provider, { value: g, children: e });
};
function h2() {
  return /* @__PURE__ */ new Map();
}
function pc(e = !0) {
  const t = Oe(Tr);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = Ct();
  $(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Ie(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function p2() {
  return m2(Oe(Tr));
}
function m2(e) {
  return e === null ? !0 : e.isPresent;
}
const Gr = (e) => e.key || "";
function Td(e) {
  const t = [];
  return a1.forEach(e, (n) => {
    l1(n) && t.push(n);
  }), t;
}
const ut = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = pc(o), f = Ft(() => Td(e), [e]), h = o && !u ? [] : f.map(Gr), p = V(!0), g = V(f), y = Ar(() => /* @__PURE__ */ new Map()), x = V(/* @__PURE__ */ new Set()), [w, b] = z(f), [k, M] = z(f);
  dr(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), dr(() => {
    p.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const S = Gr(k[N]);
      h.includes(S) ? (y.delete(S), x.current.delete(S)) : y.get(S) !== !0 && y.set(S, !1);
    }
  }, [k, h.length, h.join("-")]);
  const T = [];
  if (f !== w) {
    let N = [...f], S = 0;
    for (const A of k) {
      const R = h.indexOf(Gr(A));
      R === -1 ? (N.splice(S++, 0, A), T.push(A)) : S = R + T.length + 1;
    }
    return s === "wait" && T.length && (N = T), M(Td(N)), b(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Oe(Ll);
  return m(Y, { children: k.map((N) => {
    const S = Gr(N), A = o && !u ? !1 : f === k || h.includes(S), R = () => {
      if (x.current.has(S))
        return;
      if (y.has(S))
        x.current.add(S), y.set(S, !0);
      else
        return;
      let O = !0;
      y.forEach((F) => {
        F || (O = !1);
      }), O && (C?.(), M(g.current), o && d?.(), i && i());
    };
    return m(f2, { isPresent: A, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: A ? void 0 : R, anchorX: a, anchorY: l, children: N }, S);
  }) });
}, Nm = on({ strict: !1 }), Cd = {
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
let Ed = !1;
function g2() {
  if (Ed)
    return;
  const e = {};
  for (const t in Cd)
    e[t] = {
      isEnabled: (n) => Cd[t].some((i) => !!n[i])
    };
  um(e), Ed = !0;
}
function Pm() {
  return g2(), ub();
}
function y2(e) {
  const t = Pm();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  um(t);
}
const ls = /* @__PURE__ */ on({});
function x2(e, t) {
  if (ss(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || mr(n) ? n : void 0,
      animate: mr(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function w2(e) {
  const { initial: t, animate: n } = x2(e, Oe(ls));
  return Ft(() => ({ initial: t, animate: n }), [Nd(t), Nd(n)]);
}
function Nd(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const mc = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Dm(e, t, n) {
  for (const i in t)
    !He(t[i]) && !hm(i, n) && (e[i] = t[i]);
}
function b2({ transformTemplate: e }, t) {
  return Ft(() => {
    const n = mc();
    return sc(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function v2(e, t) {
  const n = e.style || {}, i = {};
  return Dm(i, n, e), Object.assign(i, b2(e, t)), i;
}
function k2(e, t) {
  const n = {}, i = v2(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Lm = () => ({
  ...mc(),
  attrs: {}
});
function M2(e, t, n, i) {
  const r = Ft(() => {
    const s = Lm();
    return Qp(s, t, mm(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    Dm(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const S2 = /* @__PURE__ */ new Set([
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
function jo(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || S2.has(e);
}
function A2(e, t) {
  return e.startsWith("on") ? !jo(e) : t?.(e) ?? !jo(e);
}
function T2(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || He(e[s]) || (A2(s, i) || n === !0 && jo(s) || !t && !jo(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const C2 = [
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
function gc(e) {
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
      !!(C2.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function E2(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? gc(e) ? M2 : k2)(t, i, r, e), u = T2(t, typeof e == "string", s, a), d = e !== xl ? { ...u, ...c, ref: n } : {}, { children: f } = t, h = Ft(() => He(f) ? f.get() : f, [f]);
  return c1(e, {
    ...d,
    children: h
  });
}
function N2({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: P2(n, i, r, e),
    renderState: t()
  };
}
function P2(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = xo(s[f]);
  let { initial: o, animate: a } = e;
  const l = ss(e), c = lm(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !os(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let h = 0; h < f.length; h++) {
      const p = Jl(e, f[h]);
      if (p) {
        const { transitionEnd: g, transition: y, ...x } = p;
        for (const w in x) {
          let b = x[w];
          if (Array.isArray(b)) {
            const k = u ? b.length - 1 : 0;
            b = b[k];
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
const Rm = (e) => (t, n) => {
  const i = Oe(ls), r = Oe(Tr), s = () => N2(e, t, i, r);
  return n ? s() : Ar(s);
}, D2 = /* @__PURE__ */ Rm({
  scrapeMotionValuesFromProps: hc,
  createRenderState: mc
}), L2 = /* @__PURE__ */ Rm({
  scrapeMotionValuesFromProps: gm,
  createRenderState: Lm
}), R2 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function I2(e, t, n) {
  const i = V(n);
  yl(() => {
    i.current = n;
  });
  const r = V(null);
  return Ie((s) => {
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
const Im = on({});
function fi(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function O2(e, t, n, i, r, s) {
  const { visualElement: o } = Oe(ls), a = Oe(Nm), l = Oe(Tr), c = Oe(as), u = c.reducedMotion, d = c.skipAnimations, f = V(null), h = V(!1);
  i = i || a.renderer, !f.current && i && (f.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: s
  }), h.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const p = f.current, g = Oe(Im);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && F2(f.current, n, r, g);
  const y = V(!1);
  yl(() => {
    p && y.current && p.update(n, l);
  });
  const x = n[Up], w = V(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return dr(() => {
    h.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), w.current && p.animationState && p.animationState.animateChanges());
  }), $(() => {
    p && (!w.current && p.animationState && p.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), w.current = !1), p.enteringChildren = void 0);
  }), p;
}
function F2(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Om(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && fi(a),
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
function Om(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Om(e.parent);
}
function zs(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && y2(i);
  const s = n ? n === "svg" : gc(e), o = s ? L2 : D2;
  function a(c, u) {
    let d;
    const f = {
      ...Oe(as),
      ...c,
      layoutId: V2(c)
    }, { isStatic: h, isValidProp: p } = f, g = w2(c), y = o(c, h);
    if (!h && typeof window < "u") {
      z2(f, i);
      const x = $2(f);
      d = x.MeasureLayout, g.visualElement = O2(e, y, f, r, x.ProjectionNode, s);
    }
    return E(ls.Provider, { value: g, children: [d && g.visualElement ? m(d, { visualElement: g.visualElement, ...f }) : null, E2(e, c, I2(y, g.visualElement, u), y, h, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = wl(a);
  return l[R2] = e, l;
}
function V2({ layoutId: e }) {
  const t = Oe(Ll).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function z2(e, t) {
  const n = Oe(Nm).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Zn(!1, i, "lazy-strict-mode") : Mt(!1, i, "lazy-strict-mode");
  }
}
function $2(e) {
  const t = Pm(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function B2(e, t) {
  if (typeof Proxy > "u")
    return zs;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => zs(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && ns(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, zs(o, void 0, e, t)), n.get(o))
  });
}
const j2 = (e, t) => t.isSVG ?? gc(e) ? new gb(t) : new pb(t, {
  allowProjection: e !== xl
});
class W2 extends Sn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = vb(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    os(t) && (this.unmountControls = t.subscribe(this.node));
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
let _2 = 0;
class U2 extends Sn {
  constructor() {
    super(...arguments), this.id = _2++, this.isExitComplete = !1;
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
          const a = Un(this.node, s, o);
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
const H2 = {
  animation: {
    Feature: W2
  },
  exit: {
    Feature: U2
  }
};
function Dr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const G2 = (e) => (t) => uc(t) && e(t, Dr(t));
function lr(e, t, n, i) {
  return gr(e, t, G2(n), i);
}
const Fm = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Pd = (e, t) => Math.abs(e - t);
function q2(e, t) {
  const n = Pd(e.x, t.x), i = Pd(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Dd = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Vm {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = qr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = $s(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = q2(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: x } = p, { timestamp: w } = _e;
      this.history.push({ ...x, timestamp: w });
      const { onStart: b, onMove: k } = this.handlers;
      g || (b && b(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = qr(g, this.transformPagePoint), le.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: x, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const b = $s(p.type === "pointercancel" ? this.lastMoveEventInfo : qr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, b), x && x(p, b);
    }, !uc(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Dr(t), c = qr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = _e;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, $s(c, this.history));
    const h = { passive: !0, capture: !0 };
    this.removeListeners = Cr(lr(this.contextWindow, "pointermove", this.handlePointerMove, h), lr(this.contextWindow, "pointerup", this.handlePointerUp, h), lr(this.contextWindow, "pointercancel", this.handlePointerUp, h)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Dd.has(i.overflowX) || Dd.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), tn(this.updatePoint);
  }
}
function qr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Ld(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function $s({ point: e }, t) {
  return {
    point: e,
    delta: Ld(e, zm(t)),
    offset: Ld(e, K2(t)),
    velocity: Y2(t, 0.1)
  };
}
function K2(e) {
  return e[0];
}
function zm(e) {
  return e[e.length - 1];
}
function Y2(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = zm(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ mt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ mt(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ xt(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function X2(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? he(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? he(n, e, i.max) : Math.min(e, n)), e;
}
function Rd(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Z2(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Rd(e.x, n, r),
    y: Rd(e.y, t, i)
  };
}
function Id(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Q2(e, t) {
  return {
    x: Id(e.x, t.x),
    y: Id(e.y, t.y)
  };
}
function J2(e, t) {
  let n = 0.5;
  const i = ct(e), r = ct(t);
  return r > i ? n = /* @__PURE__ */ Oi(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Oi(e.min, e.max - r, t.min)), Vt(0, 1, n);
}
function ev(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ya = 0.35;
function tv(e = Ya) {
  return e === !1 ? e = 0 : e === !0 && (e = Ya), {
    x: Od(e, "left", "right"),
    y: Od(e, "top", "bottom")
  };
}
function Od(e, t, n) {
  return {
    min: Fd(e, t),
    max: Fd(e, n)
  };
}
function Fd(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const nv = /* @__PURE__ */ new WeakMap();
class iv {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = We(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Dr(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: h, dragPropagation: p, onDragStart: g } = this.getProps();
      if (h && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = _w(h), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Bt((x) => {
        let w = this.getAxisMotionValue(x).get() || 0;
        if (Ut.test(w)) {
          const { projection: b } = this.visualElement;
          if (b && b.layout) {
            const k = b.layout.layoutBox[x];
            k && (w = ct(k) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[x] = w;
      }), g && le.update(() => g(d, f), !1, !0), _a(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: h, dragDirectionLock: p, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!h && !this.openDragLock)
        return;
      const { offset: x } = f;
      if (p && this.currentDirection === null) {
        this.currentDirection = ov(x), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, x), this.updateAxis("y", f.point, x), this.visualElement.render(), y && le.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Vm(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Fm(this.visualElement),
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
    if (!i || !Kr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = X2(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && fi(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Z2(i.layoutBox, t) : this.constraints = !1, this.elastic = tv(n), r !== this.constraints && !fi(t) && i && this.constraints && !this.hasMutatedConstraints && Bt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = ev(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !fi(t))
      return !1;
    const i = t.current;
    Mt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = Vw(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Q2(r.layout.layoutBox, s);
    if (n) {
      const a = n(Iw(o));
      this.hasMutatedConstraints = !!a, a && (o = em(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Bt((u) => {
      if (!Kr(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (o === !0 || o === u) && (d = { min: 0, max: 0 });
      const f = r ? 200 : 1e6, h = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: f,
        bounceDamping: h,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...d
      };
      return this.startAxisValueAnimation(u, p);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return _a(this.visualElement, t), i.start(rs(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Bt((t) => this.getAxisMotionValue(t).stop());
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
    Bt((n) => {
      const { drag: i } = this.getProps();
      if (!Kr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - he(o, a, 0.5) + l);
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
    if (!fi(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Bt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = J2({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Bt((o) => {
      if (!Kr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(he(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    nv.set(this.visualElement, this);
    const t = this.visualElement.current, n = lr(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, h = f !== t && Yw(f);
      u && d && !h && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      fi(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = rv(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), le.read(r);
    const a = gr(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (Bt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Ya, dragMomentum: a = !0 } = t;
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
function Vd(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function rv(e, t, n) {
  const i = Xu(e, Vd(n)), r = Xu(t, Vd(n));
  return () => {
    i(), r();
  };
}
function Kr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function ov(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class sv extends Sn {
  constructor(t) {
    super(t), this.removeGroupControls = It, this.removeListeners = It, this.controls = new iv(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || It;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Bs = (e) => (t, n) => {
  e && le.update(() => e(t, n), !1, !0);
};
class av extends Sn {
  constructor() {
    super(...arguments), this.removePointerDownListener = It;
  }
  onPointerDown(t) {
    this.session = new Vm(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Fm(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Bs(t),
      onStart: Bs(n),
      onMove: Bs(i),
      onEnd: (s, o) => {
        delete this.session, r && le.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = lr(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let js = !1;
class lv extends u1 {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), js && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), wo.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), js = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || le.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), cc.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    js = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function $m(e) {
  const [t, n] = pc(), i = Oe(Ll);
  return m(lv, { ...e, layoutGroup: i, switchLayoutGroup: Oe(Im), isPresent: t, safeToRemove: n });
}
const cv = {
  pan: {
    Feature: av
  },
  drag: {
    Feature: sv,
    ProjectionNode: Em,
    MeasureLayout: $m
  }
};
function zd(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && le.postRender(() => s(t, Dr(t)));
}
class uv extends Sn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Hw(t, (n, i) => (zd(this.node, i, "Start"), (r) => zd(this.node, r, "End"))));
  }
  unmount() {
  }
}
class dv extends Sn {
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
    this.unmount = Cr(gr(this.node.current, "focus", () => this.onFocus()), gr(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function $d(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && le.postRender(() => s(t, Dr(t)));
}
class fv extends Sn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Zw(t, (r, s) => ($d(this.node, s, "Start"), (o, { success: a }) => $d(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Xa = /* @__PURE__ */ new WeakMap(), Ws = /* @__PURE__ */ new WeakMap(), hv = (e) => {
  const t = Xa.get(e.target);
  t && t(e);
}, pv = (e) => {
  e.forEach(hv);
};
function mv({ root: e, ...t }) {
  const n = e || document;
  Ws.has(n) || Ws.set(n, {});
  const i = Ws.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(pv, { root: e, ...t })), i[r];
}
function gv(e, t, n) {
  const i = mv(t);
  return Xa.set(e, n), i.observe(e), () => {
    Xa.delete(e), i.unobserve(e);
  };
}
const yv = {
  some: 0,
  all: 1
};
class xv extends Sn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : yv[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = gv(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(wv(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function wv({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const bv = {
  inView: {
    Feature: xv
  },
  tap: {
    Feature: fv
  },
  focus: {
    Feature: dv
  },
  hover: {
    Feature: uv
  }
}, vv = {
  layout: {
    ProjectionNode: Em,
    MeasureLayout: $m
  }
}, kv = {
  ...H2,
  ...bv,
  ...cv,
  ...vv
}, Mv = /* @__PURE__ */ B2(kv, j2);
function Wo(e) {
  const t = Ar(() => nn(e)), { isStatic: n } = Oe(as);
  if (n) {
    const [, i] = z(e);
    $(() => t.on("change", i), []);
  }
  return t;
}
function Bm(e, t) {
  const n = Wo(t()), i = () => n.set(t());
  return i(), dr(() => {
    const r = () => le.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), tn(i);
    };
  }), n;
}
function Sv(e) {
  or.current = [], e();
  const t = Bm(or.current, e);
  return or.current = void 0, t;
}
function bo(e, t, n, i) {
  if (typeof e == "function")
    return Sv(e);
  const s = typeof t == "function" ? t : ab(t, n, i), o = Array.isArray(e) ? Bd(e, s) : Bd([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Bd(e, t) {
  const n = Ar(() => []);
  return Bm(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Ne() {
  !fc.current && cm();
  const [e] = z(zo.current);
  return process.env.NODE_ENV !== "production" && ns(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function yc(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function jm(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && yc(t) ? ic(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Av(e, t, n) {
  return e * (t + 1) + n * t;
}
function jd(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Tv(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Hn(e, r), i--);
  }
}
function Cv(e, t, n, i, r, s) {
  Tv(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: he(r, s, i[o]),
      easing: /* @__PURE__ */ cp(n, o)
    });
}
function Ev(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Nv(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Pv = "easeInOut", _s = 20;
function Dv(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let h = 0; h < e.length; h++) {
    const p = e[h];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, jd(d, p.at, u, c));
      continue;
    }
    let [g, y, x = {}] = p;
    x.at !== void 0 && (d = jd(d, x.at, u, c));
    let w = 0;
    const b = (k, M, T, C = 0, N = 0) => {
      const S = Lv(k), { delay: A = 0, times: R = Cp(S), type: O = t.type || "keyframes", repeat: F, repeatType: ee, repeatDelay: q = 0, ...B } = M;
      let { ease: U = t.ease || "easeOut", duration: j } = M;
      const H = typeof A == "function" ? A(C, N) : A, ue = S.length, pe = Zl(O) ? O : r?.[O || "keyframes"];
      if (ue <= 2 && pe) {
        let zt = 100;
        if (ue === 2 && Ov(S)) {
          const de = S[1] - S[0];
          zt = Math.abs(de);
        }
        const te = {
          ...t,
          ...B
        };
        j !== void 0 && (te.duration = /* @__PURE__ */ mt(j));
        const ve = kp(te, zt, pe);
        U = ve.ease, j = ve.duration;
      }
      j ?? (j = s);
      const ne = d + H;
      R.length === 1 && R[0] === 0 && (R[1] = 1);
      const Ve = R.length - S.length;
      if (Ve > 0 && Tp(R, Ve), S.length === 1 && S.unshift(null), F && Zn(F < _s, `Sequence segments can't repeat ${F} times — ignoring repeat option. Use a value below ${_s} or apply repeat at the sequence level instead.`), F && F < _s) {
        const zt = j > 0 ? q / j : 0;
        j = Av(j, F, q);
        const te = [...S], ve = [...R];
        U = Array.isArray(U) ? [...U] : [U];
        const de = [...U], nt = ee === "reverse" || ee === "mirror";
        let St = te, it = de;
        nt && (St = [...te].reverse(), ee === "reverse" && (it = [...de].reverse().map((rt) => typeof rt == "function" ? /* @__PURE__ */ Vl(rt) : rt)));
        for (let rt = 0; rt < F; rt++) {
          const Et = nt && rt % 2 === 0, Nt = Et ? St : te, Jn = Et ? it : de, ei = (rt + 1) * (1 + zt);
          zt > 0 && (S.push(S[S.length - 1]), R.push(ei), U.push("linear")), S.push(...Nt);
          for (let yt = 0; yt < Nt.length; yt++)
            R.push(ve[yt] + ei), U.push(yt === 0 ? "linear" : /* @__PURE__ */ cp(Jn, yt - 1));
        }
        Ev(R, F, zt);
      }
      const Tn = ne + j;
      Cv(T, S, U, R, ne, Tn), w = Math.max(H + j, w), f = Math.max(Tn, f);
    };
    if (He(g)) {
      const k = Wd(g, a);
      b(y, x, _d("default", k));
    } else {
      const k = jm(g, y, i, l), M = k.length;
      for (let T = 0; T < M; T++) {
        y = y, x = x;
        const C = k[T], N = Wd(C, a);
        for (const S in y)
          b(y[S], Rv(x, S), _d(S, N), T, M);
      }
    }
    u = d, d += w;
  }
  return a.forEach((h, p) => {
    for (const g in h) {
      const y = h[g];
      y.sort(Nv);
      const x = [], w = [], b = [];
      for (let C = 0; C < y.length; C++) {
        const { at: N, value: S, easing: A } = y[C];
        x.push(S), w.push(/* @__PURE__ */ Oi(0, f, N)), b.push(A || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), x.unshift(x[0]), b.unshift(Pv)), w[w.length - 1] !== 1 && (w.push(1), x.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(p);
      k.keyframes[g] = x;
      const { type: M, ...T } = t;
      k.transition[g] = {
        ...T,
        duration: f,
        ease: b,
        times: w,
        ...n
      };
    }
  }), o;
}
function Wd(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function _d(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Lv(e) {
  return Array.isArray(e) ? e : [e];
}
function Rv(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Iv = (e) => typeof e == "number", Ov = (e) => e.every(Iv);
function Fv(e, t) {
  return He(e) || typeof e == "number" || typeof e == "string" && !yc(t);
}
function Wm(e, t, n, i) {
  const r = [];
  if (Fv(e, t))
    r.push(Sm(e, yc(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = jm(e, t, i), o = s.length;
    Mt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...jw(l, t, c, am.get(l))) : r.push(...Xp(mw(l) ?? Ww, l, t, c));
    }
  }
  return r;
}
function Vv(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = nn(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Dv(r, t, n, { spring: pr }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Wm(l, o, a));
  }), i;
}
function zv(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function $v(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), zv(s)) {
      const { onComplete: f, ...h } = o || {};
      typeof f == "function" && (c = f), l = Vv(s, { ...u, ...h }, t);
    } else {
      const { onComplete: f, ...h } = a || {};
      typeof f == "function" && (c = f), l = Wm(s, o, { ...u, ...h }, t);
    }
    const d = new jx(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      Hn(t.animations, d);
    })), d;
  }
  return r;
}
const Pi = Object.assign($v(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: pw,
  removeEffect: Kp
}), X = Mv;
function xc(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function z7(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function _m(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ji(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : _m(t);
}
function Um(e, t = Date.now()) {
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
function cs(e, t = !1) {
  if (e < 0) return `-${cs(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function Bv(e, t, n = 1) {
  return t === "in" ? `${cs(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function Hm(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => cs(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function $7(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function At(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const jv = typeof window > "u" ? $ : st, Wv = ye.out;
function wc(e) {
  const t = V(null), [n, i] = z(0), [r, s] = z(!1), [o, a] = z(e), l = V(e);
  l.current !== e && (l.current = e, o && a(!1)), jv(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const h = u.getBoundingClientRect().height;
      i((p) => Math.abs(p - h) < 0.5 ? p : h);
    };
    if (d(), s(!0), typeof ResizeObserver > "u") return;
    const f = new ResizeObserver(d);
    return f.observe(u), () => f.disconnect();
  }, []);
  const c = Ne();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : J.settle, ease: Wv },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const _v = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function _o(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Uv({ startedAt: e, className: t }) {
  const [n, i] = z(() => Date.now());
  $(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ m("span", { "aria-hidden": "true", className: t, children: ji(r) });
}
function Gm({ open: e }) {
  const t = Ne() === !0;
  return /* @__PURE__ */ m(
    X.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : J.tick, ease: ye.out },
      children: /* @__PURE__ */ m(ie, { name: "chevron-down" })
    }
  );
}
function qm({ open: e, id: t, className: n, children: i }) {
  const r = wc(e);
  return /* @__PURE__ */ m(X.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ m("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Hv(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(_o(e, Date.now()))} seconds`;
  const n = _o(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Km({ step: e, defaultOpen: t }) {
  const [n, i] = z(t ?? e.status === "failed");
  $(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ct(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ E("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ E(
      "button",
      {
        type: "button",
        onClick: c ? () => i((u) => !u) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: K(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ m("span", { "aria-hidden": "true", className: K("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ m(ie, { name: _v[e.status] }) }),
          /* @__PURE__ */ m("span", { "aria-hidden": "true", className: K("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ m(Uv, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: ji(_o(e, Date.now())) }),
          c ? /* @__PURE__ */ m(Gm, { open: n }) : null,
          /* @__PURE__ */ m("span", { className: "sr-only", children: Hv(e) })
        ]
      }
    ),
    /* @__PURE__ */ E(qm, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ E("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ m("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ m("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ E("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ m("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ m("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function Gv(e) {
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
function qv({ steps: e, defaultCollapsed: t }) {
  const [n, i] = z(!t), r = Ct();
  $(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + _o(a, Date.now()), 0);
  return /* @__PURE__ */ E("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ E(
      "button",
      {
        type: "button",
        onClick: () => i((o) => !o),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ m(ie, { name: "dots" }) }),
          /* @__PURE__ */ E("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ E("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ m("span", { "aria-hidden": "true", children: "· " }),
            ji(s)
          ] }),
          /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ m(Gm, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ m(qm, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ m(Km, { step: o }, o.id)) })
  ] });
}
function Kv({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ m("div", { className: "flex flex-col gap-[2px]", children: Gv(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ m(qv, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ m(Km, { step: n.step }, n.step.id)
  ) });
}
function Yv({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ E("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ E("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ m("span", { className: "text-pass", children: /* @__PURE__ */ m(ie, { name: "check" }) }),
      /* @__PURE__ */ m("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ E("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ m("span", { className: "text-fail", children: /* @__PURE__ */ m(ie, { name: "xmark" }) }),
      /* @__PURE__ */ E("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ E("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ m("span", { className: K("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ m(ie, { name: "warning" }) }),
      /* @__PURE__ */ m("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ m("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function Xv({ startedAt: e }) {
  const [t, n] = z(() => Date.now());
  return $(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ m(Y, { children: ji(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function B7({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? xc(e.revision) : null,
    n ? /* @__PURE__ */ m(Xv, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? _m(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ E("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ E("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ E("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ m("span", { className: "text-pass", children: /* @__PURE__ */ m(ie, { name: "check" }) }) : n ? null : /* @__PURE__ */ m("span", { className: "text-fail", children: /* @__PURE__ */ m(ie, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ m("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ E("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ E("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ m(Kv, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ m(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ m(Yv, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ m("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function Ud(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const yr = ds(/[A-Za-z]/), bc = ds(/[\dA-Za-z]/);
function Zv(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Ti(e) {
  return e !== null && e < -2;
}
function gt(e) {
  return e !== null && (e < 0 || e === 32);
}
function Qt(e) {
  return e === -2 || e === -1 || e === 32;
}
const us = ds(new RegExp("\\p{P}|\\p{S}", "u")), Gn = ds(/\s/);
function ds(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Qv(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const fs = (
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
      return n5;
    if (typeof e == "function")
      return hs(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Jv(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        e5(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return t5(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Jv(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = fs(e[n]);
  return hs(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function e5(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return hs(n);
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
function t5(e) {
  return hs(t);
  function t(n) {
    return n && n.type === e;
  }
}
function hs(e) {
  return t;
  function t(n, i, r) {
    return !!(i5(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function n5() {
  return !0;
}
function i5(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Ym = [], r5 = !0, cr = !1, Za = "skip";
function Xm(e, t, n, i) {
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
  const c = fs(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, h, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      f && typeof f == "object" ? f : {}
    );
    if (typeof g.type == "string") {
      const x = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(y, "name", {
        value: "node (" + (f.type + (x ? "<" + x + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const x = !s || c(f, h, p[p.length - 1] || void 0);
      let w = Ym;
      if (a && x && (w = Hd(a(f, p, h)), w[0] === cr))
        return w;
      if ("children" in f && f.children) {
        const b = (
          /** @type {UnistParent} */
          f
        );
        if (b.children && w[0] !== Za) {
          let k = (r ? -1 : b.children.length) + u;
          const M = [...p, b];
          for (; k > -1 && k < b.children.length; ) {
            const T = b.children[k], C = d(T, k, M)();
            if (C[0] === cr)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && x) {
        const b = Hd(l(f, p, h));
        if (b[0] === Za)
          throw new Error(
            "Unexpected value `" + b[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (b[0] === cr || typeof b[1] == "number")
          return b;
      }
      return w;
    }
  }
}
function Hd(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [r5, e] : e == null ? Ym : [e];
}
function o5(e, t, n) {
  const r = fs((n || {}).ignore || []), s = s5(t);
  let o = -1;
  for (; ++o < s.length; )
    Xm(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Za;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], h = s[o][0], p = s[o][1];
    let g = 0, y = !1, x = [];
    h.lastIndex = 0;
    let w = h.exec(c.value);
    for (; w; ) {
      const k = w.index, M = {
        index: w.index,
        input: w.input,
        stack: [...u, c]
      };
      let T = p(...w, M);
      if (typeof T == "string" && (T = T.length > 0 ? { type: "text", value: T } : void 0), T === !1)
        h.lastIndex = k + 1;
      else {
        if (g !== k && b({ type: "text", value: c.value.slice(g, k) }), Array.isArray(T))
          for (const C of T) b(C);
        else T && b(T);
        g = k + w[0].length, y = !0;
      }
      if (!h.global)
        break;
      w = h.exec(c.value);
    }
    return y ? (g < c.value.length && b({ type: "text", value: c.value.slice(g) }), f.children.splice(d, 1, ...x)) : x = [c], d + x.length;
    function b(k) {
      const M = x[x.length - 1];
      M && M.type === "text" && k.type === "text" ? M.value += k.value : x.push(k);
    }
  }
}
function s5(e) {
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
    t.push([a5(r[0]), l5(r[1])]);
  }
  return t;
}
function a5(e) {
  return typeof e == "string" ? new RegExp(Qv(e), "g") : e;
}
function l5(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Us = "phrasing", Hs = ["autolink", "link", "image", "label"];
function c5() {
  return {
    transforms: [g5],
    enter: {
      literalAutolink: d5,
      literalAutolinkEmail: Gs,
      literalAutolinkHttp: Gs,
      literalAutolinkWww: Gs
    },
    exit: {
      literalAutolink: m5,
      literalAutolinkEmail: p5,
      literalAutolinkHttp: f5,
      literalAutolinkWww: h5
    }
  };
}
function u5() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Us,
        notInConstruct: Hs
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Us,
        notInConstruct: Hs
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Us,
        notInConstruct: Hs
      }
    ]
  };
}
function d5(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Gs(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function f5(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function h5(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function p5(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function m5(e) {
  this.exit(e);
}
function g5(e) {
  o5(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, y5],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, x5]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function y5(e, t, n, i, r) {
  let s = "";
  if (!Zm(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !w5(n)))
    return !1;
  const o = b5(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function x5(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Zm(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function w5(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function b5(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ud(e, "(");
  let s = Ud(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Zm(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Gn(n) || us(n)) && (!t || n !== 47);
}
function Lr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Qm.peek = N5;
function v5() {
  this.buffer();
}
function k5(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function M5() {
  this.buffer();
}
function S5(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function A5(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Lr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function T5(e) {
  this.exit(e);
}
function C5(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Lr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function E5(e) {
  this.exit(e);
}
function N5() {
  return "[";
}
function Qm(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function P5() {
  return {
    enter: {
      gfmFootnoteCallString: v5,
      gfmFootnoteCall: k5,
      gfmFootnoteDefinitionLabelString: M5,
      gfmFootnoteDefinition: S5
    },
    exit: {
      gfmFootnoteCallString: A5,
      gfmFootnoteCall: T5,
      gfmFootnoteDefinitionLabelString: C5,
      gfmFootnoteDefinition: E5
    }
  };
}
function D5(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Qm },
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
        t ? Jm : L5
      )
    )), c(), l;
  }
}
function L5(e, t, n) {
  return t === 0 ? e : Jm(e, t, n);
}
function Jm(e, t, n) {
  return (n ? "" : "    ") + e;
}
const R5 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
vc.attention = z5;
vc.peek = $5;
function I5() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: F5 },
    exit: { strikethrough: V5 }
  };
}
function O5() {
  return {
    handlers: { delete: vc },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: R5
      }
    ]
  };
}
function F5(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function V5(e) {
  this.exit(e);
}
function vc(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function z5() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function $5() {
  return "~";
}
function B5(e) {
  return e.length;
}
function j5(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || B5, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let x = -1;
    for (e[u].length > c && (c = e[u].length); ++x < e[u].length; ) {
      const w = W5(e[u][x]);
      if (n.alignDelimiters !== !1) {
        const b = r(w);
        y[x] = b, (l[x] === void 0 || b > l[x]) && (l[x] = b);
      }
      g.push(w);
    }
    o[u] = g, a[u] = y;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = Gd(i[d]);
  else {
    const g = Gd(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const f = [], h = [];
  for (; ++d < c; ) {
    const g = s[d];
    let y = "", x = "";
    g === 99 ? (y = ":", x = ":") : g === 108 ? y = ":" : g === 114 && (x = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - y.length - x.length
    );
    const b = y + "-".repeat(w) + x;
    n.alignDelimiters !== !1 && (w = y.length + w + x.length, w > l[d] && (l[d] = w), h[d] = w), f[d] = b;
  }
  o.splice(1, 0, f), a.splice(1, 0, h), u = -1;
  const p = [];
  for (; ++u < o.length; ) {
    const g = o[u], y = a[u], x = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const w = [];
    for (; ++d < x; ) {
      const b = g[d] || "";
      let k = "", M = "";
      if (n.alignDelimiters !== !1) {
        const T = l[d] - (y[d] || 0), C = s[d];
        if (C === 114)
          k = " ".repeat(T);
        else if (C === 99) {
          const N = T / 2;
          T % 2 ? (k = " ".repeat(N + 0.5), M = " ".repeat(N - 0.5)) : (k = " ".repeat(N), M = k);
        } else
          M = " ".repeat(T);
      }
      n.delimiterStart !== !1 && !d && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && b === "") && (n.delimiterStart !== !1 || d) && w.push(" "), n.alignDelimiters !== !1 && w.push(k), w.push(b), n.alignDelimiters !== !1 && w.push(M), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || d !== x - 1) && w.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return p.join(`
`);
}
function W5(e) {
  return e == null ? "" : String(e);
}
function Gd(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function _5(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    U5
  );
  return r(), o;
}
function U5(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function H5(e, t) {
  return qd(e, t.inConstruct, !0) && !qd(e, t.notInConstruct, !1);
}
function qd(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Kd(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && H5(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function G5(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function q5(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function K5(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Y5(e, t, n, i) {
  const r = K5(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (q5(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, X5);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(G5(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function X5(e, t, n) {
  return (n ? "" : "    ") + e;
}
function kc(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Z5(e, t, n, i) {
  const r = kc(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Q5(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function xr(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Uo(e) {
  if (e === null || gt(e) || Gn(e))
    return 1;
  if (us(e))
    return 2;
}
function Ho(e, t, n) {
  const i = Uo(e), r = Uo(t);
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
e0.peek = J5;
function e0(e, t, n, i) {
  const r = Q5(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Ho(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = xr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ho(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + xr(d));
  const h = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + h;
}
function J5(e, t, n) {
  return n.options.emphasis || "*";
}
function t0(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Xm(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const ek = {};
function Mc(e, t) {
  const n = ek, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return n0(e, i, r);
}
function n0(e, t, n) {
  if (tk(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Yd(e.children, t, n);
  }
  return Array.isArray(e) ? Yd(e, t, n) : "";
}
function Yd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = n0(e[r], t, n);
  return i.join("");
}
function tk(e) {
  return !!(e && typeof e == "object");
}
function nk(e, t) {
  let n = !1;
  return t0(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, cr;
  }), !!((!e.depth || e.depth < 3) && Mc(e) && (t.options.setext || n));
}
function ik(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (nk(e, n)) {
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
  return /^[\t ]/.test(c) && (c = xr(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
i0.peek = rk;
function i0(e) {
  return e.value || "";
}
function rk() {
  return "<";
}
r0.peek = ok;
function r0(e, t, n, i) {
  const r = kc(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function ok() {
  return "!";
}
o0.peek = sk;
function o0(e, t, n, i) {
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
function sk() {
  return "!";
}
s0.peek = ak;
function s0(e, t, n) {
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
function ak() {
  return "`";
}
function a0(e, t) {
  const n = Mc(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
l0.peek = lk;
function l0(e, t, n, i) {
  const r = kc(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (a0(e, n)) {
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
function lk(e, t, n) {
  return a0(e, n) ? "<" : "[";
}
c0.peek = ck;
function c0(e, t, n, i) {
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
function ck() {
  return "[";
}
function Sc(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function uk(e) {
  const t = Sc(e), n = e.options.bulletOther;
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
function dk(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function u0(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function fk(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? dk(n) : Sc(n);
  const a = e.ordered ? o === "." ? ")" : "." : uk(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), u0(n) === o && u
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
function hk(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function pk(e, t, n, i) {
  const r = hk(n);
  let s = n.bulletCurrent || Sc(n);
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
  function u(d, f, h) {
    return f ? (h ? "" : " ".repeat(o)) + d : (h ? s : s + " ".repeat(o - s.length)) + d;
  }
}
function mk(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const gk = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  fs([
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
function yk(e, t, n, i) {
  return (e.children.some(function(o) {
    return gk(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function xk(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
d0.peek = wk;
function d0(e, t, n, i) {
  const r = xk(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Ho(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = xr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ho(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + xr(d));
  const h = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + h;
}
function wk(e, t, n) {
  return n.options.strong || "*";
}
function bk(e, t, n, i) {
  return n.safe(e.value, i);
}
function vk(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function kk(e, t, n) {
  const i = (u0(n) + (n.options.ruleSpaces ? " " : "")).repeat(vk(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Qa = {
  blockquote: _5,
  break: Kd,
  code: Y5,
  definition: Z5,
  emphasis: e0,
  hardBreak: Kd,
  heading: ik,
  html: i0,
  image: r0,
  imageReference: o0,
  inlineCode: s0,
  link: l0,
  linkReference: c0,
  list: fk,
  listItem: pk,
  paragraph: mk,
  root: yk,
  strong: d0,
  text: bk,
  thematicBreak: kk
};
function Mk() {
  return {
    enter: {
      table: Sk,
      tableData: Xd,
      tableHeader: Xd,
      tableRow: Tk
    },
    exit: {
      codeText: Ck,
      table: Ak,
      tableData: qs,
      tableHeader: qs,
      tableRow: qs
    }
  };
}
function Sk(e) {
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
function Ak(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Tk(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function qs(e) {
  this.exit(e);
}
function Xd(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Ck(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ek));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ek(e, t) {
  return t === "|" ? t : e;
}
function Nk(e) {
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
    join: [Pk],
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
  function o(h, p, g, y) {
    const x = u(h, g, y), w = x[0];
    if (w) {
      let b = h.align ? h.align.length : 0, k = -1;
      if (!b)
        for (; ++k < x.length; )
          x[k].length > b && (b = x[k].length);
      for (; w.length < b; ) w.push("");
    }
    return c(x, h.align);
  }
  function a(h, p, g, y) {
    const x = d(h, g, y), w = c([x]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(h, p, g, y) {
    const x = g.enter("tableCell"), w = g.enter("phrasing"), b = g.containerPhrasing(h, {
      ...y,
      before: s,
      after: s
    });
    return w(), x(), b;
  }
  function c(h, p) {
    return j5(h, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(h, p, g) {
    const { children: y } = h;
    let x = -1;
    const w = [], b = p.enter("table");
    for (; ++x < y.length; )
      w[x] = d(y[x], p, g);
    return b(), w;
  }
  function d(h, p, g) {
    const { children: y } = h;
    let x = -1;
    const w = [], b = p.enter("tableRow");
    for (; ++x < y.length; )
      w[x] = l(y[x], h, p, g);
    return b(), w;
  }
  function f(h, p, g) {
    const y = Qa.inlineCode(h, p, g);
    if (!g.stack.includes("tableCell")) return y;
    const x = [];
    let w = 0, b = y.indexOf("|");
    for (; b !== -1; ) {
      let k = b;
      for (; k > w && y.charCodeAt(k - 1) === 92; )
        k--;
      x.push(y.slice(w, b)), (b - k) % 2 === 0 && x.push("\\"), w = b, b = y.indexOf("|", b + 1);
    }
    return x.push(y.slice(w)), x.join("");
  }
}
function Pk(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Dk(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Dk(e, t) {
  let n = !1;
  return t0(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, cr;
  }), !!((!e.depth || e.depth < 3) && Mc(e) && (t.options.setext || n));
}
function Lk() {
  return {
    exit: {
      taskListCheckValueChecked: Zd,
      taskListCheckValueUnchecked: Zd,
      paragraph: Ik
    }
  };
}
function Rk() {
  return {
    handlers: { paragraph: Ok },
    join: [Fk]
  };
}
function Zd(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ik(e) {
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
function Ok(e, t, n, i) {
  if (!t || t.type !== "listItem" || f0(t) !== e)
    return Qa.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Qa.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function Fk(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = f0(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function f0(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Vk() {
  return [
    c5(),
    P5(),
    I5(),
    Mk(),
    Lk()
  ];
}
function zk(e) {
  return {
    extensions: [
      u5(),
      D5(e),
      O5(),
      Nk(e),
      Rk()
    ]
  };
}
function vo(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Qd = {}.hasOwnProperty;
function $k(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Bk(t, e[n]);
  return t;
}
function Bk(e, t) {
  let n;
  for (n in t) {
    const r = (Qd.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Qd.call(r, o) || (r[o] = []);
        const a = s[o];
        jk(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function jk(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  vo(e, 0, 0, i);
}
const Wk = {
  tokenize: Kk,
  partial: !0
}, h0 = {
  tokenize: Yk,
  partial: !0
}, p0 = {
  tokenize: Xk,
  partial: !0
}, m0 = {
  tokenize: Zk,
  partial: !0
}, _k = {
  tokenize: Qk,
  partial: !0
}, g0 = {
  name: "wwwAutolink",
  tokenize: Gk,
  previous: x0
}, y0 = {
  name: "protocolAutolink",
  tokenize: qk,
  previous: w0
}, an = {
  name: "emailAutolink",
  tokenize: Hk,
  previous: b0
}, Kt = {};
function Uk() {
  return {
    text: Kt
  };
}
let Pn = 48;
for (; Pn < 123; )
  Kt[Pn] = an, Pn++, Pn === 58 ? Pn = 65 : Pn === 91 && (Pn = 97);
Kt[43] = an;
Kt[45] = an;
Kt[46] = an;
Kt[95] = an;
Kt[72] = [an, y0];
Kt[104] = [an, y0];
Kt[87] = [an, g0];
Kt[119] = [an, g0];
function Hk(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Ja(d) || !b0.call(i, i.previous) || Ac(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ja(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(_k, u, c)(d) : d === 45 || d === 95 || bc(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && yr(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Gk(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !x0.call(i, i.previous) || Ac(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Wk, e.attempt(h0, e.attempt(p0, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function qk(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && w0.call(i, i.previous) && !Ac(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (yr(d) && r.length < 5)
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
    return d === null || Zv(d) || gt(d) || Gn(d) || us(d) ? n(d) : e.attempt(h0, e.attempt(p0, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function Kk(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function Yk(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(m0, l, a)(c) : c === null || gt(c) || Gn(c) || c !== 45 && us(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Xk(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(m0, t, s)(o) : o === null || gt(o) || Gn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function Zk(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || gt(a) || Gn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || gt(a) || Gn(a) ? t(a) : i(a);
  }
  function s(a) {
    return yr(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : yr(a) ? (e.consume(a), o) : n(a);
  }
}
function Qk(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return bc(s) ? n(s) : t(s);
  }
}
function x0(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || gt(e);
}
function w0(e) {
  return !yr(e);
}
function b0(e) {
  return !(e === 47 || Ja(e));
}
function Ja(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || bc(e);
}
function Ac(e) {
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
function Jk(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Jt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Qt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Qt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const e3 = {
  partial: !0,
  tokenize: t3
};
function t3(e, t, n) {
  return i;
  function i(s) {
    return Qt(s) ? Jt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Ti(s) ? t(s) : n(s);
  }
}
const n3 = {
  tokenize: u3,
  partial: !0
};
function i3() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: a3,
        continuation: {
          tokenize: l3
        },
        exit: c3
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: s3
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: r3,
        resolveTo: o3
      }
    }
  };
}
function r3(e, t, n) {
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
    const c = Lr(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function o3(e, t) {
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
function s3(e, t, n) {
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
      d === null || d === 91 || gt(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(Lr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return gt(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function a3(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
  return l;
  function l(p) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(p) {
    return p === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", u) : n(p);
  }
  function u(p) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      p === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      p === null || p === 91 || gt(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Lr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return gt(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function f(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), Jt(e, h, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function h(p) {
    return t(p);
  }
}
function l3(e, t, n) {
  return e.check(e3, t, e.attempt(n3, t, n));
}
function c3(e) {
  e.exit("gfmFootnoteDefinition");
}
function u3(e, t, n) {
  const i = this;
  return Jt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function d3(e) {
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
            }, f = [["enter", u, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", d, a]], h = a.parser.constructs.insideSpan.null;
            h && vo(f, f.length, 0, Jk(h, o.slice(c + 1, l), a)), vo(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), vo(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
    function f(p) {
      return c === 126 && u[u.length - 1][1].type !== "characterEscape" ? l(p) : (o.enter("strikethroughSequenceTemporary"), h(p));
    }
    function h(p) {
      const g = Uo(c);
      if (p === 126)
        return d > 1 ? l(p) : (o.consume(p), d++, h);
      if (d < 2 && !n) return l(p);
      const y = o.exit("strikethroughSequenceTemporary"), x = Uo(p);
      return y._open = !x || x === 2 && !!g, y._close = !g || g === 2 && !!x, a(p);
    }
  }
}
class f3 {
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
    h3(this, t, n, i);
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
function h3(e, t, n, i) {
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
function p3(e, t) {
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
function m3() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: g3,
        resolveAll: y3
      }
    }
  };
}
function g3(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(A) {
    let R = i.events.length - 1;
    for (; R > -1; ) {
      const {
        type: ee
      } = i.events[R][1];
      if (ee === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ee === "linePrefix")
        R--;
      else
        break;
    }
    const O = R > -1 ? i.events[R][1].type : null, F = O === "tableHead" || O === "tableRow" ? T : l;
    return F === T && i.parser.lazy[i.now().line] ? n(A) : F(A);
  }
  function l(A) {
    return e.enter("tableHead"), e.enter("tableRow"), c(A);
  }
  function c(A) {
    return A === 124 || (o = !0, s += 1), u(A);
  }
  function u(A) {
    return A === null ? n(A) : Ti(A) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(A), e.exit("lineEnding"), h) : n(A) : Qt(A) ? Jt(e, u, "whitespace")(A) : (s += 1, o && (o = !1, r += 1), A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(A)));
  }
  function d(A) {
    return A === null || A === 124 || gt(A) ? (e.exit("data"), u(A)) : (e.consume(A), A === 92 ? f : d);
  }
  function f(A) {
    return A === 92 || A === 124 ? (e.consume(A), d) : d(A);
  }
  function h(A) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(A) : (e.enter("tableDelimiterRow"), o = !1, Qt(A) ? Jt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(A) : p(A));
  }
  function p(A) {
    return A === 45 || A === 58 ? y(A) : A === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), g) : M(A);
  }
  function g(A) {
    return Qt(A) ? Jt(e, y, "whitespace")(A) : y(A);
  }
  function y(A) {
    return A === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), x) : A === 45 ? (s += 1, x(A)) : A === null || Ti(A) ? k(A) : M(A);
  }
  function x(A) {
    return A === 45 ? (e.enter("tableDelimiterFiller"), w(A)) : M(A);
  }
  function w(A) {
    return A === 45 ? (e.consume(A), w) : A === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), b) : (e.exit("tableDelimiterFiller"), b(A));
  }
  function b(A) {
    return Qt(A) ? Jt(e, k, "whitespace")(A) : k(A);
  }
  function k(A) {
    return A === 124 ? p(A) : A === null || Ti(A) ? !o || r !== s ? M(A) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(A)) : M(A);
  }
  function M(A) {
    return n(A);
  }
  function T(A) {
    return e.enter("tableRow"), C(A);
  }
  function C(A) {
    return A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), C) : A === null || Ti(A) ? (e.exit("tableRow"), t(A)) : Qt(A) ? Jt(e, C, "whitespace")(A) : (e.enter("data"), N(A));
  }
  function N(A) {
    return A === null || A === 124 || gt(A) ? (e.exit("data"), C(A)) : (e.consume(A), A === 92 ? S : N);
  }
  function S(A) {
    return A === 92 || A === 124 ? (e.consume(A), N) : N(A);
  }
}
function y3(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new f3();
  for (; ++n < e.length; ) {
    const h = e[n], p = h[1];
    h[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (Jd(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = Yr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = Yr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = Yr(f, t, s, r, n, d)) : o[1] !== 0 && (d = Yr(f, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Jd(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const h = t.events[n];
    h[0] === "enter" && h[1].type === "table" && (h[1]._align = p3(t.events, n));
  }
  return e;
}
function Yr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, hi(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = hi(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = hi(t.events, n[2]), u = hi(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, u)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const f = t.events[n[2]], h = t.events[n[3]];
      if (f[1].end = Object.assign({}, h[1].end), f[1].type = "chunkText", f[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(p, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, hi(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Jd(e, t, n, i, r) {
  const s = [], o = hi(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function hi(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const x3 = {
  name: "tasklistCheck",
  tokenize: b3
};
function w3() {
  return {
    text: {
      91: x3
    }
  };
}
function b3(e, t, n) {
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
    return gt(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Ti(l) ? t(l) : Qt(l) ? e.check({
      tokenize: v3
    }, t, n)(l) : n(l);
  }
}
function v3(e, t, n) {
  return Jt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function k3(e) {
  return $k([
    Uk(),
    i3(),
    d3(e),
    m3(),
    w3()
  ]);
}
const M3 = {};
function S3(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || M3, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(k3(n)), s.push(Vk()), o.push(zk(n));
}
const A3 = ["img"], T3 = on(() => {
});
function C3({ number: e, children: t }) {
  const n = Oe(T3)(e);
  return n ? /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      title: `Show message ${e}`,
      onClick: n,
      className: "rounded-[3px] underline decoration-1 underline-offset-[3px] hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: t
    }
  ) : /* @__PURE__ */ m(Y, { children: t });
}
const el = "#message-", E3 = (e) => e?.startsWith(el) ? Number(e.slice(el.length)) : void 0;
function N3() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: el + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const P3 = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ m("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ m("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ m("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ m("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ m("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ m("code", { className: K("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ m("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ m("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ m("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ m("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => {
    const n = E3(t.href);
    return n ? /* @__PURE__ */ m(C3, { number: n, children: t.children }) : /* @__PURE__ */ m("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, D3 = [S3, N3];
function j7({ content: e, streaming: t = !1 }) {
  const n = Ft(
    () => /* @__PURE__ */ m(
      d1,
      {
        skipHtml: !0,
        remarkPlugins: D3,
        disallowedElements: A3,
        components: P3,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ m("div", { className: K(t && "md-streaming"), children: n });
}
const L3 = on(void 0), R3 = () => Oe(L3);
function ps() {
  const e = R3();
  return (t, n = 3) => Bv(t, e, n);
}
const I3 = new Set("ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split(" "));
function Tc(e) {
  const t = e.split("_").filter(Boolean).map((n) => n === "wifi" ? "Wi-Fi" : I3.has(n) || /^m\d+$/.test(n) ? n.toUpperCase() : n).join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const W7 = (e) => Tc(e).replace(/^[A-Z](?=[a-z]|\s|$)(?!i-)/, (t) => t.toLowerCase()), _7 = (e) => /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(e) ? Tc(e) : e, O3 = {
  standard: "Published",
  found: "Found",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function F3(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function V3({ children: e }) {
  return /* @__PURE__ */ E("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ m("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ m("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function U7({ spec: e }) {
  const t = ps();
  return /* @__PURE__ */ E("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ m("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ E("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ m(ie, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ E("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ m("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ m("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((n) => {
        const i = n.drawing;
        if (i) return /* @__PURE__ */ E("div", { children: [
          /* @__PURE__ */ E("dt", { className: "sr-only", children: [
            At(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ m("dd", { children: /* @__PURE__ */ E("details", { className: "group", children: [
            /* @__PURE__ */ E("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 break-words", children: At(n.name) }),
              /* @__PURE__ */ m("span", { className: "mono-value text-ink", children: t(n.value_mm) }),
              /* @__PURE__ */ E("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                i.page,
                /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ m(ie, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ E("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              i.preview && /* @__PURE__ */ m(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${i.preview}`,
                  alt: `Drawing detail on page ${i.page}, ${i.leader} leader`
                }
              ),
              /* @__PURE__ */ E("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                At(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = F3(n);
        return /* @__PURE__ */ E(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ m("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: At(n.name) }),
              /* @__PURE__ */ E("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ m("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: O3[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ m(V3, { children: "Done when" }),
        /* @__PURE__ */ m("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ m("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function z3(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function H7({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = z3(e), c = ps(), u = e.provisional && n;
  return /* @__PURE__ */ E("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ E("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ E("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ m(ie, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ m("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ E("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: At(e.name) }),
        l ? /* @__PURE__ */ m("span", { className: "mono-value text-muted line-through", children: c(e.previous_value_mm) }) : null,
        /* @__PURE__ */ m("span", { className: "mono-value text-ink", children: c(e.value_mm) })
      ] }),
      /* @__PURE__ */ m("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      u || i ? /* @__PURE__ */ E("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        u ? /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            onClick: () => i(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent border border-line px-2 py-1 text-ink-soft transition-colors hover:bg-raised",
            children: "Edit"
          }
        ) : null
      ] }) : null,
      a.length > 0 ? /* @__PURE__ */ E("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
        /* @__PURE__ */ m("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ m("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ m(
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
function G7(e) {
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
function q7({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ E("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ m("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ m("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ m("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ E("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ m(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ E("span", { className: "text-xs leading-4 text-ink", children: [
        i + 1,
        ". ",
        n.method
      ] }),
      /* @__PURE__ */ m("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ m(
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
const $3 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, B3 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Be = wl(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ E(
    "button",
    {
      ref: c,
      type: a,
      className: K(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        $3[t],
        t !== "accent" && "disabled:opacity-50",
        B3[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ m(ie, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ m(ie, { name: r }) : null
      ]
    }
  );
});
function ms({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ E(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: K(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ m(ie, { name: e }),
        /* @__PURE__ */ m("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const j3 = ye.out;
function tl({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = Ct(), l = Ne(), c = V([]), [u, d] = z(null), f = e.findIndex((x) => x.value === n), h = f < 0 && n ? 0 : f, p = u ?? Math.max(h, 0), g = (x) => {
    const w = (x + e.length) % e.length;
    c.current[w]?.focus();
  }, y = (x) => {
    x !== n && (Ii("toggle"), i(x));
  };
  return /* @__PURE__ */ m(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || d(null);
      },
      className: K(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        o
      ),
      children: e.map((x, w) => /* @__PURE__ */ E(
        "button",
        {
          ref: (b) => {
            c.current[w] = b;
          },
          type: "button",
          role: "radio",
          "aria-checked": w === h,
          tabIndex: w === p ? 0 : -1,
          onFocus: () => d(w),
          onClick: () => y(x.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") g(w + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") g(w - 1);
            else if (b.key === "Home") g(0);
            else if (b.key === "End") g(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") y(x.value);
            else return;
            b.preventDefault();
          },
          className: K(
            "text-label relative flex items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            s ? "h-[30px]" : "h-6",
            s ? "px-[11px]" : r ? "px-2" : "px-2.5",
            w === h ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === h ? /* @__PURE__ */ m(
              X.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : J.settle, ease: j3 },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ m("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const W3 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], _3 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function K7(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function Y7({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = ps(), [s, o] = z(""), [a, l] = z(null), [c, u] = z(""), [d, f] = z(null), [h, p] = z(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [x, w] = z(y?.id);
  if (y && x !== y.id && (w(y.id), o(""), f(null)), !y) return null;
  const b = a ?? y.unit, k = h === y.id || !!i, M = async (C) => {
    if (!(!t || k)) {
      p(y.id), f(null);
      try {
        await t(y, C);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        p(null);
      }
    }
  }, T = (C) => {
    C.preventDefault(), s.trim() && M({ size: s.trim(), unit: b, how: c || void 0 });
  };
  return /* @__PURE__ */ E("section", { "aria-label": `Size needed: ${At(y.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ m("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ E("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ m("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: At(C.name) }),
      /* @__PURE__ */ E("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ E("form", { onSubmit: T, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ E("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ m("span", { className: "text-label truncate text-ink", children: At(y.name) }),
        /* @__PURE__ */ E("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ E("span", { className: "text-caption text-muted", children: [
            g.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ m(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${At(y.name)}`,
              disabled: k,
              onClick: () => {
                M({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ E("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ E("div", { className: "flex flex-col gap-[3px]", children: [
          y.diagram ? /* @__PURE__ */ m("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${At(y.name)}` }) : null,
          /* @__PURE__ */ m("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ m("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ E(Y, { children: [
          /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ E("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ m(
                "input",
                {
                  "aria-label": `${At(y.name)} in ${b === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${y.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: b === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: s,
                  onChange: (C) => {
                    o(C.target.value), f(null);
                  },
                  className: K(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ m(tl, { label: "Unit", options: W3, value: b, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ m("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ m(tl, { label: "Measured with", options: _3, value: c, onValueChange: u }),
          /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ m(Be, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ E("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ E(Be, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                r(y.guess_mm)
              ] }),
              n ? /* @__PURE__ */ m(Be, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ m("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ m("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
  ] });
}
const X7 = "3D printer";
function Z7(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const gn = 16732720, Cc = 7306123, Go = 14015200, ef = 0.3, Ks = 0.01;
function U3(e, t) {
  const n = e.attributes.position, i = (a) => e.index ? e.index.getX(a) : a, r = (e.index ?? n).count / 3;
  let [s, o] = [0, 0];
  for (const a of t ?? [{ faces: r }]) {
    const l = Math.min(o + a.faces, r);
    for (a.how === "bought" && (o = l); o < l; o++) {
      const [c, u, d] = [i(o * 3), i(o * 3 + 1), i(o * 3 + 2)], [f, h, p] = [n.getX(c), n.getY(c), n.getZ(c)], [g, y, x] = [n.getX(u) - f, n.getY(u) - h, n.getZ(u) - p], [w, b, k] = [n.getX(d) - f, n.getY(d) - h, n.getZ(d) - p];
      s += Math.hypot(y * k - x * b, x * w - g * k, g * b - y * w) / 2;
    }
  }
  return s;
}
function H3(e) {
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
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= Ks * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? Go : gn));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - Ks)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * ef ? a.filter((u) => u.surface < s * ef) : a.filter((u) => u.surface <= l * (1 + Ks)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? Cc : c.includes(u) ? gn : Go);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const Ys = 120, G3 = 0.35, q3 = 0.25, K3 = 0.1, Y3 = 0.5;
function tf(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const nf = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function rf(e, t, n) {
  const i = tf(e, n), r = tf(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = nf(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < Ys; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / Ys * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const h = s[u], p = (w) => i[h + w] + d * (i[h + 3 + w] - i[h + w]) + f * (i[h + 6 + w] - i[h + w]), [g, y, x] = [p(0), p(1), p(2) + Y3];
    for (let w = 0; w < r.length; w += 9) {
      const b = nf(r, w);
      if (Math.abs(b) < 1e-9) continue;
      const k = g - r[w], M = y - r[w + 1], T = (k * (r[w + 7] - r[w + 1]) - (r[w + 6] - r[w]) * M) / b, C = ((r[w + 3] - r[w]) * M - k * (r[w + 4] - r[w + 1])) / b;
      if (!(T < 0 || C < 0 || T + C > 1) && !(r[w + 2] + T * (r[w + 5] - r[w + 2]) + C * (r[w + 8] - r[w + 2]) <= x)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / Ys;
}
function X3(e, t, n) {
  const i = rf(e, t, n);
  if (i >= G3) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => rf(e, t, u))], c = Math.max(...l);
  return c < i + q3 ? n : a[l.findIndex((u) => u >= c - K3)];
}
const Xs = 1e4, v0 = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), k0 = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function M0(e) {
  const t = new Int32Array(e.count), [n, i, r] = [new Int32Array(e.count), new Int32Array(e.count), new Int32Array(e.count)], s = v0(e.count);
  for (let o = 0; o < e.count; o++) {
    const a = n[o] = Math.round(e.getX(o) * Xs), l = i[o] = Math.round(e.getY(o) * Xs), c = r[o] = Math.round(e.getZ(o) * Xs);
    let u = k0(a, l, c) & s.length - 1;
    for (; s[u] >= 0; u = u + 1 & s.length - 1) {
      const d = s[u];
      if (n[d] === a && i[d] === l && r[d] === c) break;
    }
    s[u] < 0 && (s[u] = o), t[o] = s[u];
  }
  return t;
}
function S0(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Fe.DEG2RAD * t), o = M0(n), a = v0(r), l = new Int32Array(r), c = new Int32Array(r), u = new Float64Array(r * 3), d = new Uint8Array(r);
  let f = 0;
  const h = (x, w) => {
    let b = k0(o[x], o[w], 0) & a.length - 1;
    for (; a[b] >= 0; b = b + 1 & a.length - 1) {
      const k = a[b];
      if (o[l[k]] === o[x] && o[c[k]] === o[w]) break;
    }
    return b;
  }, p = [], g = (x, w) => p.push(n.getX(x), n.getY(x), n.getZ(x), n.getX(w), n.getY(w), n.getZ(w)), y = [0, 0, 0];
  for (let x = 0; x + 2 < r; x += 3) {
    for (let q = 0; q < 3; q++) y[q] = i ? i.getX(x + q) : x + q;
    const [w, b, k] = y;
    if (o[w] === o[b] || o[b] === o[k] || o[k] === o[w]) continue;
    const [M, T, C] = [n.getX(k) - n.getX(b), n.getY(k) - n.getY(b), n.getZ(k) - n.getZ(b)], [N, S, A] = [n.getX(w) - n.getX(b), n.getY(w) - n.getY(b), n.getZ(w) - n.getZ(b)];
    let [R, O, F] = [T * A - C * S, C * N - M * A, M * S - T * N];
    const ee = Math.sqrt(R * R + O * O + F * F);
    ee > 0 && ([R, O, F] = [R / ee, O / ee, F / ee]);
    for (let q = 0; q < 3; q++) {
      const [B, U] = [y[q], y[(q + 1) % 3]], j = a[h(U, B)];
      if (j >= 0 && d[j]) {
        R * u[j * 3] + O * u[j * 3 + 1] + F * u[j * 3 + 2] <= s && g(B, U), d[j] = 0;
        continue;
      }
      const H = h(B, U);
      a[H] >= 0 || (a[H] = f, l[f] = B, c[f] = U, u.set([R, O, F], f * 3), d[f++] = 1);
    }
  }
  for (let x = 0; x < f; x++) d[x] && g(l[x], c[x]);
  return new Float32Array(p);
}
function Z3(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = M0(n), o = /* @__PURE__ */ new Map(), a = [], [l, c, u] = [new D(), new D(), new D()];
  for (let d = 0; d + 2 < r; d += 3) {
    const f = [0, 1, 2].map((p) => i ? i.getX(d + p) : d + p);
    [l, c, u].forEach((p, g) => p.fromBufferAttribute(n, f[g]));
    const h = c.sub(l).cross(u.sub(l)).dot(l.sub(t)) < 0;
    for (let p = 0; p < 3; p++) {
      const [g, y] = [f[p], f[(p + 1) % 3]], x = o.get(s[y] * n.count + s[g]);
      x === void 0 ? o.set(s[g] * n.count + s[y], h) : x !== h && a.push(n.getX(g), n.getY(g), n.getZ(g), n.getX(y), n.getY(y), n.getZ(y));
    }
  }
  return a;
}
class Q3 extends kn {
  constructor() {
    super(), this.setIndex([0, 2, 1, 2, 3, 1]), this.setAttribute("position", new bl([-1, 2, 0, 1, 2, 0, -1, -1, 0, 1, -1, 0], 3)), this.deleteAttribute("uv");
  }
}
const Dn = (e, t, n) => {
  if (!e.includes(t)) throw new Error(`three's line shader has no ${t}`);
  return e.split(t).join(n);
};
class A0 extends vn {
  constructor(t) {
    super(t);
    let n = Dn(this.vertexShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    n = Dn(n, "vUv = uv;", ""), n = Dn(n, "dir = normalize( dir );", "span = length( dir ) * resolution.y / linewidth; dir = normalize( dir );"), this.vertexShader = Dn(n, "gl_Position = clip;", "clip.z += ( position.y < 0.5 ? ndcStart.z - ndcEnd.z : ndcEnd.z - ndcStart.z ) / max( span, 1.0 ) * clip.w; gl_Position = clip; at = vec3( position.x, position.y < 0.5 ? position.y : position.y - 1.0 + span, 1.0 ) * clip.w;");
    let i = Dn(this.fragmentShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    i = Dn(i, "if ( abs( vUv.y ) > 1.0 ) {", "vec2 off = at.xy / at.z; off.y -= clamp( off.y, 0.0, span ); if ( dot( off, off ) > 1.0 && off.y != 0.0 ) discard; if ( false ) {"), this.fragmentShader = Dn(i, "vUv.", "at.");
  }
}
const wr = 256, J3 = wr * 8, of = /* @__PURE__ */ new WeakMap();
function eM(e) {
  const t = of.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (wr * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + wr * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return of.set(e, r), r;
}
function sf(e, t, { origin: n, direction: i }) {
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
function tM(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < J3 * 3) return re.prototype.raycast.call(this, e, t);
  const r = eM(n), s = new f1().copy(e.ray).applyMatrix4(new et().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!sf(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && sf(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * wr * 3, count: (l / 6 + 1 - c) * wr * 3 }, re.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Le = {
  stage: 15069435,
  part: 16732720,
  // What the part is shown with: a sage no part wears, so it never reads as something to print.
  context: 11055808,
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
}, Fi = () => qt() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Le.stage, gridMinor: Le.gridMinor, gridMajor: Le.gridMajor, gridBorder: Le.gridBorder }, nM = { fail: 0.4, warn: 0.38 }, iM = 0.62, rM = 25, T0 = (e, t) => e === "fail" ? t.fail : t.warn, nr = (e, t) => {
  const n = new kt();
  return n.setAttribute("position", new qe(new Float32Array(e), 3)), new Li(n, t);
};
function oM([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let h = s; h < i; h += s)
    (h % o === 0 ? l : a).push(h, -r, 0, h, r, 0, -h, -r, 0, -h, r, 0);
  for (let h = s; h < r; h += s)
    (h % o === 0 ? l : a).push(-i, h, 0, i, h, 0, -i, -h, 0, i, -h, 0);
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
  ], d = Fi(), f = new xe();
  return f.add(
    nr(a, new Wt({ color: d.gridMinor, toneMapped: !1 })),
    nr(l, new Wt({ color: d.gridMajor, toneMapped: !1 })),
    nr(u, new Wt({ color: d.gridBorder, toneMapped: !1 })),
    nr(c, new Wt({ color: Le.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function sM(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Fi(), a = new xe(), l = [new ge(o.gridMinor), new ge(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: h } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], x = y.map((w) => Fe.clamp((i - Math.hypot(p, w)) / (i - n), 0, 1));
      if (!(!x[0] && !x[1])) {
        f.push(p, y[0], 0, p, y[1], 0, y[0], p, 0, y[1], p, 0);
        for (const w of [...x, ...x]) h.push(d.r, d.g, d.b, w);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = nr(u, new Wt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new qe(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function aM(e) {
  const t = new xe(), n = new Ee({ color: Fi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new re(new Sr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function lM([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new re(new ts(n - e, i - t, s), new Ee({ color: Fi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const Xr = 1.2;
function cM(e) {
  const t = new re(
    new ts(1, Xr, Xr),
    new Ee({ color: Le.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Xr * 2, Xr / 2), t;
}
const C0 = (e) => {
  const t = e.getSize(new D());
  return Math.max(t.x, t.y, t.z) || 10;
}, af = [0.8, 0.64], qo = new D(0.7, -0.75, 0.6), E0 = new D(-0.375, -0.927, 0.364), uM = [0.84, 0.78];
function N0(e, t, n, i, r = E0, s = uM) {
  Rr(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const T of n) {
    if (!T.isMesh || !T.visible || T.name === "target") continue;
    const C = T.geometry.getAttribute("position"), N = Math.ceil(C.count / 600);
    for (let S = 0; S < C.count; S += N) o.push(T.localToWorld(new D().fromBufferAttribute(C, S)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((T) => new D().setFromMatrixColumn(e.matrixWorld, T)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], h = (T, C, N) => Math.max(...o.map((S) => N * S.dot(T) + C * S.dot(c))), [p, g, y, x] = [h(a, d, 1), h(a, d, -1), h(l, f, 1), h(l, f, -1)], w = (p - g) / 2, b = (y - x) / 2, k = Math.max((p + g) / 2 / d, (y + x) / 2 / f), M = i.getCenter(new D()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, w).addScaledVector(l, b).addScaledVector(c, M), e.position.copy(t.target).addScaledVector(c, k - M), t.update();
}
function Rr(e, t, n, i = qo) {
  const r = n.getCenter(new D()), s = C0(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new D().setFromMatrixColumn(e.matrixWorld, 0), l = new D().setFromMatrixColumn(e.matrixWorld, 1), c = new D().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new D();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const h = d.dot(c);
    u = Math.max(
      u,
      h + Math.abs(d.dot(a)) / (o * e.aspect * af[0]),
      h + Math.abs(d.dot(l)) / (o * af[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function dM(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function P0(e, t, n) {
  const i = C0(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function D0(e, t) {
  return e.updateMatrixWorld(), new g1().setFromProjectionMatrix(
    new et().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const fM = /^color-([0-9a-f]{6})-/, hM = /^piece-\d+-1$/, pM = /^hardware-(brass|steel|rubber|bulb)$/, Ir = (e) => pM.test(e), at = (e) => e === "context" || Ir(e);
function mM(e) {
  const t = fM.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const nl = (e) => e.userData.color, gM = 1.15, yM = (e) => new Q3().setPositions(S0(e, rM)), Ec = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, kl).l < 0.2, xM = 0.42;
function ko(e, t = xM) {
  const n = new ge(e);
  return Ec(n) ? n.lerp(new ge(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function wM(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: U3(l.geometry, l.userData.placed) };
  }), s = H3(r), o = new xe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const h = new Gt({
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
    f.attributes.color && (h.vertexColors = !0);
    const p = new re(f, h);
    p.raycast = tM;
    for (const y of [].concat(c.material)) y.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), c.userData.placed && (p.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (y) => {
      a.has(f) || a.set(f, yM(f)), p.add(new bt(a.get(f), new A0({ color: y, linewidth: gM, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Ir(u)) {
      const y = u === "hardware-bulb", x = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      h.color.setHex(x), h.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (h.transparent = !0, h.opacity = 0.45, h.depthWrite = !1, h.emissive.setHex(n.bulb), h.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(ko(x));
      const w = new re(
        f,
        new Ee({ color: x, transparent: !0, opacity: 0.35, depthFunc: Oh, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      w.renderOrder = 2, p.add(w);
    } else if (u === "context") {
      const y = bn(c);
      y?.color ? h.color.set(y.color) : h.color.setHex(n.context), y && (p.userData.look = y), !y || y.clear ? (h.transparent = !0, h.opacity = y ? il : AM) : p.castShadow = p.receiveShadow = !0, y?.clear && rl(p), y && !c.userData.sculpted && g(ko(h.color.getHex(), y.clear ? TM : CM)), h.side = Tt;
    } else {
      const y = s[l], x = mM(u) ?? (u === "text" ? n.text : hM.test(u) ? n.pieceAlt : y ?? n.part);
      p.userData.color = x, h.color.setHex(x), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(ko(x)), bn(c)?.clear && (p.userData.look = bn(c), h.transparent = !0, h.opacity = il, rl(p));
    }
  }
  return o;
}
const bM = 0.8, vM = ({ turn: e }) => new wt().setFromRotationMatrix(new et().set(e[0], e[1], e[2], 0, e[3], e[4], e[5], 0, e[6], e[7], e[8], 0, 0, 0, 0, 1)), lf = (e, t) => t?.from ? new D(e.x * Math.sign(t.from[0] * qo.x), e.y * Math.sign(t.from[1] * qo.y), e.z) : e;
function kM(e, { clear: t, patch: n }) {
  for (const s of t ? e.children : [])
    s.name === "context" && !bn(s) && (s.material.opacity = il, rl(s));
  if (!n) return;
  const i = new kt();
  i.setAttribute("position", new bl(n.points.flat(), 3)), i.setIndex(n.faces.flat());
  const r = new re(i, new Ee({ color: n.color, transparent: !0, opacity: n.share, depthWrite: !1, toneMapped: !1 }));
  r.name = "context", r.userData.place = !0, r.raycast = () => {
  }, e.add(r);
}
function MM(e, t) {
  const n = new De();
  for (const r of Qn(e)) n.expandByObject(r);
  if (n.isEmpty()) return t;
  const i = n.getSize(new D());
  return n.clone().expandByScalar(Math.max(i.x, i.y, i.z) * bM * 0.75).intersect(t);
}
const bn = (e) => e.userData.look, SM = (e) => e.children.some((t) => t.name === "context" && !!bn(t));
function cf(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !bn(s)?.clear);
  if (!i.length || i.length === n.length) return t;
  const r = (s) => {
    const o = [], a = new D();
    for (const l of s) {
      l.updateWorldMatrix(!0, !1);
      const { index: c, attributes: u } = l.geometry, d = c ? c.count : u.position.count;
      for (let f = 0; f < d; f++)
        l.localToWorld(a.fromBufferAttribute(u.position, c ? c.getX(f) : f)), o.push(a.x, a.y, a.z);
    }
    return o;
  };
  return new D(...X3(r(n.filter((s) => s.name !== "context" && !bn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const AM = 0.9, il = 0.4, TM = 0.3, CM = 0.25;
function rl(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const EM = 0.16;
function Zs(e, t) {
  for (const n of Qn(e)) {
    const { material: i } = n;
    i.transparent === t || bn(n)?.clear || (i.transparent = t, i.opacity = t ? EM : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Or = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !at(t.name));
function Nc(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Or(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function NM(e, t) {
  for (const n of Or(e)) n.visible = !t.includes(n.userData.piece.index);
}
const qn = (e, t) => Or(e).filter((n) => n.visible && n.userData.piece.index === t), PM = 0.06, DM = 0.25, Zr = 1e-3;
function LM(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new D();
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
const RM = (e, t) => e.lo[0] < t.hi[0] - Zr && t.lo[0] < e.hi[0] - Zr && e.lo[1] < t.hi[1] - Zr && t.lo[1] < e.hi[1] - Zr, uf = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function L0(e, t, n = [0, 0, 1]) {
  const i = Or(e), r = new D(...n).normalize(), s = new D().crossVectors(r, Math.abs(r.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), o = [s, new D().crossVectors(r, s), r], a = LM(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = PM * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [x, w]) => y.lo[2] - w.lo[2] || uf(w) - uf(y) || g - x
  ), h = /* @__PURE__ */ new Map();
  for (const [g, y] of f) {
    let x = 0;
    for (const [w, b] of h) {
      const k = a.get(w);
      RM(y, k) && (x = Math.max(x, k.hi[2] + b + d - y.lo[2]));
    }
    h.set(g, x);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, x = a.get(y), w = [0, 1].map((b) => ((x.lo[b] + x.hi[b]) / 2 - p[b]) * DM);
    g.position.copy(o[0]).multiplyScalar(w[0]).addScaledVector(o[1], w[1]).addScaledVector(r, h.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function df(e, t, n, i) {
  const s = t.intersectObjects(Qn(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const IM = 5592405, OM = 0.75;
function FM(e, t) {
  for (const n of Or(e)) {
    const i = !!t && n.userData.piece.part === t, r = n.userData.closed?.material;
    for (const s of [].concat(n.material, r ?? [])) s.emissive.setHex(i ? IM : 0);
    for (const s of n.children) s instanceof bt && s.material.color.copy(ko(nl(n), i ? OM : void 0));
  }
}
const Qn = (e) => e.children.filter((t) => t.isMesh && !at(t.name) && t.name !== "target");
function VM(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new De();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new De();
  for (const a of Qn(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new D()), s = new D(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new wt()) : new wt();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Ko(e, t = !1) {
  const n = new De(), i = new D();
  for (const r of Qn(e)) {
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
const ff = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: p1
};
function zM(e, t) {
  const n = new Ee({
    ...ff,
    clippingPlanes: [t],
    side: h1,
    stencilFail: ks,
    stencilZFail: ks,
    stencilZPass: ks
  }), i = new Ee({
    ...ff,
    clippingPlanes: [t],
    side: m1,
    stencilFail: Ms,
    stencilZFail: Ms,
    stencilZPass: Ms
  });
  return [n, i].map((r) => new re(e.geometry, r));
}
function $M(e, t, n, i) {
  const r = new kt();
  r.setAttribute("position", new qe(new Float32Array(e), 3));
  const s = new Ee({
    color: T0(t, i),
    transparent: !0,
    opacity: nM[t],
    side: Tt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new re(r, s);
}
function BM(e, t, n) {
  const i = new kt();
  i.setAttribute("position", new qe(new Float32Array(e), 3));
  const r = new Li(
    new vl(i, 1),
    new Wt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function jM(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new kt();
  o.setAttribute("position", new qe(new Float32Array(s), 3));
  const a = new xe(), l = new Li(o, new Wt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Li(
    o,
    new Wt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new re(new Xn(1, 12, 8), new Ee({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Qs = { color: Le.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function WM(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new re(new Xn(1, 12, 8), new Ee({ ...Qs, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new bt(new kn().setPositions(l), new vn({ ...Qs, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new kt();
  o.setAttribute("position", new qe(e.slice(), 3));
  const a = new re(o, new Ee({ ...Qs, opacity: s, side: Tt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function hf(e, t, n) {
  const i = new xe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new bt(new kn().setPositions(a), new vn({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, qt() ? 10135221 : 4871523, 1.75, 1), r(o, Le.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Yo(e[a].toArray(), "fail", n, Le));
  return i;
}
function _M(e, t, n, i) {
  const r = new xe();
  if (e.length === 0) return r;
  const s = new Xn(1, 12, 8), o = new Ee({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new re(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new kt();
    c.setAttribute("position", new qe(new Float32Array([...a, ...l]), 3));
    const u = new Li(
      c,
      new Wt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Yo(e, t, n, i) {
  const r = new Ee({ color: T0(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new re(new Xn(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const UM = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ce(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), UM(n.material));
  });
}
function ol(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : e.run && !at(t.name ?? "") ? e.pieces.indexOf(0) : -1;
}
function R0(e, t, n, i = new et()) {
  if ("axis" in e) {
    const r = new D(...e.origin);
    return i.makeRotationAxis(new D(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function HM(e, t) {
  const n = new et();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0 && at(i.name)) continue;
    const r = t ? ol(t.track, i) : -1;
    t && r >= 0 ? R0(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function gs(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function GM(e) {
  return e.run ? "s" : "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(gs) ? "mm" : "°";
}
function qM(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && gs(a)) {
    const l = a[0], c = a[a.length - 1], u = new D(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), h = new pt((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (h.length() > 2) return h.setLength(Math.max(48, h.length()));
  }
  return new pt(Math.min(260, s * 0.45), 0);
}
function KM(e, t) {
  const n = pf(e, t.children.filter((i) => !at(i.name)));
  return n.path.length ? n : pf(e, t.children);
}
function pf(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((h) => "axis" in e ? ol(e, h) >= 0 : ol(e, h) === o), l = a.flatMap((h) => {
      const p = h.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (y, x) => new D().fromBufferAttribute(p, x * g));
    });
    if (!l.length) continue;
    const c = l.reduce((h, p) => h.add(p), new D()).divideScalar(l.length), u = new D();
    if ("axis" in e) {
      const h = new D(...e.axis).normalize(), p = new D(...e.origin), g = (b) => b.clone().sub(p).addScaledVector(h, -b.clone().sub(p).dot(h)), y = Math.max(...l.map((b) => g(b).length()));
      let x = g(c);
      x.length() < y * 0.05 && (x = g(l.reduce((b, k) => g(k).length() > g(b).length() ? k : b)));
      const w = l.map((b) => b.clone().sub(p).dot(h));
      u.copy(p).addScaledVector(h, (Math.min(...w) + Math.max(...w)) / 2).addScaledVector(x.normalize(), y * 1.12);
    } else {
      const h = e.matrices[o], p = h[i === n ? 0 : n], g = new D(p[3] - h[i][3], p[7] - h[i][7], p[11] - h[i][11]);
      gs(h) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, x) => x.distanceTo(c) > y.distanceTo(c) ? x : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((h, p) => u.clone().applyMatrix4(R0(e, p, o))), f = d.reduce((h, p, g) => g ? h + p.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function YM(e, t, n, i) {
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
const XM = (e) => "matrices" in e && e.matrices.every(gs), Qr = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)).buffer, ZM = (e) => Array.prototype.reduce.call(e, (t, n) => Math.max(t, n), 0);
function QM(e) {
  const t = { points: new Float32Array(Qr(e.points)), faces: new Uint32Array(Qr(e.faces)), loads: e.loads.map((n) => ({ shift: new Float32Array(Qr(n.shift)), pull: new Float32Array(Qr(n.pull)) })), larger: 1, hardest: 1 };
  return I0([t]), t;
}
function I0(e) {
  let t = 0, n = 0, i = 0;
  for (const { points: a, loads: l } of e) {
    for (let c = 0; c < 3; c++) {
      let u = 1 / 0, d = -1 / 0;
      for (let f = c; f < a.length; f += 3)
        u = Math.min(u, a[f]), d = Math.max(d, a[f]);
      n = Math.max(n, d - u);
    }
    for (const { shift: c, pull: u } of l) {
      i = Math.max(i, ZM(u));
      for (let d = 0; d < c.length; d += 3) t = Math.max(t, Math.hypot(c[d], c[d + 1], c[d + 2]));
    }
  }
  const r = t > 0 ? n / 10 / t : 1, s = 10 ** Math.floor(Math.log10(Math.max(r, 1))), o = Math.min([5, 2, 1].map((a) => a * s).find((a) => a <= r) ?? 1, 1e3);
  for (const a of e)
    a.larger = o, a.hardest = i || 1;
}
const pi = 30, JM = (e) => (2 * e - 1) * pi + 1;
function e4(e) {
  const t = new kt();
  t.setAttribute("position", new qe(e.points.slice(), 3)), t.setAttribute("color", new qe(new Float32Array(e.points.length), 3)), t.setIndex(new qe(e.faces, 1));
  const n = new re(t, new Gt({ vertexColors: !0, roughness: 0.6, metalness: 0 }));
  return n.name = "bent", n.castShadow = n.receiveShadow = !0, n.raycast = () => {
  }, n;
}
const O0 = [Le.context, Le.warn, Le.fail].map((e) => new ge(e)), Q7 = `linear-gradient(90deg, ${O0.map((e) => `#${e.getHexString()}`).join(", ")})`;
function t4(e, { points: t, loads: n, larger: i, hardest: r }, s) {
  const { shift: o, pull: a } = n[Math.min(Math.floor(s / (2 * pi)), n.length - 1)], l = s % (2 * pi), c = (l <= pi ? l : 2 * pi - l) / pi, u = e.geometry.getAttribute("position"), d = e.geometry.getAttribute("color"), [f, h, p] = O0, g = new ge();
  for (let y = 0; y < a.length; y++) {
    for (let w = 0; w < 3; w++) u.array[3 * y + w] = t[3 * y + w] + c * i * o[3 * y + w];
    const x = Math.min(Math.max(c * a[y] / r, 0), 1);
    x < 0.5 ? g.lerpColors(f, h, x * 2) : g.lerpColors(h, p, x * 2 - 1), g.toArray(d.array, 3 * y);
  }
  u.needsUpdate = d.needsUpdate = !0, e.geometry.computeVertexNormals(), e.geometry.computeBoundingSphere();
}
const F0 = 5813488;
function n4(e) {
  const t = new Float32Array(Uint8Array.from(atob(e.rows), (o) => o.charCodeAt(0)).buffer), { corner: n, side: i, tall: r, wide: s } = e;
  return { corner: n, side: i, tall: r, wide: s, level: t.subarray(0, r * s), deep: t.subarray(r * s) };
}
function i4({ corner: e, side: t, tall: n, wide: i, level: r }) {
  const s = new Int32Array(r.length).fill(-1), o = [], a = [];
  r.forEach((u, d) => {
    Number.isNaN(u) || (s[d] = o.length / 3, o.push(e[0] + d % i * t, e[1] + Math.floor(d / i) * t, u));
  });
  for (let u = 0; u + 1 < n; u++)
    for (let d = 0; d + 1 < i; d++) {
      const [f, h, p, g] = [u * i + d, u * i + d + 1, (u + 1) * i + d + 1, (u + 1) * i + d].map((w) => s[w]), y = [f, h, p, g];
      if (y.some((w) => w < 0)) continue;
      const x = y.map((w) => o[3 * w + 2]);
      Math.max(...x) - Math.min(...x) > t || a.push(f, h, p, f, p, g);
    }
  const l = new kt();
  l.setAttribute("position", new qe(new Float32Array(o), 3)), l.setIndex(a), l.computeVertexNormals();
  const c = new re(l, new Gt({ color: F0, transparent: !0, opacity: 0.72, roughness: 0.15, metalness: 0, depthWrite: !1 }));
  return c.name = "water", c.raycast = () => {
  }, c;
}
function r4(e, { level: t, deep: n }, i) {
  const r = n.reduce((a, l) => l > a ? l : a, 0), s = e.geometry.getAttribute("position");
  let o = 0;
  t.forEach((a, l) => {
    Number.isNaN(a) || s.setZ(o++, a - Math.min((1 - i) * r, n[l] + 0.05));
  }), s.needsUpdate = !0;
}
function o4(e) {
  const t = Uint8Array.from(atob(e.rows), (l) => l.charCodeAt(0)), n = new Float32Array(t.buffer), i = e.things.length + e.pieces.length, r = e.bent && QM(e.bent), s = r ? JM(r.loads.length) : e.frames, o = e.pieces.map((l, c) => Array.from({ length: s }, (u, d) => {
    const f = (d * i + e.things.length + c) * 7;
    return new et().compose(new D(n[f], n[f + 1], n[f + 2]), new wt(n[f + 3], n[f + 4], n[f + 5], n[f + 6]), new D(1, 1, 1)).transpose().elements.slice(0, 12);
  })), a = Array.from({ length: s }, (l, c) => c / e.a_second);
  return {
    name: e.job,
    at: r || e.water ? a[s - 1] : 0,
    pieces: e.pieces,
    matrices: o,
    positions: a,
    states: a.map(() => "clear"),
    run: {
      job: e.job,
      goal: e.goal,
      which: e.which,
      count: e.count ?? void 0,
      average: e.average,
      things: e.things,
      rows: n,
      trail: e.trail,
      marks: e.marks,
      ...e.water ? { water: n4(e.water) } : null,
      ...r ? { bent: r } : null
    }
  };
}
function J7(e) {
  const t = e.map(o4);
  for (const n of new Set(t.map((i) => i.run.job))) I0(t.flatMap((i) => i.run.job === n && i.run.bent || []));
  return t;
}
const e8 = (e) => !!e.run && !e.run.water && !e.run.bent, s4 = (e) => e.run.things.length + e.pieces.length;
function V0(e, t, n) {
  const i = (t * s4(e) + n) * 7;
  return Number.isNaN(e.run.rows[i]) ? void 0 : i;
}
function a4(e, t = 12) {
  const { rows: n, things: i } = e.run;
  return i.slice(0, t).map((r, s) => e.positions.flatMap((o, a) => {
    const l = V0(e, a, s);
    return l === void 0 ? [] : [new D(n[l], n[l + 1], n[l + 2])];
  }));
}
function l4([e, t, n]) {
  return e === "ball" ? new Xn(t[0], 32, 20) : e === "cylinder" ? new Fh(t[0], t[0], t[1] * 2, 40).rotateX(Math.PI / 2) : e === "box" ? new ts(t[0] * 2, t[1] * 2, t[2] * 2) : new z1(n.map((i) => new D(...i)));
}
function c4(e, t) {
  const n = new xe(), i = new Gt({ color: t, roughness: 0.35, metalness: 0.1 });
  for (const r of e.run.things) {
    const s = new xe();
    for (const o of r.parts) {
      const a = new re(l4(o), i);
      a.position.set(...o[3]), a.quaternion.set(...o[4]), a.castShadow = a.receiveShadow = !0, a.raycast = () => {
      }, s.add(a);
    }
    n.add(s);
  }
  return e.run.water && (n.userData.water = i4(e.run.water)), n.userData.water && n.add(n.userData.water), e.run.bent && n.add(n.userData.bent = e4(e.run.bent)), n;
}
function mf(e, t, n) {
  const { rows: i } = t.run;
  e.userData.water && r4(e.userData.water, t.run.water, n / Math.max(t.positions.length - 1, 1)), e.userData.bent && t4(e.userData.bent, t.run.bent, n), e.children.slice(0, t.run.things.length).forEach((r, s) => {
    const o = V0(t, n, s);
    r.visible = o !== void 0, o !== void 0 && (r.position.set(i[o], i[o + 1], i[o + 2]), r.quaternion.set(i[o + 3], i[o + 4], i[o + 5], i[o + 6]));
  });
}
function u4({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = V({ handle: null, tag: null }), o = V(null), a = V(!1), [l, c] = z(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (w) => {
    s.current[x] = w, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = XM(t), h = ps(), p = GM(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(p === "mm" ? 1 : 0));
  return /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m(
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
        onPointerDown: (x) => {
          if (a.current = !1, x.button !== 0) return;
          const w = i()[n], b = x.currentTarget.offsetParent?.getBoundingClientRect();
          !w || !b || (x.currentTarget.setPointerCapture(x.pointerId), o.current = { id: x.pointerId, dx: w.x - (x.clientX - b.left), dy: w.y - (x.clientY - b.top), frame: n }, c(!0));
        },
        onPointerMove: (x) => {
          x.stopPropagation();
          const w = o.current, b = x.currentTarget.offsetParent?.getBoundingClientRect();
          if (!w || w.id !== x.pointerId || !b) return;
          const k = YM(i(), w.frame, x.clientX - b.left + w.dx, x.clientY - b.top + w.dy);
          k !== w.frame && (w.frame = k, a.current = !0, r(k));
        },
        onPointerUp: (x) => {
          a.current && x.stopPropagation(), u();
        },
        onWheel: (x) => x.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", x.nativeEvent)),
        onLostPointerCapture: u,
        onPointerCancel: u,
        children: /* @__PURE__ */ m("span", { className: "grid size-[18px] place-items-center rounded-full border border-panel-edge bg-ground text-ink-soft shadow-[var(--shadow-control)] transition-colors group-hover:border-ink group-hover:text-ink group-active:border-ink group-active:text-ink pointer-coarse:size-6", children: /* @__PURE__ */ m("svg", { width: "12", height: "12", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ m("path", { d: f ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) }) })
      }
    ),
    /* @__PURE__ */ m(
      "div",
      {
        ref: d("tag"),
        "aria-hidden": "true",
        "data-motion-at": t.name,
        hidden: !l && !g,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: p === "mm" ? h(y) : `${y}°`
      }
    )
  ] });
}
const Pc = 5e3, Js = 1e4, ea = /* @__PURE__ */ new WeakMap();
function Wi(e) {
  if (ea.has(e)) return ea.get(e);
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
  return ea.set(e, n), n;
}
function Vi(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const lt = (e, t) => new D(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function z0(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [y, x] = [p - n, g - i], w = y * y + x * x;
    r += y * y, s += y * x, o += x * x, a += y * w, l += x * w;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), h = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - u, g - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: h };
}
function d4(e) {
  const t = e.length / 9;
  if (t > Pc) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [M, T, C] = [lt(e, k * 3), lt(e, k * 3 + 1), lt(e, k * 3 + 2)], N = T.sub(M).cross(C.sub(M));
    r.push(N.length()), i = Math.max(i, r[k]), n.push(N.normalize());
  }
  const s = n.filter((k, M) => r[M] > i * 1e-3);
  let o = new D();
  for (const k of s) {
    const M = new D().crossVectors(s[0], k);
    M.lengthSq() > o.lengthSq() && (o = M);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((k) => Math.abs(k) > 1e-3) < 0 && o.negate(), s.some((k) => Math.abs(k.dot(o)) > 4e-3))) return null;
  const l = new D().crossVectors(o, Math.abs(o.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), c = new D().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const M = lt(e, k);
    u.push([M.dot(l), M.dot(c)]), d = Math.min(d, M.dot(o)), f = Math.max(f, M.dot(o));
  }
  const h = z0(u);
  if (!h || h.off > 5e-3 + h.r * 5e-4) return null;
  const p = [...new Set(u.map(([k, M]) => Math.round(Math.atan2(M - h.y, k - h.x) * 18e3 / Math.PI) / 100))].sort((k, M) => k - M);
  if (p.length < 4) return null;
  const g = p.map((k, M) => (p[(M + 1) % p.length] - k + 360) % 360 || 360).sort((k, M) => M - k), y = g[0] < 60 && g[0] < g[1] * 1.8, x = lt(e, 0).add(lt(e, 1)).add(lt(e, 2)).divideScalar(3), w = l.clone().multiplyScalar(h.x).addScaledVector(c, h.y), b = x.sub(w);
  return b.addScaledVector(o, -b.dot(o)), { axis: o, foot: w, radius: h.r, hollow: n[0].dot(b) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function zi(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Pc ? null : d4(Vi(e, t.faces[n]))), t.round.get(n);
}
const $0 = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, ht = (e) => [e.x, e.y, e.z], Rt = (e) => `${Math.round(e.x * Js)},${Math.round(e.y * Js)},${Math.round(e.z * Js)}`;
function B0(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [lt(e, n * 3), lt(e, n * 3 + 1), lt(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(Rt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function sl([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function f4(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const h of f) n.set(Rt(h), [...n.get(Rt(h)) ?? [], f]);
  const i = (f, h) => {
    const p = (n.get(Rt(f)) ?? []).filter((x) => x !== h);
    if (p.length !== 1) return null;
    const [g, y] = p[0];
    return Rt(g) === Rt(f) ? [g, y] : [y, g];
  }, r = ([f, h]) => h.clone().sub(f).normalize(), s = (f, h) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(h))))) * 180 / Math.PI, o = ([f, h]) => f.distanceTo(h), a = ([f, h]) => [h, f], l = [t, a(t)].some((f) => {
    const h = i(f[1], t);
    return !!h && s(f, h) > 0.3 && s(f, h) < 25 && o(h) < o(f) * 3 && o(f) < o(h) * 3;
  }), c = (f) => {
    const h = [];
    let p = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const x = (n.get(Rt(g[1])) ?? []).filter((k) => k !== p), w = i(g[1], p);
      if (!w || x[0] === t) break;
      const b = s(g, w);
      if (l ? b > 25 || o(w) > o(g) * 3 : b > 0.5) break;
      h.push(w[1]), p = x[0], g = w;
    }
    return h;
  }, u = c(t);
  return { points: l && u.length > 0 && Rt(u[u.length - 1]) === Rt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const mi = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...ht(e[n]), ...ht(t), ...ht(t)]) : [0, 1, 2].flatMap(() => ht(e[0]))), gf = (e) => e[0].distanceTo(e[e.length - 1]);
function br(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: ht(n.clone().applyMatrix4(e.matrix)), normal: ht(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (x) => ht(x.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: mi([n]) }), f = Wi(o);
  if (!f) return d();
  const h = f.of[t];
  if (h === void 0 || f.faces[h].length > Pc) return d();
  const p = Vi(o, f.faces[h]);
  if (r > 0) {
    let x = null;
    f.border.has(h) || f.border.set(h, B0(p));
    const w = f.border.get(h);
    for (const b of w) {
      const k = sl(b, n).distanceTo(n);
      k <= r && (!x || k < x.far) && (x = { line: b, far: k });
    }
    if (x) {
      const { points: b, curved: k } = f4(w, x.line), M = [b[0], b[b.length - 1]].find((U) => U.distanceTo(n) <= r), T = Rt(b[0]) === Rt(b[b.length - 1]);
      if (M && !T && gf(b) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(M) }, mesh: e, shape: mi([M]) };
      if (!k) return { feature: { ...c, kind: "edge", length: gf(b) }, mesh: e, shape: mi(b) };
      const [C, N, S] = [b[0], b[Math.floor(b.length / 3)], b[Math.floor(b.length * 2 / 3)]], A = N.clone().sub(C).cross(S.clone().sub(C)).normalize(), R = N.clone().sub(C).normalize(), O = new D().crossVectors(A, R), F = A.lengthSq() ? z0(b.map((U) => [U.dot(R), U.dot(O)])) : null, ee = b.every((U) => Math.abs(U.clone().sub(C).dot(A)) < 0.01), q = Math.max(...b.slice(1).map((U, j) => U.distanceTo(b[j]))), B = b.slice(1).reduce((U, j, H) => U + j.distanceTo(b[H]), 0);
      if (F && ee && F.off < 5e-3 + F.r * 5e-4) {
        const U = R.clone().multiplyScalar(F.x).addScaledVector(O, F.y).addScaledVector(A, C.dot(A)), j = F.r - Math.sqrt(Math.max(0, F.r ** 2 - (q / 2) ** 2));
        return {
          feature: { ...c, kind: T ? "rim" : "arc", across: F.r * 2, axis: ht(A.transformDirection(e.matrix)), center: u(U), slack: j },
          mesh: e,
          shape: mi(b)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: q / 8 }, mesh: e, shape: mi(b) };
    }
  }
  const g = zi(o, f, h);
  if (g) {
    const x = f.faces.flatMap((T, C) => {
      const N = zi(o, f, C);
      return N && $0(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
    }), b = Math.min(360, x.reduce((T, C) => T + C.other.turn, 0)) > 350, [k, M] = [Math.min(...x.map((T) => T.other.lo)), Math.max(...x.map((T) => T.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? b ? "hole" : "groove" : b ? "post" : "round",
        across: g.radius * 2,
        length: M - k,
        axis: ht(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + M) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: x.length > 1 ? Vi(o, x.flatMap((T) => f.faces[T.i])) : p
    };
  }
  let y = !0;
  for (let x = 0; y && x < p.length / 3; x++) y = Math.abs(lt(p, x).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: p };
}
function h4({ feature: e, mesh: t }) {
  const n = new D(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: mi([n]) };
}
function p4(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Wi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = zi(o.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const h = f < 0 ? d.hi : d.lo, p = (h - a.origin.dot(d.axis)) / f;
      if (p <= 0 || n && p >= n.far) return;
      a.at(p, new D()).sub(d.foot).addScaledVector(d.axis, -h).length() < d.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new D()).applyMatrix4(i.mesh.matrix.clone().invert()), s = br(i.mesh, i.triangle, r, new D(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: ht(e.direction.clone().negate()) } }, far: i.far } : null;
}
function m4(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Wi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : zi(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Vi(o.geometry, c.slice(0, 1)), h = lt(f, 0).add(lt(f, 1)).add(lt(f, 2)).divideScalar(3), p = br(o, c[0], h, new D(0, 0, 1), 0);
      a.faces.forEach((y, x) => {
        const w = zi(o.geometry, a, x);
        w && $0(d, w) && w.lo < d.hi - 0.01 && w.hi > d.lo + 0.01 && l.add(x);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const g4 = new D(), y4 = new D();
function x4(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (h) => Math.max(0, Math.min(1, h));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const h = r.dot(o);
    if (l < 1e-12) d = u(-h / a);
    else {
      const p = r.dot(s), g = a * l - p * p;
      d = g > 1e-12 ? u((p * c - h * l) / g) : 0, f = (p * d + c) / l, f < 0 ? (f = 0, d = u(-h / a)) : f > 1 && (f = 1, d = u((p - h) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(f).add(n)];
}
function yf(e, t, n) {
  const i = n.getNormal(new D());
  if (!i.lengthSq()) return null;
  const [r, s] = [g4.copy(e).sub(n.a).dot(i), y4.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function w4(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...x4(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [yf(i[l], i[(l + 1) % 3], t), yf(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new D()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new D()), l);
  return s;
}
function xf(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => lt(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Vh(r, s, o), lo: ht(a), hi: ht(l) };
  });
}
const wf = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function b4(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [xf(e.shape, e.mesh.matrix), xf(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: wf(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      wf(a, c) >= o.far ** 2 || (o = w4(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: ht(o.from), to: ht(o.to) };
}
function v4(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new D(...i.at).distanceTo(new D(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : b4(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new D(...i.axis);
    if (Math.abs(c.dot(new D(...r.axis))) > 0.9999) {
      const u = new D(...r.center).sub(new D(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const k4 = 20, M4 = 40, bf = 1.8, S4 = 60, ta = (e) => [e.x, e.y, e.z];
function vf(e, t, n, i) {
  const r = Wi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = zi(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Vi(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new D().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function A4(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new D(), new D(), new D()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Wi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((w, b) => w.fromBufferAttribute(u, c.getX(f * 3 + b)));
      const h = a.filter((w) => !o(w, r) && !o(w, s));
      if (h.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = vf(t, n, i, p), y = vf(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? k4 : M4) && h[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function T4(e, t, n, i, r, s) {
  const o = Wi(t.geometry);
  if (!o) return null;
  const a = (p, g, y, x = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: p, at: ta(g), normal: ta(r), shown: ta(g.clone().applyMatrix4(t.matrix)), tight: x }
  }), l = br(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, x] = [0, 3].map((k) => new D().fromArray(l.shape, g + k)), w = sl([y, x], i), b = w.distanceTo(i);
      (!p || b < p.far) && (p = { at: w, a: y, b: x, far: b });
    }
    if (p && A4(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = br(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = B0(Vi(t.geometry, u)), f = (p) => d.reduce((g, y) => Math.min(g, sl(y, p).distanceTo(p)), 1 / 0);
  if (f(i) >= bf) return a("hole", i.clone(), c);
  const h = Math.ceil(u.length / S4);
  for (let p = 0; p < u.length; p += h) {
    const [g, y, x] = [0, 3, 6].map((w) => new D().fromArray(c.shape, p * 9 + w));
    if (f(g.add(y).add(x).divideScalar(3)) >= bf) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function t8(e, t, n) {
  const i = new ba().setFromQuaternion(new wt().setFromUnitVectors(new D(0, 0, 1), new D(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const C4 = 2;
function E4(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new D(), new D(), new D()];
  for (const f of e) {
    f.updateMatrix();
    const h = f.geometry.getAttribute("position"), p = f.geometry.index, g = p ? p.count : h.count;
    for (let y = 0; y < g; y += 3) {
      let x = 0;
      for (let w = 0; w < 3; w++) {
        const b = l[w].fromBufferAttribute(h, p ? p.getX(y + w) : y + w).applyMatrix4(f.matrix).dot(r) - o;
        if (b > 0.02) return null;
        b > -0.02 && x++;
      }
      if (x === 3) for (const w of l) a.push(w.x, w.y, w.z);
    }
  }
  if (N4(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new D(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function N4(e, t) {
  if (!e.length) return !0;
  const n = new D().crossVectors(t, Math.abs(t.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), i = new D().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new D(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < C4) return !0;
  }
  return !1;
}
function kf(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function P4(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
  function l(f, h) {
    (f.x !== h.x || f.y !== h.y) && t.pan(h.x - f.x, h.y - f.y);
    const p = h.span / f.span;
    p > 0 && Number.isFinite(p) && p !== 1 && t.pinchAt(h.x, h.y, p);
  }
  function c(f) {
    const { start: h, points: p } = f.detail;
    if (!p) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!h && !a) return;
    const [g, y] = p.map(([w, b]) => ({ clientX: w * innerWidth, clientY: b * innerHeight }));
    if (h) {
      if (![g, y].every((w) => document.elementFromPoint(w.clientX, w.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const x = kf(g, y);
    a && !h && l(a, x), a = x;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(f) {
    if (!t.enabled || t.hasTouchPair()) return;
    const h = f.targetTouches;
    if (h.length !== 2) {
      s = null;
      return;
    }
    f.preventDefault(), n();
    const p = kf(h[0], h[1]);
    s && f.type === "touchmove" && l(s, p), s = p;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: h, clientY: p, scale: g } = f, y = { x: h, y: p, span: g };
    f.type === "gesturechange" && o && !s && l(o, y), o = f.type === "gestureend" ? null : y;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
const Mf = 0.22;
class D4 extends $1 {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = Mf;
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
  /** Before the update of a frame that comes this many ms after the last. Three takes the same share of the coast in each
   * frame, so on a screen with 120 of them it would last half as long. */
  settle(t) {
    this.dampingFactor = 1 - (1 - Mf) ** (t * 60 / 1e3);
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
const Sf = 0.9, Af = 2.4, L4 = 1.6, R4 = 1.5, Tf = 300, I4 = 1e3, gi = [], O4 = [0, 0, 0, 0, 0, 0], j0 = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let ft = null, Dc = -1 / 0, Cf = 0, W0 = -1 / 0;
const Lc = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return gi.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, Rc = () => performance.now() - W0 < I4 || !!document.querySelector("dialog[open], [aria-modal='true']");
function Ef(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (W0 = performance.now());
}
function n8({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Cf;
  Cf = t, e.some((s) => s) && (Dc = performance.now());
  const r = Lc();
  if (!r || Rc()) {
    ft = null;
    return;
  }
  ft = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** R4 * n), steps: j0, at: performance.now() } : null, ft && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function i8(e, t = 1) {
  Dc = performance.now();
  const n = Lc();
  if (!n || Rc()) return;
  const i = (s) => (ft?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  ft = { axes: O4, steps: r, at: performance.now() }, n.wake();
}
function F4(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  gi.length || window.addEventListener("keydown", Ef, !0), gi.push(i);
  const s = (o) => {
    performance.now() - Dc > Tf || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!ft && !r) return !1;
      const o = performance.now();
      if (ft && (o - ft.at > Tf || Rc()) && (ft = null), !ft || !t.enabled || Lc() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: h } = ft;
      ft = { ...ft, steps: j0 };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Sf * a + h.right) * p,
        (u * Sf * a + h.sink) * p,
        -(f * Af * a + h.twist),
        d * Af * a + h.tip,
        Math.exp(c * L4 * a + h.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), gi.splice(gi.indexOf(i), 1), !gi.length && (window.removeEventListener("keydown", Ef, !0), ft = null);
    }
  };
}
const hn = 8;
function V4(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (h) => Math.max(hn, Math.min(h, n.width - hn - t.width)), a = e.top - s - hn, l = n.height - e.bottom - s - hn, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(hn, n.height - e.top + s) } : { top: Math.max(hn, e.bottom + s) },
    maxWidth: n.width - 2 * hn,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * hn))
  };
}
function _0(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  st(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, h] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), p = V4(
        u,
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
        maxWidth: g(Math.min(f, p.maxWidth)),
        maxHeight: g(Math.min(h, p.maxHeight))
      });
    }, l = (c) => {
      e.current?.contains(c.target) || a();
    };
    return a(), window.addEventListener("resize", a), window.addEventListener("scroll", l, !0), () => {
      window.removeEventListener("resize", a), window.removeEventListener("scroll", l, !0);
    };
  }, [e, t, n, i, r, s, o]);
}
const z4 = ye.out;
function Ic({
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
  filter: h
}) {
  const [p, g] = z(!1), [y, x] = z(""), w = V(null), b = V(null), k = V(null), M = Ct(), T = V(f);
  T.current = f, $(() => {
    T.current?.(p), p || x("");
  }, [p]);
  const C = y.trim().toLowerCase(), N = C ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(C)) : t;
  return _0(b, k, p, { align: n, above: i, gap: r }), st(() => {
    const S = b.current, A = p && h ? S?.querySelector("[aria-checked=true]") : null;
    S && A && A.offsetTop + 3 * A.offsetHeight > S.clientHeight && (S.scrollTop = A.offsetTop - (S.clientHeight - A.offsetHeight) / 2);
  }, [p]), $(() => {
    if (!p) return;
    const S = (R) => {
      const O = R.target;
      !w.current?.contains(O) && !b.current?.contains(O) && g(!1);
    }, A = (R) => {
      R.key === "Escape" && (R.preventDefault(), g(!1), k.current?.focus());
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", A);
    };
  }, [p]), /* @__PURE__ */ E("div", { ref: w, className: K("relative", s), children: [
    /* @__PURE__ */ m(
      "button",
      {
        ref: k,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": M,
        disabled: u,
        onClick: (S) => {
          S.preventDefault(), S.stopPropagation(), g((A) => !A);
        },
        onKeyDown: (S) => {
          if ((S.key !== "Escape" || p) && S.stopPropagation(), S.key === "Escape" && g(!1), S.key === "Tab" && !S.shiftKey && p) {
            const A = Nf(b.current)[0];
            if (!A) return;
            S.preventDefault(), A.focus({ preventScroll: !0 });
          }
        },
        className: K(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ m(ie, { name: "dots" })
      }
    ),
    G0(
      /* @__PURE__ */ m(ut, { children: p ? /* @__PURE__ */ E(
        H0,
        {
          id: M,
          ref: b,
          onKeyDown: (S) => {
            const A = Nf(b.current);
            if (S.key === "ArrowDown" || S.key === "ArrowUp") {
              S.preventDefault();
              const R = A.indexOf(document.activeElement);
              return A[(R + (S.key === "ArrowDown" ? 1 : -1) + A.length) % A.length]?.focus();
            }
            S.key === "Tab" && document.activeElement === (S.shiftKey ? A[0] : A[A.length - 1]) && (k.current?.focus({ preventScroll: !0 }), S.shiftKey ? S.preventDefault() : g(!1));
          },
          className: K(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            h ? /* @__PURE__ */ E("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ m(ie, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ m(
                "input",
                {
                  ref: $4,
                  value: y,
                  onChange: (S) => x(S.target.value),
                  onKeyDown: (S) => {
                    const A = C && N.find((R) => !R.disabled);
                    S.key === "Enter" && A && (A.onSelect(), g(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && N.length === 0 ? /* @__PURE__ */ m("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ m(
              al,
              {
                items: N,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ m("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ m(
              al,
              {
                items: c,
                onPick: (S) => {
                  S.onSelect(), g(!1);
                }
              }
            ) }) : null,
            l ? /* @__PURE__ */ m("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: l }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function U0() {
  const [e, t] = z(null), [n, i] = z(), r = V(null), s = Ct();
  st(() => {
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
    }, c = (d) => {
      d.key === "Escape" && (d.preventDefault(), t(null));
    }, u = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", u), window.addEventListener("scroll", u, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", u), window.removeEventListener("scroll", u, !0);
    };
  }, [e]);
  const o = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = G0(
    /* @__PURE__ */ m(ut, { children: e ? /* @__PURE__ */ m(
      H0,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ m(
          al,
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
function al({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ m(Y, { children: e.map((i, r) => /* @__PURE__ */ E(xl, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ E(Y, { children: [
      r > 0 ? /* @__PURE__ */ m("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ m("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ E(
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
        className: K(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ m("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ m(ie, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ m(ie, { name: i.icon }) : null,
          /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ m("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function H0({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = p2();
  return /* @__PURE__ */ m(
    X.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: J.tick, ease: z4 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function $4(e) {
  e?.focus({ preventScroll: !0 });
}
const Nf = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function G0(e) {
  return typeof document < "u" ? Tl(e, document.body) : e;
}
const Je = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, q0 = Object.keys(Je);
function ai(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Je[e].map((d, f) => d + a * n[f] + l * i[f]), u = q0.filter((d) => Je[d].some((f, h) => f && f === c[h])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const B4 = [
  ai("Front", "rotateY(0deg)", Je.Right, Je.Top),
  ai("Right", "rotateY(90deg)", Je.Back, Je.Top),
  ai("Back", "rotateY(180deg)", Je.Left, Je.Top),
  ai("Left", "rotateY(-90deg)", Je.Front, Je.Top),
  ai("Top", "rotateX(90deg)", Je.Right, Je.Back),
  ai("Bottom", "rotateX(-90deg)", Je.Right, Je.Front)
];
function j4(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function W4({ onSave: e, onClose: t }) {
  const [n, i] = z(""), [r, s] = z(!1), [o, a] = z(null);
  return /* @__PURE__ */ E(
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
        /* @__PURE__ */ m("label", { htmlFor: "view-name", className: "text-caption text-muted", children: "Name this view" }),
        /* @__PURE__ */ m(
          "input",
          {
            id: "view-name",
            ref: _4,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ m("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ E("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ m(Be, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ m(Be, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const _4 = (e) => e?.focus({ preventScroll: !0 });
function U4({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = z(""), [c, u] = z(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ E(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ m("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ m("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: B4.map(({ name: f, rotation: h, cells: p }) => /* @__PURE__ */ m(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${h} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: y, center: x }) => /* @__PURE__ */ m(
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
                children: x && /* @__PURE__ */ m("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: f })
              },
              g
            ))
          },
          f
        )) }) }),
        /* @__PURE__ */ E("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ m("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ m(
            Ic,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ m(ie, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...q0.map((f, h) => ({ label: f, separated: h === 0 && (n.length > 0 || !!s), onSelect: () => t(Je[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ m(W4, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const H4 = (e, t) => Math.min(e / 5, t / 110);
function G4(e, t, n) {
  const i = e.diameter / 2, r = H4(i, n);
  return [-1, 1].map((s) => {
    const o = new D().setComponent(e.axis, s), a = new re(
      new y1(i - r / 2, i + r / 2, 96),
      new Ee({
        toneMapped: !1,
        color: 1517367,
        side: Tt,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(o, e.depth / 2), a.quaternion.setFromUnitVectors(new D(0, 0, 1), o), a;
  });
}
const Ot = 6, vr = 30, K0 = (e, t) => {
  const n = (r, s, o) => ((r[2] - r[0]) * (o - r[1]) - (r[3] - r[1]) * (s - r[0])) / (Math.hypot(r[2] - r[0], r[3] - r[1]) || 1), i = (r, s) => {
    const [o, a] = [n(r, s[0], s[1]), n(r, s[2], s[3])];
    return o * a < 0 && Math.min(Math.abs(o), Math.abs(a)) > 0.01;
  };
  return i(e, t) && i(t, e);
};
function q4(e, t, n, i) {
  const r = [];
  e.forEach((l, c) => {
    let u = { sum: l, n: 1, size: t[c] };
    for (let d = r.at(-1); d && d.sum / d.n + d.size > u.sum / u.n; d = r.at(-1))
      r.pop(), u = { sum: d.sum + u.sum - u.n * d.size, n: d.n + u.n, size: d.size + u.size };
    r.push(u);
  });
  const s = [];
  for (const { sum: l, n: c } of r) {
    let u = l / c;
    for (let d = 0; d < c; d++) u += t[s.push(u) - 1];
  }
  let o = i;
  for (let l = s.length - 1; l >= 0; l--) o = s[l] = Math.min(s[l], o - t[l]);
  let a = n;
  for (let l = 0; l < s.length; l++) a = (s[l] = Math.max(s[l], a)) + t[l];
  return s;
}
function K4(e, t, n, i, r) {
  const s = (M) => t[M].filter((T) => e.has(T)), o = { [-1]: s(-1), 1: s(1) }, a = /* @__PURE__ */ new Set([...o[-1], ...o[1]]), l = (i + r) / 2, c = (M) => e.get(M).at[0], u = /* @__PURE__ */ new Map();
  for (const M of e.keys()) a.has(M) || u.set(M, c(M) < l ? -1 : 1);
  const d = [...u.keys()];
  for (; ; ) {
    const M = (N) => o[N].length + d.filter((S) => u.get(S) === N).length, T = M(-1) > M(1) ? -1 : 1, C = d.filter((N) => u.get(N) === T).sort((N, S) => Math.abs(c(N) - l) - Math.abs(c(S) - l))[0];
    if (C === void 0 || M(T) - M(-T) <= Math.max(3, e.size / 4)) break;
    u.set(C, -T);
  }
  for (const M of d) {
    const T = o[u.get(M)], C = T.findIndex((N) => e.get(N).at[1] > e.get(M).at[1]);
    T.splice(C < 0 ? T.length : C, 0, M);
  }
  const f = (M) => Math.max(0, ...o[M].map((T) => e.get(T).wide)), h = (M) => M < 0 ? Math.max(i - vr, n.left + f(-1) + Ot) : Math.min(r + vr, n.right - f(1) - Ot), p = (M) => M > 0 && n.card && h(1) + Ot + f(1) > n.card[0] ? n.card[1] : n.bottom;
  for (const M of [-1, 1])
    for (; o[M].reduce((T, C) => T + e.get(C).tall, 0) > p(M) - n.top; ) {
      const T = o[M].reduce((C, N) => e.get(N).seen < e.get(C).seen ? N : C);
      o[M].splice(o[M].indexOf(T), 1);
    }
  const g = { [-1]: h(-1), 1: h(1) }, y = /* @__PURE__ */ new Map(), x = (M) => {
    const T = o[M].map((C) => e.get(C));
    q4(T.map((C) => C.at[1] - C.tall / 2), T.map((C) => C.tall), n.top, p(M)).forEach((C, N) => y.set(o[M][N], C));
  };
  x(-1), x(1);
  const w = (M, T) => [g[T], y.get(M) + e.get(M).tall / 2, ...e.get(M).at], b = () => {
    for (const M of [-1, 1]) for (let T = 0; T < o[M].length; T++)
      for (const C of M < 0 ? [-1, 1] : [1]) for (let N = M === C ? T + 1 : 0; N < o[C].length; N++)
        if (K0(w(o[M][T], M), w(o[C][N], C))) return [M, T, C, N];
    return null;
  }, k = /* @__PURE__ */ new Set();
  for (let M = 0; M < 400; M++) {
    const T = b();
    if (!T) break;
    const [C, N, S, A] = T, [R, O] = [o[C][N], o[S][A]];
    o[C][N] = O, o[S][A] = R, k.add(R), k.add(O), x(C), x(S);
  }
  return { order: o, tops: y, ends: g, traded: k };
}
const Y4 = 12, Fr = 16, Y0 = 8, ys = `500 ${Y4}px "Instrument Sans", system-ui, sans-serif`, X4 = 168, li = 3, ir = 180, Z4 = 120, Q4 = (e) => e.replace(/\s*\([^)]*\)/g, "").split(/,\s/)[0].trim();
let Yi;
function ll(e) {
  return Yi === void 0 && (Yi = document.createElement("canvas").getContext("2d")), Yi ? (Yi.font = ys, Yi.measureText(e).width) : e.length * 6;
}
function J4(e) {
  if (ll(e) <= X4) return [e];
  const t = e.split(" "), n = t.slice(1).map((r, s) => [t.slice(0, s + 1).join(" "), t.slice(s + 1).join(" ")]), i = (r) => Math.max(...r.map(ll));
  return n.reduce((r, s) => i(s) < i(r) ? s : r, [e]);
}
function e6(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const { part: i, index: r } of Nc(e)) {
    const s = qn(e, r);
    if (!s.length) continue;
    const o = s.flatMap((c) => c.userData.placed ?? []), a = o.find((c) => c.called)?.called, l = i ? t(i) : a ? Q4(a) : o.find((c) => c.name)?.name;
    l && n.set(l, [...n.get(l) ?? [], r]);
  }
  return n;
}
const t6 = (e, t) => (1 - Math.min(1, Math.max(0, t - e) / ir)) ** 3;
class X0 {
  constructor(t, n, i = !1, r = i) {
    this.still = i, this.calm = r, this.order = { [-1]: [], 1: [] }, this.slide = { [-1]: { since: -1 / 0, off: /* @__PURE__ */ new Map() }, 1: { since: -1 / 0, off: /* @__PURE__ */ new Map() } }, this.shown = /* @__PURE__ */ new Map(), this.middle = new D(), this.reach = 0, this.map = new Ml(1, 1, { minFilter: Po, magFilter: Po }), this.copies = new Ri(), this.rows = [], this.busy = !1, this.drawn = -1 / 0, this.kinds = [...e6(t, n)].map(([s, o]) => {
      const a = J4(o.length > 1 ? `${s} × ${o.length}` : s);
      return { lines: a, wide: Math.max(...a.map(ll)), pieces: o, spot: null, seen: 0, came: -1 / 0, jumped: !1, lined: -1 / 0 };
    }), this.meshes = Nc(t).flatMap(({ index: s }) => qn(t, s));
    for (const s of this.meshes) {
      const o = s.userData.piece.index + 1, a = new re(s.geometry, new Ee({ color: new ge().setRGB((o & 255) / 255, (o >> 8) / 255, 0), toneMapped: !1 }));
      a.matrixAutoUpdate = !1, a.userData.of = s, this.copies.add(a);
    }
    this.measure();
  }
  /** The widest name, for the room the camera leaves. */
  get wide() {
    return Math.max(0, ...this.kinds.map((t) => t.wide));
  }
  /** How high the fuller column gets at most. */
  get tall() {
    return this.kinds.reduce((t, n) => t + na(n), 0) * 0.6;
  }
  /** The round room the pieces take as the view goes around them, so the columns stand still meanwhile. Again whenever the pieces moved. */
  measure() {
    const t = new De();
    for (const i of this.meshes) t.expandByObject(i);
    t.getCenter(this.middle), this.reach = 0;
    const n = new D();
    for (const i of this.meshes) {
      const r = i.geometry.getAttribute("position");
      for (let s = 0; s < r.count; s += Math.ceil(r.count / 60))
        i.localToWorld(n.fromBufferAttribute(r, s)), this.reach = Math.max(this.reach, Math.hypot(n.x - this.middle.x, n.y - this.middle.y));
    }
  }
  /** Whether it is time to look again which piece is where. */
  due(t) {
    return !this.busy && t - this.drawn > Z4;
  }
  /** Draws which piece is where, and has each line end on a spot that can be seen. Says whether one moved. At once, it waits for the graphics chip. */
  look(t, n, i, r, s) {
    this.drawn = s;
    const [o, a] = [Math.ceil(i / li), Math.ceil(r / li)];
    this.map.setSize(o, a);
    for (const d of this.copies.children) d.matrix.copy(d.userData.of.matrixWorld);
    const l = { color: t.getClearColor(new ge()), alpha: t.getClearAlpha(), shadow: t.shadowMap.needsUpdate };
    t.setRenderTarget(this.map), t.setClearColor(0, 0), t.clear(), t.render(this.copies, n), t.setRenderTarget(null), t.setClearColor(l.color, l.alpha), t.shadowMap.needsUpdate = l.shadow;
    const c = n.clone(), u = new Uint8Array(o * a * 4);
    return this.still ? (t.readRenderTargetPixels(this.map, 0, 0, o, a, u), this.choose(u, o, a, c)) : (this.busy = !0, t.readRenderTargetPixelsAsync(this.map, 0, 0, o, a, u).then(() => this.choose(u, o, a, c), () => !1).finally(() => this.busy = !1));
  }
  /** Looks for every spot anew, now that each name has its side. */
  lean() {
    for (const t of this.kinds) t.spot = null;
  }
  choose(t, n, i, r) {
    const s = (h, p) => (h < 0 || p < 0 || h >= n || p >= i ? 0 : t[(p * n + h) * 4] + t[(p * n + h) * 4 + 1] * 256) - 1;
    this.rows = Array.from({ length: i }, () => [n, -1]);
    const o = /* @__PURE__ */ new Map();
    let [a, l] = [n, 0];
    for (let h = 0; h < i; h++) for (let p = 0; p < n; p++) {
      const g = s(p, h);
      if (g < 0) continue;
      const y = this.rows[i - 1 - h];
      y[0] = Math.min(y[0], p), y[1] = Math.max(y[1], p);
      let x = o.get(g);
      x || o.set(g, x = { n: 0, x: 0, y: 0, from: n, to: 0 }), x.n++, x.x += p, x.y += h, x.from = Math.min(x.from, p), x.to = Math.max(x.to, p), a = Math.min(a, p), l = Math.max(l, p);
    }
    const c = (a + l) / 2, u = new D(), d = /* @__PURE__ */ new Map();
    for (const h of this.kinds) {
      const p = h.pieces.filter((T) => o.has(T));
      if (h.seen = p.reduce((T, C) => T + o.get(C).n, 0), !p.length) continue;
      if (h.spot) {
        h.spot.mesh.localToWorld(u.copy(h.spot.at)).project(r);
        const [T, C] = [Math.floor((u.x + 1) / 2 * n), Math.floor((u.y + 1) / 2 * i)];
        if ([-1, 0, 1].some((N) => [-1, 0, 1].some((S) => s(T + N, C + S) === h.spot.piece))) continue;
      }
      const g = Math.max(...p.map((T) => o.get(T).n)) * 0.45, y = (T) => o.get(T).x / o.get(T).n, x = (T) => h.side ? h.side * (y(T) - c) : Math.abs(y(T) - c), w = p.filter((T) => o.get(T).n >= g).reduce((T, C) => x(C) > x(T) ? C : T), b = o.get(w), k = (h.side ?? (y(w) < c ? -1 : 1)) < 0 ? b.from : b.to, M = [0.5, 0.75, 0.25, 0].map((T) => ({ cx: y(w) + (k - y(w)) * T, cy: b.y / b.n, best: 1 / 0, x: 0, y: 0 }));
      d.set(w, { kind: h, tries: M });
    }
    if (!d.size) return !1;
    for (let h = 0; h < i; h++) for (let p = 0; p < n; p++) {
      const g = s(p, h), y = d.get(g);
      if (!y) continue;
      let x = 0;
      for (const w of [1, 2, 4, 7]) x += +(s(p + w, h) === g) + +(s(p - w, h) === g) + +(s(p, h + w) === g) + +(s(p, h - w) === g);
      for (const w of y.tries) {
        const b = Math.hypot(p - w.cx, h - w.cy) + (16 - x) * 5;
        b < w.best && Object.assign(w, { best: b, x: p, y: h });
      }
    }
    const f = new zh();
    for (const [h, { kind: p, tries: g }] of d) {
      const y = this.meshes.filter((C) => C.userData.piece.index === h), x = g.flatMap(({ x: C, y: N }) => (f.setFromCamera(new pt((C + 0.5) / n * 2 - 1, (N + 0.5) / i * 2 - 1), r), f.intersectObjects(y, !1).slice(0, 1))), w = Math.min(...x.map((C) => C.distance)), b = new De();
      for (const C of y) b.expandByObject(C);
      const k = x.find((C) => C.distance <= w + b.getSize(u).length() / 4);
      if (!k) continue;
      const M = k.object, T = M.worldToLocal(k.point.clone());
      p.jumped = !!p.spot, p.spot = { mesh: M, at: T, piece: h };
    }
    return !0;
  }
  /** Where every name and its line are in this frame. `reach` is the design's own left and right edge, in a picture that nobody turns. */
  place(t, n, i, r, s, o) {
    const a = new D(), l = /* @__PURE__ */ new Map();
    for (const M of this.kinds) {
      if (!M.spot || !M.seen) continue;
      M.spot.mesh.localToWorld(a.copy(M.spot.at)).project(t);
      const T = [(a.x + 1) / 2 * n, (1 - a.y) / 2 * i];
      a.z > 1 || T[0] < r.left || T[0] > r.right || T[1] < r.top || T[1] > r.bottom || l.set(M, { at: T, wide: M.wide, tall: na(M), seen: M.seen });
    }
    const c = (this.middle.clone().project(t).x + 1) / 2 * n, u = t.position.distanceTo(this.middle), d = this.reach / Math.sqrt(Math.max(u * u - this.reach ** 2, 1)) * t.projectionMatrix.elements[0] * n / 2, [f, h] = o ?? [c - d, c + d], p = this.order, { order: g, tops: y, ends: x, traded: w } = K4(l, p, r, f, h);
    this.order = g;
    const b = [], k = /* @__PURE__ */ new Map();
    for (const M of [-1, 1]) {
      const T = this.slide[M];
      let C = !1;
      for (const S of g[M])
        S.jumped && (C = !0, S.lined = s), S.jumped = !1;
      if (C || p[M].length !== g[M].length || p[M].some((S, A) => S !== g[M][A])) {
        T.since = s, T.off = /* @__PURE__ */ new Map();
        for (const S of g[M]) {
          const A = this.shown.get(S);
          A === void 0 || S.side !== M || w.has(S) ? S.came = s : T.off.set(S, A - y.get(S));
        }
      }
      const N = this.calm ? 0 : t6(T.since, s);
      for (const S of g[M]) {
        S.side = M;
        const A = y.get(S) + (T.off.get(S) ?? 0) * N;
        if (k.set(S, A), !this.still && this.covers(x[M], M, S, A)) {
          S.came = s;
          continue;
        }
        const R = (O) => this.calm ? 1 : Math.min(1, Math.max(0, (s - O) / ir * 2 - 1));
        b.push({ kind: S, lines: S.lines, wide: S.wide, side: M, x: x[M], y: A + Y0 / 2, at: l.get(S).at, alpha: R(S.came), line: R(S.lined) });
      }
    }
    if (this.shown = k, !this.calm && [-1, 1].some((M) => s - this.slide[M].since < ir)) {
      const M = (T) => [T.x, xs(T), ...T.at];
      b.forEach((T, C) => {
        b.slice(0, C).some((N) => N.line && K0(M(T), M(N))) && (T.kind.lined = s, T.line = 0);
      });
    }
    return b;
  }
  covers(t, n, i, r) {
    const [s, o] = n < 0 ? [t - Ot - i.wide, t] : [t, t + Ot + i.wide];
    return this.rows.slice(Math.max(0, Math.floor(r / li)), Math.max(0, Math.ceil((r + na(i)) / li))).some(([a, l]) => a * li < o && l * li > s);
  }
  /** Whether something still fades in or makes room. */
  moving(t) {
    return [-1, 1].some((n) => t - this.slide[n].since < ir || this.order[n].some((i) => t - Math.max(i.came, i.lined) < ir));
  }
  dispose() {
    this.map.dispose();
    for (const t of this.copies.children) t.material.dispose();
  }
}
const na = (e) => e.lines.length * Fr + Y0, xs = ({ y: e, lines: t }) => e + t.length * Fr / 2, Oc = 12, n6 = "http://www.w3.org/2000/svg", pn = (e, t) => {
  const n = document.createElementNS(n6, e);
  for (const [i, r] of Object.entries(t)) n.setAttribute(i, r);
  return n;
}, Pf = (e, t) => {
  for (const n in t) e.setAttribute(n, t[n].toFixed(2));
};
class i6 {
  constructor(t) {
    this.svg = pn("svg", { class: "chrome pointer-events-none absolute inset-0 z-10 size-full text-ink", "data-piece-names": "" }), this.rows = /* @__PURE__ */ new Map(), this.svg.style.font = ys, t.append(this.svg);
  }
  draw(t, n) {
    if (!t.length && !this.rows.size) return;
    this.svg.style.opacity = String(n);
    const i = new Set(this.rows.keys());
    for (const r of t) {
      const { lines: s, side: o, x: a, y: l, at: c } = r, u = s.join(" ");
      i.delete(u);
      let d = this.rows.get(u);
      if (!d) {
        const f = pn("text", { fill: "currentColor" });
        s.forEach((h, p) => f.append(Object.assign(pn("tspan", { x: "0", y: String(Oc + p * Fr) }), { textContent: h }))), d = {
          all: pn("g", {}),
          way: pn("g", {}),
          lines: [pn("line", { class: "stroke-stage", "stroke-width": "2.75" }), pn("line", { stroke: "currentColor" })],
          dot: pn("circle", { class: "stroke-stage", r: "3", fill: "currentColor" }),
          text: f
        }, d.way.append(...d.lines, d.dot), d.all.append(d.way, f), this.svg.append(d.all), this.rows.set(u, d);
      }
      d.all.style.opacity = String(r.alpha), d.way.style.opacity = String(r.line), d.text.setAttribute("text-anchor", o < 0 ? "end" : "start"), d.text.setAttribute("transform", `translate(${(a + o * Ot).toFixed(2)} ${l.toFixed(2)})`);
      for (const f of d.lines) Pf(f, { x1: a, y1: xs(r), x2: c[0], y2: c[1] });
      Pf(d.dot, { cx: c[0], cy: c[1] });
    }
    for (const r of i)
      this.rows.get(r).all.remove(), this.rows.delete(r);
  }
  remove() {
    this.svg.remove();
  }
}
const r6 = 4e3, $t = 32, [o6, s6] = [400, 440], a6 = { light: ["#e5f0fb", "#121821"], dark: ["#0e1218", "#edf1f6"], none: [null, "#121821"] }, l6 = (e) => e.children.filter((t) => t.isMesh && t.visible && !at(t.name) && t.name !== "target");
async function c6({ renderer: e, scene: t, camera: n, part: i, studio: r, away: s, called: o }, { ground: a, as: l }) {
  await document.fonts?.load(ys);
  const c = l6(i);
  n.updateMatrixWorld();
  const [u, d] = [[1 / 0, 1 / 0], [-1 / 0, -1 / 0]], f = new D();
  for (const H of c) {
    const ue = H.geometry.getAttribute("position");
    for (let pe = 0; pe < ue.count; pe++) {
      H.localToWorld(f.fromBufferAttribute(ue, pe)).applyMatrix4(n.matrixWorldInverse);
      const ne = [f.x / -f.z, f.y / -f.z];
      for (const Ve of [0, 1])
        u[Ve] = Math.min(u[Ve], ne[Ve]), d[Ve] = Math.max(d[Ve], ne[Ve]);
    }
  }
  const h = o && new X0(i, o, !0), p = Math.max(o6, h?.tall ?? 0), g = Math.min(p / (d[1] - u[1]), Math.max(s6, p) / (d[0] - u[0])), [y, x] = [(d[0] - u[0]) * g, (d[1] - u[1]) * g], w = Math.ceil(Math.max(x, h?.tall ?? 0) + 2 * $t), b = new Sl(n.fov, 1, n.near, n.far);
  b.position.copy(n.position), b.quaternion.copy(n.quaternion);
  const k = 2 * Math.tan(n.fov * Math.PI / 360) * g;
  let [M, T] = [0, 0];
  const C = (H, ue) => {
    M = Math.ceil(H + y + ue), T = H, b.setViewOffset(k, k, k / 2 + u[0] * g - T, k / 2 - (u[1] + d[1]) / 2 * g - w / 2, M, w), b.updateMatrixWorld();
  }, N = () => ({ left: $t, top: $t, right: M - $t, bottom: w - $t }), S = () => h.place(b, M, w, N(), 0, [T, T + y]);
  let A = [];
  if (C($t, $t), h) {
    const H = $t + vr + Ot + h.wide;
    C(H, H);
    for (let pe = 0; pe < 2; pe++)
      h.lean(), h.look(e, b, M, w, 0), A = S();
    const ue = [-1, 1].map((pe) => {
      const ne = A.filter((Ve) => Ve.side === pe);
      return ne.length ? $t + vr + Ot + Math.max(...ne.map((Ve) => Ve.wide)) : $t;
    });
    C(ue[0], ue[1]), A = S(), h.dispose();
  }
  const [R, O] = a6[a];
  if (l === "svg") return new Blob([h6(f6(e, c, b, M, w), A, M, w, O, R)], { type: "image/svg+xml" });
  const ee = Math.min(r6, e.capabilities.maxTextureSize) / Math.max(M, w), q = document.createElement("canvas");
  q.width = Math.round(M * ee), q.height = Math.round(w * ee);
  const B = q.getContext("2d");
  if (!B) throw new Error("This computer has no room for the picture.");
  const U = { ratio: e.getPixelRatio(), size: e.getSize(new pt()), ground: t.background, alpha: e.getClearAlpha(), away: s.map((H) => H?.visible) }, j = r.forPicture(a);
  try {
    t.background = R ? new ge(R) : null, e.setClearAlpha(R ? 1 : 0);
    for (const ue of s) ue && (ue.visible = !1);
    e.setPixelRatio(ee), e.setSize(M, w, !1), e.shadowMap.needsUpdate = !0, e.render(t, b);
    const H = e.getContext();
    if (H.isContextLost() || H.drawingBufferWidth < q.width - 1) throw new Error("This computer has no room for the picture.");
    B.drawImage(e.domElement, 0, 0, q.width, q.height);
  } finally {
    j(), t.background = U.ground, e.setClearAlpha(U.alpha), s.forEach((H, ue) => H && (H.visible = U.away[ue])), e.setPixelRatio(U.ratio), e.setSize(U.size.x, U.size.y, !1), e.shadowMap.needsUpdate = !0, e.render(t, n);
  }
  return B.scale(ee, ee), u6(B, A, O, R ?? "#ffffff"), new Promise((H, ue) => q.toBlob((pe) => pe ? H(pe) : ue(new Error("The picture could not be written.")), "image/png"));
}
function u6(e, t, n, i) {
  e.font = ys;
  for (const r of t) {
    const { lines: s, side: o, x: a, y: l, at: c } = r;
    for (const [u, d, f] of [[i, 2.75, 3.5], [n, 1, 2.5]])
      e.strokeStyle = e.fillStyle = u, e.lineWidth = d, e.beginPath(), e.moveTo(a, xs(r)), e.lineTo(...c), e.stroke(), e.beginPath(), e.arc(...c, f, 0, 2 * Math.PI), e.fill();
    e.textAlign = o < 0 ? "right" : "left", s.forEach((u, d) => e.fillText(u, a + o * Ot, l + Oc + d * Fr));
  }
}
const Xi = 4, d6 = 25e-4;
function f6(e, t, n, i, r) {
  const [s, o] = [i * Xi, r * Xi], a = n.clone(), l = new D(), c = t.flatMap((w) => {
    w.geometry.boundingSphere ?? w.geometry.computeBoundingSphere();
    const { center: b, radius: k } = w.geometry.boundingSphere, M = -w.localToWorld(l.copy(b)).applyMatrix4(a.matrixWorldInverse).z;
    return [M - k, M + k];
  });
  a.far = Math.max(...c), a.near = Math.max(Math.min(...c), a.far / 100), a.updateProjectionMatrix();
  const u = new Ml(s, o, { minFilter: Po, magFilter: Po }), d = new x1({ depthPacking: b1, blending: w1 }), f = new Ri();
  for (const w of t) {
    const b = new re(w.geometry, d);
    b.matrixAutoUpdate = !1, b.matrix.copy(w.matrixWorld), f.add(b);
  }
  const h = { color: e.getClearColor(new ge()), alpha: e.getClearAlpha() }, p = new Uint8Array(s * o * 4);
  e.setRenderTarget(u), e.setClearColor(16777215, 1), e.clear(), e.render(f, a), e.readRenderTargetPixels(u, 0, 0, s, o, p), e.setRenderTarget(null), e.setClearColor(h.color, h.alpha), u.dispose(), d.dispose();
  const g = (w, b) => {
    let k = 0;
    for (let M = -1; M <= 1; M++) for (let T = -1; T <= 1; T++) {
      const C = (Math.min(o - 1, Math.max(0, b + T)) * s + Math.min(s - 1, Math.max(0, w + M))) * 4;
      k = Math.max(k, (p[C] + p[C + 1] / 256 + p[C + 2] / 65536) / 255);
    }
    return k;
  }, y = [], x = (w, b) => {
    const k = [0, 0, 0, 0, 0, 0];
    for (let M = 0; M < b.length; M += 6) {
      for (const A of [0, 3])
        w.localToWorld(l.set(b[M + A], b[M + A + 1], b[M + A + 2])).project(a), k[A] = (l.x + 1) / 2 * s, k[A + 1] = (l.y + 1) / 2 * o, k[A + 2] = (l.z + 1) / 2;
      const T = (A, R) => k[A] + (k[A + 3] - k[A]) * R, C = Math.hypot(k[3] - k[0], k[4] - k[1]), N = Math.max(1, Math.ceil(C / 2));
      let S = -1;
      for (let A = 0; A <= N + 1; A++) {
        const R = A / N, O = A <= N && T(2, R) <= g(Math.round(T(0, R)), Math.round(T(1, R))) + d6;
        if (O && S < 0 && (S = R), O || S < 0) continue;
        const F = (A - 1) / N;
        if (F > S && ((F - S) * C > 2 * Xi || F - S === 1)) {
          const ee = (q) => `${(T(0, q) / Xi).toFixed(1)} ${((o - T(1, q)) / Xi).toFixed(1)}`;
          y.push(`M${ee(S)}L${ee(F)}`);
        }
        S = -1;
      }
    }
  };
  for (const w of t) {
    const k = w.children.find((M) => M instanceof bt)?.geometry.getAttribute("instanceStart");
    k && x(w, k.data.array), x(w, Z3(w.geometry, w.worldToLocal(a.position.clone())));
  }
  return y.join("");
}
const Df = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function h6(e, t, n, i, r, s) {
  const o = t.map((a) => {
    const { lines: l, side: c, x: u, y: d, at: f } = a, h = `M${u.toFixed(1)} ${xs(a).toFixed(1)}L${f[0].toFixed(1)} ${f[1].toFixed(1)}`, p = l.map((g, y) => `<tspan x="${(u + c * Ot).toFixed(1)}" y="${(d + Oc + y * Fr).toFixed(1)}">${Df(g)}</tspan>`);
    return `<g id="${Df(l.join(" "))}"><path stroke="${s ?? "#ffffff"}" stroke-width="2.75" d="${h}"/><path d="${h}"/><circle fill="${r}" stroke="${s ?? "#ffffff"}" cx="${f[0].toFixed(1)}" cy="${f[1].toFixed(1)}" r="3"/><text fill="${r}" stroke="none" text-anchor="${c < 0 ? "end" : "start"}">${p.join("")}</text></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${i}" font-family="'Instrument Sans', system-ui, sans-serif" font-size="12" font-weight="500" fill="none" stroke="${r}" stroke-linecap="round">
${s ? `<rect fill="${s}" stroke="none" width="${n}" height="${i}"/>
` : ""}<path stroke-width="0.7" d="${e}"/>
${o.join(`
`)}
</svg>
`;
}
const p6 = 5088255, cl = () => qt() ? 7189503 : 2847945, ul = 9226495, Lf = 1.5, Ln = Math.PI / 180, m6 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function g6({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Xn(t / 2, 24, 16);
  if (e === "cylinder") return new Fh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new pt(c, u));
    return new v1(l, 40).rotateX(Math.PI / 2);
  }
  return new ts(t, n, i);
}
function Z0(e) {
  let t = [new D()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new D(...i), o)));
  return t;
}
function dl(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new xe(), r = new xe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Ee({ color: p6, opacity: n, ...s }), a = new vn({ color: t ? ul : cl(), linewidth: Lf, ...s }), l = new vn({ color: t ? ul : cl(), linewidth: Lf, ...s, opacity: 0.4 }), { motion: c } = e, u = new xe();
  if (c?.kind === "hinge") {
    const d = new wt().setFromAxisAngle(new D(...m6[c.axis]), c.angle * Ln), f = new D(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], h = new et().makeRotationFromEuler(new ba(d.rotate[0] * Ln, d.rotate[1] * Ln, d.rotate[2] * Ln, "XYZ")).multiply(new et().makeRotationFromEuler(new ba(f[0] * Ln, f[1] * Ln, f[2] * Ln))).setPosition(...d.at), p = g6(d).applyMatrix4(h), g = new kn().fromEdgesGeometry(new vl(p, 25));
    for (const y of Z0(d)) {
      const x = new re(p, o), w = new bt(g, a);
      if (x.position.copy(y), w.position.copy(y), x.renderOrder = 3, w.renderOrder = 4, r.add(x, w), c?.moves.includes(d.label)) {
        const b = new bt(g, l);
        b.position.copy(y), b.renderOrder = 4, u.add(b);
      }
    }
  }
  return i.add(r, u), i;
}
function Xo(e) {
  return e.updateWorldMatrix(!0, !0), new De().setFromObject(e.children[0]);
}
function y6(e) {
  e.traverse((t) => {
    t instanceof bt && t.material.color.getHex() !== ul && t.material.color.setHex(cl());
  });
}
function x6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Z0(o).map((a) => a.add(new D(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new D()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const w6 = ["x", "y", "z"], b6 = 0.25;
function Q0(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new D());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function v6(e, t) {
  const n = [], i = new Vh(), r = new D();
  for (const s of e.children) {
    if (!s.isMesh || at(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new kt().setAttribute("position", new qe(new Float32Array(n), 3)) : null;
}
function k6(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Q0(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new D()).toArray(),
      at: l.getCenter(new D()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: w6[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new xe().add(
    dl({ shapes: i, motion: null }, !1, b6),
    dl({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = v6(t, l);
    if (!u) continue;
    const d = new re(u, new Ee({ color: 5088255, opacity: 0.45, side: Tt, ...a })), f = new bt(
      new kn().fromEdgesGeometry(new vl(u)),
      new vn({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const h of [d, f]) h.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
function M6(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), s = new Int32Array(i), o = [];
  for (let g = 0; g < i; g++) {
    const y = [e[3 * g], e[3 * g + 1], e[3 * g + 2]], x = y.map((b) => Math.round(b * 100)).join(), w = r.get(x);
    s[g] = w ?? o.length, w === void 0 && (r.set(x, o.length), o.push(y));
  }
  const a = o.map(() => []), l = t ? t.length : i;
  for (let g = 0; g < l; g += 3) {
    const [y, x, w] = [0, 1, 2].map((b) => s[t ? t[g + b] : g + b]);
    for (const [b, k] of [[y, x], [x, w], [w, y]]) {
      const M = Math.hypot(o[b][0] - o[k][0], o[b][1] - o[k][1], o[b][2] - o[k][2]);
      a[b].push([k, M]), a[k].push([b, M]);
    }
  }
  const c = new Float64Array(o.length).fill(1 / 0);
  let u = 0;
  o.forEach((g, y) => {
    Math.hypot(g[0] - n[0], g[1] - n[1], g[2] - n[2]) < Math.hypot(o[u][0] - n[0], o[u][1] - n[1], o[u][2] - n[2]) && (u = y);
  }), c[u] = 0;
  const d = [[0, u]], f = (g, y) => d[g][0] < d[y][0], h = (g, y) => [d[g], d[y]] = [d[y], d[g]];
  for (; d.length; ) {
    const [g, y] = d[0], x = d.pop();
    if (d.length) {
      d[0] = x;
      for (let w = 0; ; ) {
        const b = 2 * w + 1;
        if (b >= d.length) break;
        const k = b + 1 < d.length && f(b + 1, b) ? b + 1 : b;
        if (!f(k, w)) break;
        h(k, w), w = k;
      }
    }
    if (!(g > c[y])) {
      for (const [w, b] of a[y])
        if (!(g + b >= c[w])) {
          c[w] = g + b, d.push([c[w], w]);
          for (let k = d.length - 1; k && f(k, k - 1 >> 1); k = k - 1 >> 1) h(k, k - 1 >> 1);
        }
    }
  }
  const p = c.reduce((g, y) => Number.isFinite(y) ? Math.max(g, y) : g, 0) || 1;
  return Float32Array.from(s, (g) => Math.min(c[g] / p, 1));
}
function S6(e, { piece: t, from: n }) {
  const i = qn(e, t), r = new De();
  for (const o of qn(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new D()));
      a.setAttribute("along", new qe(M6(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new ge(F0) }, u.vertexShader = `attribute float along;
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
const Rf = 0.6, A6 = 0.8, If = 0.88, ia = 2;
function T6(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * ia;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(ia, ia), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function C6(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new D()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, h, p] = [s, o, a].map((k, M) => k.fromArray(e, 3 * (t ? t[d + M] : d + M)));
    c.subVectors(h, f).cross(l.subVectors(p, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const y = new D(-c.y, c.x, 0).normalize(), x = new D().crossVectors(c, y), w = [c.x, c.y, c.z, c.dot(f)].map((k) => Math.round(k * 50)).join(), b = r.get(w) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const k of [f, h, p]) [k.dot(y), k.dot(x)].forEach((M, T) => {
      b.low[T] = Math.min(b.low[T], M), b.top[T] = Math.max(b.top[T], M);
    });
    b.area += g, r.set(w, b);
  }
  for (const [d, { facing: f, low: h, top: p, area: g }] of r) {
    const [y, x] = [p[0] - h[0], p[1] - h[1]];
    if (Math.abs(y - n) > Rf || Math.abs(x - i) > Rf || g < 0.7 * y * x) continue;
    const w = new D(-f.y, f.x, 0).normalize(), b = new D().crossVectors(f, w), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(w, (h[0] + p[0]) / 2).addScaledVector(b, (h[1] + p[1]) / 2), facing: f, high: x };
  }
  return null;
}
function E6(e, { piece: t, size: n, dots: i }) {
  const r = qn(e, t).flatMap((u) => {
    const d = C6(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? T6(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new k1(s);
  a.colorSpace = kl;
  const l = new re(new Sr(o.high * If, o.high * If), new Ee({ map: a, toneMapped: !1 })), c = new D(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new et().makeBasis(c, new D().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, A6))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const Of = 2.25;
class N6 {
  constructor() {
    this.mask = new Ml(1, 1, { samples: 4 }), this.flat = new Ee({ color: 16777215 }), this.pieces = new Ri(), this.screen = new Ri(), this.eye = new M1(-1, 1, 1, -1, 0, 1), this.ink = new $h({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new pt() }, color: { value: new ge() } },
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
    }), this.screen.add(new re(new Sr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new pt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Of * t.getPixelRatio() / s.x, Of * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new re(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const P6 = 5857901, Ff = 0.03, D6 = 0.2, J0 = (e) => new _h(e.map(([t, n]) => new pt(t, n)));
function Vf(e, t, [n, i, r, s]) {
  const o = new Wh(J0(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new bl(l, 2)), o;
}
function L6(e, t) {
  const n = new xe();
  n.applyMatrix4(new et().fromArray(e.matrix));
  const i = new Gt({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new re(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(Vf(e.board, Ff, e.picture), i);
  for (const s of e.blocks) {
    const o = new A1(J0(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new Gt({ color: s.side, metalness: 0, roughness: 0.6, side: Tt })), r(Vf(s.outline, s.high + Ff, e.picture), i);
  }
  return n;
}
function R6(e, t, n) {
  const i = new xe(), r = new S1();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = kl, o.anisotropy = 8, i.add(L6(s, o));
  }
  for (const s of e.cables) {
    const o = new Bh(s.points.map((l) => new D(...l)), !1, "centripetal"), a = new re(new jh(o, s.points.length * 10, s.r, 12), new Gt({ color: qt() && Ec(new ge(s.color)) ? P6 : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const eg = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, I6 = (e, t) => e.children.filter((n) => n.name !== "context" && !Ir(n.name) && eg(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), O6 = 0.15, F6 = 0.75;
function V6(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = eg(i), s = r.map(
      ({ place: l, name: c }) => Ir(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const h = l.clone();
        return h.clippingPlanes = [...l.clippingPlanes ?? [], ...z6(i, t.faces.find((p) => p.piece === d))], h.visible = s[f] !== "gone", s[f] !== "case" || (h.transparent = !0, h.depthWrite = !1, h.side = Tt), h;
      });
      if (c) {
        i.geometry.clearGroups();
        let d = 0;
        r.forEach(({ corners: f }, h) => {
          i.geometry.addGroup(d, f, h), d += f;
        });
      }
      i.material = c ? u : u[0];
      for (const d of i.children)
        d.material.transparent = o, d.material.clippingPlanes = u[s.indexOf("held")]?.clippingPlanes ?? l.clippingPlanes, d.renderOrder = o ? 6 : 0, d.material.needsUpdate = !0;
    }
    const a = [].concat(i.material);
    if (s.forEach((l, c) => {
      l === "case" && (a[c].opacity = 1 + (O6 - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (F6 - 1) * n;
    }
  }
}
function z6(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new D(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new Al().setFromNormalAndCoplanarPoint(i, new D(n[12], n[13], n[14]).addScaledVector(i, D6)).applyMatrix4(e.matrixWorld)];
}
function $6(e) {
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
const zf = 22;
function B6(e, t, n, [i, r], s, o, a, l) {
  const c = (h) => {
    const p = t.localToWorld(new D(...h)).project(n);
    return [(p.x + 1) / 2 * i, (1 - p.y) / 2 * r, p.z];
  }, u = [], d = t && o ? [0, 1, 2, 3, 4, 5, 6, 7].map((h) => c([o[h & 1][0], o[h >> 1 & 1][1], o[h >> 2 & 1][2]])) : [], f = d.reduce((h, p) => h + p[0], 0) / (d.length || 1);
  e.forEach((h, p) => {
    const [g, y] = [a[p], l[p]];
    if (!g || !y) return;
    const [x, w] = t ? [c(h.from), c(h.to)] : [], b = !!x && !!w && x[2] <= 1 && w[2] <= 1;
    if (g.style.visibility = y.style.visibility = b ? "visible" : "hidden", !b) return;
    const k = g.querySelector("line");
    [["x1", x[0]], ["y1", x[1]], ["x2", w[0]], ["y2", w[1]]].forEach(([O, F]) => k.setAttribute(O, String(F))), g.querySelectorAll("circle").forEach((O, F) => {
      O.setAttribute("cx", String([x, w][F][0])), O.setAttribute("cy", String([x, w][F][1]));
    });
    const [M, T] = [y.offsetWidth, y.offsetHeight], C = (x[0] + w[0]) / 2, S = (Math.abs(C - f) < 12 ? u.some(([O]) => O < f) : C > f) ? Math.max(x[0], w[0]) + zf : Math.min(x[0], w[0]) - zf - M, A = Math.max(s.left + 8, Math.min(S, s.left + s.width - M - 8));
    let R = (x[1] + w[1]) / 2 - T / 2;
    for (const [O, F, ee, q] of [...u].sort((B, U) => B[1] - U[1])) A < ee + 8 && O < A + M + 8 && R < q + 8 && F < R + T + 8 && (R = q + 8);
    R = Math.max(s.top + 8, Math.min(R, s.top + s.height - T - 8)), u.push([A, R, A + M, R + T]), y.style.transform = `translate(${Math.round(A)}px, ${Math.round(R)}px)`;
  });
}
const j6 = 0.42, W6 = 1.75, _6 = 2.28, U6 = new D(0.4, -0.9, 2.9).normalize();
class tg {
  constructor(t, n = qt) {
    this.scene = t, this.dark = n, this.lamp = new T1(16777215, W6), this.ground = new re(
      new Sr(1, 1),
      new C1({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.even = new E1(16777215, 0), this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = j6, t.add(this.lamp, this.lamp.target, this.ground, this.even), this.tint();
  }
  /** For a computer that is slow at drawing. */
  simple(t, { plain: n, shadow: i }) {
    this.even.intensity = n ? _6 : 0, this.lamp.castShadow = i, t.shadowMap.enabled = i, this.ground.receiveShadow = i;
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t, n = !0) {
    if (t.toneMapping = N1, t.shadowMap.enabled = !0, t.shadowMap.type = P1, t.shadowMap.autoUpdate = !1, !n) return;
    const i = new D1(t), r = new B1();
    this.room?.dispose(), this.room = i.fromScene(r, 0.04), this.scene.environment = this.room.texture, r.dispose(), i.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n, i = !0) {
    if (this.ground.visible = i && !n.isEmpty(), t.shadowMap.needsUpdate = !0, n.isEmpty()) return;
    const r = n.getCenter(new D()), s = n.getSize(new D()).length() / 2 || 1;
    this.lamp.target.position.copy(r), this.lamp.position.copy(r).addScaledVector(U6, s * 3);
    const { shadow: o } = this.lamp;
    Object.assign(o.camera, { left: -s, right: s, top: s, bottom: -s, near: s, far: s * 6 }), o.camera.updateProjectionMatrix(), o.normalBias = s / 250, this.ground.position.set(r.x, r.y, Math.min(0, n.min.z) - s / 1e3), this.ground.scale.setScalar(s * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(this.dark() ? 0 : 2046556), this.ground.material.opacity = this.dark() ? 0.6 : 0.24;
  }
  /** The floor and its shadow as a large picture needs them, on that ground. What comes back puts them as they were. */
  forPicture(t) {
    const { shadow: n } = this.lamp, i = (s, o) => {
      n.mapSize.set(s, s), n.radius = o, n.map?.dispose(), n.map = null;
    }, r = { dark: this.dark, shown: this.ground.visible };
    return this.dark = () => t === "dark", this.tint(), t === "none" && (this.ground.visible = !1), i(4096, 12), () => {
      this.dark = r.dark, this.tint(), this.ground.visible = r.shown, i(1024, 5);
    };
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Zo = null;
const $f = /* @__PURE__ */ new WeakSet();
function ng(e = !0) {
  const t = Zo;
  if (Zo = null, t && $f.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && rg(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    const s = i.getContext();
    (!s.getShaderPrecisionFormat(s.VERTEX_SHADER, s.HIGH_FLOAT) || s.isContextLost()) && r.stopImmediatePropagation();
  });
  const i = new L1({ canvas: n, antialias: e, stencil: !0 });
  return e || $f.add(i), i;
}
function ig(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Zo ? rg(e) : Zo = e;
}
function rg(e) {
  e.forceContextLoss(), e.dispose();
}
const Bf = { x: new D(1, 0, 0), y: new D(0, 1, 0), z: new D(0, 0, 1) }, H6 = 0.07, G6 = 0.32, jf = 2e-3;
function q6(e, t, n) {
  const i = new ge(e), r = Ec(i), s = new re(
    new Sr(1, 1),
    new $h({
      side: Tt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new ge(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: R1,
      stencilFail: Ss,
      stencilZFail: Ss,
      stencilZPass: Ss
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class K6 {
  constructor(t) {
    this.plane = t, this.group = new xe(), this.on = !1, this.away = new Al(), this.caps = [], this.drawn = [], this.frame = new bt(new kn(), new vn({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(nl(o), [...n.get(nl(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of zM(c, this.plane)) this.follow(d, c, r);
        this.follow(new re(c.geometry, new Ee({ color: o, opacity: H6, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof bt);
        u && this.follow(new bt(u.geometry, new A0({ color: u.material.color, linewidth: 1, opacity: G6, ...i })), c, 3);
      }
      const l = q6(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - jf, Math.max(jf, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Bf[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new D()).length(), c = n.getCenter(new D());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new kn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const t = this.box, n = t.getSize(new D()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((s) => s !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, o]) => {
      const a = new D();
      return a[this.axis] = this.at, a[i] = s ? t.max[i] + n : t.min[i] - n, a[r] = o ? t.max[r] + n : t.min[r] - n, a;
    });
  }
  /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
  handle(t, n, i) {
    if (!this.on || !this.box) return null;
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, s = (f) => {
      const h = f.clone().project(t);
      return { x: (h.x + 1) / 2 * n, y: (1 - h.y) / 2 * i, z: h.z };
    }, o = this.corners(), a = o.map((f, h) => f.clone().lerp(o[(h + 1) % 4], 0.5)).map((f) => ({ p: f, at: s(f) })).filter(({ at: f }) => f.z <= 1).sort((f, h) => h.at.x - h.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(Bf[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function Y6({ ref: e, section: t, onSection: n, spot: i }) {
  const r = V(null), s = () => {
    r.current = null;
  };
  return /* @__PURE__ */ m(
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
      children: /* @__PURE__ */ m("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ m("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const og = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function X6(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * og(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function sg(e, t, n) {
  const i = new D(...e.at), r = new D(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / og(n))), target: t.localToWorld(i) };
}
const ag = 1e6, Wf = 10, Z6 = 42, Q6 = 4e3, J6 = Math.PI / 12, eS = [0.8, 0.83], _f = 1.8, tS = 2, Uf = 0.9, nS = 320, An = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
}, Jr = [0.25, 0.2], iS = 0.6, lg = 76;
function Vr(e, t) {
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
const Hf = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Gf = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function rS(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((h) => requestAnimationFrame(() => h())), s = n.unschedule ?? ((h) => cancelAnimationFrame(h)), o = t ? Hf(t) : [], a = e ? Hf(e) : [];
  for (const h of o)
    h.material.transparent = !0, h.material.opacity = 0;
  for (const h of a)
    h.material.transparent = !0, h.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const f = () => {
    if (u = 0, !d) return;
    const h = Math.min(1, (i() - l) / c);
    for (const p of o) p.material.opacity = p.opacity * h;
    for (const p of a) p.material.opacity = p.opacity * (1 - h);
    if (n.render(), h < 1) {
      u = r(f);
      return;
    }
    d = !1, Gf(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), Gf(o));
  };
}
const oS = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), sS = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Fc(e, t, n) {
  if (!e.controls) return !1;
  const i = new D().fromArray(t.position), r = new D().fromArray(t.target);
  if (!P0(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new D()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), D0(e.camera, n);
}
function cg(e, t) {
  return !e.controls || !P0(e.camera.position, e.controls.target, t) ? !1 : D0(e.camera, t);
}
function Rn(e, t) {
  if (e.plate && (e.scene.remove(e.plate), Ce(e.plate), e.plate = null), e.stands?.patch?.on === "wall") return void (e.plateSize = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? lS(e) : null, i = e.floorGrid && n === null ? t ?? cS(e) : null;
  e.plateSize = i, n !== null && (e.plate = sM(n, e.pitch), e.plate.position.z = e.part ? aS(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = oM(i, e.pitch), e.keptClear && e.plate.add(aM(e.keptClear)), e.tower && e.plate.add(lM(e.tower)), e.scene.add(e.plate));
}
function aS(e) {
  const t = new De();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function lS(e) {
  const { min: t, max: n } = e.part ? new De().setFromObject(e.part) : Xo(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function cS(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new De().setFromObject(e.part) : Xo(e.sketch)).getSize(new D()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function ra(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && L0(e.part, e.explode, n), e.names?.measure(), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, _i(e), So(e);
}
function oa(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Ko(e.part, e.previewing) : null;
  HM(e.part, t), e.previewing = !!t && (!!t.track.run || t.track.positions[t.frame] !== t.track.at), e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  _i(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Ko(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    Vn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Mo(e, t, n) {
  if (!t && !e.trail.children.length) return;
  const i = e.trail.userData.played;
  if (i && i.track === t?.track && (n || e.previewing) && !e.explode) {
    mf(i.things, i.track, t.frame);
    for (const c of e.trail.userData.pins) c.visible = t.frame === i.track.positions.length - 1;
    return e.render(!0);
  }
  if (e.trail.userData.played = void 0, Ce(e.trail), e.trail.clear(), e.part && (e.part.visible = !0), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: r, frame: s } = t, o = Math.max(0.6, e.size / 90);
  if (e.trail.position.copy(e.part.position), r.run) {
    if (r.run.trail !== !1)
      for (const d of a4(r)) d.length > 1 && e.trail.add(hf(d, [], o));
    const c = c4(r, Le.context);
    r.run.bent && (e.part.visible = !1), mf(c, r, s), e.trail.add(c);
    const u = (r.run.marks ?? []).map((d) => Yo(d, "fail", o * 1.2, Le));
    for (const d of u) d.visible = s === r.positions.length - 1;
    return u.length && e.trail.add(...u), e.trail.userData.pins = u, e.trail.userData.played = { track: r, things: c }, e.render(!0);
  }
  const { path: a } = Vc(e, r);
  a.length && e.trail.add(hf(a, r.states, o));
  const l = r.states[s];
  if (l === "overlap" || l === "catch") {
    const c = l === "catch" ? "catch" : "jam", u = r.positions[s], d = (r.marks ?? []).filter((f) => f.kind === c).sort((f, h) => Math.abs(f.at - u) - Math.abs(h.at - u))[0];
    d && e.trail.add(Yo(d.where, l === "catch" ? "warn" : "fail", o * 1.2, Le));
  }
  e.render(!0);
}
function Vc(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, KM(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function ug(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), Vc(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Kn = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function qf(e, t) {
  !e.controls || !e.part || (e.leaving = Kn(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Kn(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Kf(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Kn(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? sg(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new D(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Di(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const zc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new xe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(WM(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function dg(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Ce(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(zc(e, i));
      const n = t?.gap;
      n && e.ruler.add(_M([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Le));
    }
    e.render(!0);
  }
}
function uS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const { kind: i } = n.feature, r = `${n.mesh.uuid}:${i}${i === "spot" || i === "corner" ? t.size : ""}`, s = t.get(r);
    s ? s.push(n) : t.set(r, [n]);
  }
  return [...t.values()].map((n) => {
    const i = new Float32Array(n.reduce((s, o) => s + o.shape.length, 0));
    let r = 0;
    for (const s of n)
      i.set(s.shape, r), r += s.shape.length;
    return { ...n[0], shape: i };
  });
}
function fg(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Ce(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of uS(e.chosen.found)) e.picks.add(zc(e, n));
    }
    e.render(!0);
  }
}
function Fn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Ce(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(zc(e, t, !0))), e.render(!0));
}
function Yf(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, dg(e, null), fg(e, null), Fn(e, null), Mo(e, void 0, !1);
}
const dS = 1.1;
function ur(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new D(), added: 0 };
}
function So(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, ur(e), e.explode) {
    const t = Ko(e.part), n = t.getCenter(new D()).sub(e.box.getCenter(new D())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new O1()).radius / Math.sin(r) * dS, o = e.camera.position.clone().sub(e.controls.target), a = o.length();
    let l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    if (e.names) {
      const c = Math.min(1, e.explode / iS);
      n.lerp(t.getCenter(new D()).sub(e.controls.target), c), l += (fS(e, e.names, e.part, t, o) - a - l) * c;
    }
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function fS(e, t, n, i, r) {
  const { elements: s } = e.camera.projectionMatrix, o = Math.max(60, e.free.width / 2 - t.wide - vr - Ot - 12), a = Math.max(60, e.free.height / 2 - lg - 12);
  let l = Math.hypot(t.reach, t.reach * s[0] * e.lastW / 2 / o);
  const c = r.clone().normalize(), u = new D().setFromMatrixColumn(e.camera.matrixWorld, 1), d = i.getCenter(new D()), f = new D();
  for (const h of Qn(n)) {
    const p = h.geometry.getAttribute("position");
    for (let g = 0; g < p.count; g += Math.ceil(p.count / jc))
      h.localToWorld(f.fromBufferAttribute(p, g)).sub(d), l = Math.max(l, f.dot(c) + Math.abs(f.dot(u)) * s[5] * e.lastH / 2 / a);
  }
  return l;
}
function sa(e, t) {
  e.names?.dispose(), e.names = e.part && t && e.pieces > 1 ? new X0(e.part, t, !1, An()) : null;
}
const $c = (e) => !!(e.keptClear || e.tower);
function Bc(e) {
  e.controls && ($c(e) && e.plateSize ? dM(e.camera, e.controls, e.plateSize) : hg(e));
}
function hg(e) {
  e.controls && (e.part && SM(e.part) ? N0(e.camera, e.controls, e.part.children, e.box, cf(e.part, lf(E0, e.stands))) : Rr(e.camera, e.controls, e.box, e.part ? cf(e.part, lf(qo, e.stands)) : void 0));
}
function Xf(e, t) {
  if (!e.part) return;
  ur(e), e.explode && L0(e.part, 0), e.box = VM(e.part, $c(e)), e.stands && (e.box = MM(e.part, e.box)), e.size = e.box.getSize(new D()).length(), e.quiet = !0, (e.framed ? cg(e, e.box) : t && Fc(e, t, e.box)) || Bc(e), e.quiet = !1, e.framed = !0;
}
function Zf(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Rr(e.camera, e.controls, new De(new D(-50, -50, 0), new D(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function hS(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), _i(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Xo(e.sketch), i = n.getCenter(new D());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Xo(e.sketch), e.size = e.box.getSize(new D()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? cg(e, e.box) : t ? Fc(e, t, e.box) : !1;
  o || Rr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Di(e, r);
}
function aa(e, t, n) {
  e.sketch = t ? dl(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), hS(e, n);
}
function Zi(e, t) {
  e.change && (e.root.remove(e.change), Ce(e.change)), e.change = t && e.part ? k6(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Q0(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), _i(e));
}
function Qf(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  rr(e), Ao(e);
  const r = !e.outside;
  e.outside ??= Kn(e);
  const s = R6(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || An() ? 1 : Math.min(1, (performance.now() - a) / (J.settle * 1e3));
    V6(n, t, Vr(d, ye.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = Kn(e), u = new De(new D(...t.box[0]), new D(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, N0(e.camera, i, I6(n, t), u, new D(...t.from), eS), e.quiet = !1, Di(e, c);
}
function Ao(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), Ce(e.inside.group), e.inside = null, e.part && $6(e.part));
}
function pS(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function mS(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, pS(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Bc(e), e.quiet = !1), e.render();
  };
  if (i || An()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (J.settle * 1e3));
    s(Vr(l, ye.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Jf = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Di(e, t, n) {
  const i = e.controls;
  if (!i || An()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Jf(t.position, t.target), o = Jf(r.position, r.target), a = Fe.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (J.arrive * 1e3)), d = Vr(u, ye.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, h = Fe.lerp(s.tilt, o.tilt, d), p = new D(Math.cos(f) * Math.cos(h), Math.sin(f) * Math.cos(h), Math.sin(h));
      e.camera.position.copy(i.target).addScaledVector(p, Fe.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function la(e, t, n, i) {
  if (i || An()) {
    if (!t) return;
    e.root.remove(t), Ce(t);
    return;
  }
  const r = t ?? new xe();
  e.fading = {
    group: r,
    cancel: rS(t, n, {
      seconds: J.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Ce(r), e.render();
      }
    })
  };
}
function rr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ce(t.group));
}
function gS(e) {
  const t = e.controls;
  if (!t || An()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new D(0, 0, 1), s = performance.now(), o = J.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, J6 * Vr(l, ye.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function fl(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ce(e.purge), e.purge = null);
}
function yS(e) {
  if (!e.plate || !e.plateSize || An()) return !1;
  const [t, n] = e.plateSize, i = cM(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * Vr(a / _f, ye.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - _f - tS;
    if (r.opacity = c <= 0 ? Uf : Uf * (1 - Math.min(1, c / J.settle)), e.render(), c < J.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    fl(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function eh(e, t, n) {
  !t || n.current || (n.current = yS(e));
}
function xS(e, t, n, i) {
  return (e.localToWorld(new D().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Vn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Qn(e.part)));
    const n = Ko(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: xS(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(ag);
  e.render();
}
function ca(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Ce(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...G4(r, e.plane, e.size));
    }
    e.render();
  }
}
function Qi(e, t, n, i) {
  for (const o of e.marks.children) Ce(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = $M(o.face, o.severity, e.plane, Le);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = iM, c.add(BM(o.face, e.plane, Le))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Yo(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Le
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = jM(o.line, o.at, s, e.plane, Le);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function th(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function ua(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function _i(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Ir(n.name) && (n.visible = t);
}
function da(e, t, n) {
  NM(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, _i(e);
}
function wS(e) {
  const t = new De();
  for (const n of e.children) {
    if (!n.isMesh || at(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const bS = 10;
function kr(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function vS(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((R) => R !== o), l = t.min.toArray(), c = t.max.toArray(), u = (R) => {
    const O = e.localToWorld(new D(R[0], R[1], R[2])).project(i);
    return { x: (O.x + 1) / 2 * r, y: (1 - O.y) / 2 * s, z: O.z, world: e.localToWorld(new D(R[0], R[1], R[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const R of [l, c])
    for (const O of [l, c]) {
      const F = (j) => {
        const H = [0, 0, 0];
        return H[o] = j[o], H[a[0]] = R[a[0]], H[a[1]] = O[a[1]], H;
      }, ee = u(F(l)), q = u(F(c)), B = u(F(l.map((j, H) => (j + c[H]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : O === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: ee, b: q, mid: B, score: U, ends: [F(l), F(c)] });
    }
  if (!f) return null;
  const h = c[o] - l[o];
  let p = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const y = Math.hypot(p, g);
  if (!h || y < 1) return null;
  p /= y, g /= y, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const x = f.ends[0].map((R, O) => (R + f.ends[1][O]) / 2), w = (R) => {
    const O = [...x];
    O[R] += Math.sign(x[R] - (l[R] + c[R]) / 2) * h * 0.1;
    const F = u(O);
    return { k: R, away: Math.hypot(F.x - f.mid.x, F.y - f.mid.y), right: F.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(w).sort((R, O) => O.right - R.right)[0], M = Math.sign(x[k.k] - (l[k.k] + c[k.k]) / 2) * h * 0.1 * kS / Math.max(k.away, 0.5), T = f.ends.map((R) => R.map((O, F) => F === k.k ? O + M : O)), C = [f.ends[0], T[0], T[1], f.ends[1]].map(u).map((R) => [R.x, R.y]);
  let N = f.mid.x - d.x, S = f.mid.y - d.y;
  const A = Math.hypot(N, S) || 1;
  return N /= A, S /= A, {
    edge: [f.mid.x, f.mid.y],
    out: [N, S],
    dir: [p, g],
    pxPerMm: y / h,
    line: C
  };
}
const kS = 40, eo = 14, jc = 800;
function nh(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new D();
  for (const p of qn(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / jc))
      p.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, y) => Math.max(g, Math.min(p, y)), u = l.left + l.width - n.offsetWidth, d = r + eo <= u ? r + eo : i - eo - n.offsetWidth >= l.left ? i - eo - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const h = kr(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(h[0])}px, ${Math.round(h[1])}px)`;
}
function MS(e) {
  const t = new De();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function SS(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = kr(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const AS = 4;
function TS(e, t, n, i) {
  const r = [], s = new D(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / jc);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let h = 0; h < f.count; h += o)
      d.localToWorld(s.fromBufferAttribute(f, h)).project(e.camera), r.push(new pt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new I1().setFromPoints(r).getCenter(new pt()), l = new pt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + AS));
}
function CS(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? ug(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const A of [l.handle, l.tag]) A && (A.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: h, top: p, width: g, height: y } = e.free, x = (A, R, O, F) => kr(e.covers, Math.max(h, Math.min(A, h + g - O)), Math.max(p, Math.min(R, p + y - F)), O, F), w = l.handle.offsetWidth, b = l.handle.firstElementChild?.offsetWidth ?? w, k = TS(e, Vc(e, c).meshes, f, b);
    let [M, T] = x(k.x - w / 2, k.y - w / 2, w, w);
    r && Math.hypot(M + w / 2 - r[0], T + w / 2 - r[1]) < w / 2 + 12 && (M = r[0] - w - 14);
    for (let A = 0; A < 6 && s.some(([R, O]) => Math.hypot(R - M, O - T) < w); A++) M += 12;
    s.push([M, T]);
    const C = u[Math.max(0, d - 1)], N = u[Math.min(u.length - 1, d + 1)], S = Math.atan2(N.y - C.y, N.x - C.x);
    if (l.handle.style.transform = `translate(${M}px, ${T}px) rotate(${Math.abs(S) > Math.PI / 2 ? S + Math.PI : S}rad)`, l.tag) {
      const A = T - l.tag.offsetHeight - 8, R = x(M + w / 2 - l.tag.offsetWidth / 2, A < p ? T + w + 8 : A, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(R[0])}px, ${Math.round(R[1])}px)`;
    }
  }
}
const fa = ({ scenery: e = !0, explode: t }) => e && !t;
function r8(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: h, className: p } = e, g = fa(e), [y, x] = z(!1), w = y || !!e.gridfinity, b = V(null), k = V(null), M = V(null), T = V(null), C = V(null), N = V(null), S = V(e);
  S.current = e;
  const A = V(!1), R = V([]), O = V([]), F = V(/* @__PURE__ */ new WeakSet()), ee = V([]), q = V(null), B = V(null), U = V(null), j = V([]), [H, ue] = z(0), [pe, ne] = z(null), Ve = V([]), Tn = V([]), zt = V([]), te = Ft(() => x6(e.sketch), [e.sketch?.id]), ve = V(te);
  ve.current = te;
  const de = e.anchors ?? [], nt = e.sizes ?? [];
  $(() => {
    for (const { current: v } of e.covers ?? [])
      !v || F.current.has(v) || !M.current?.watch || (F.current.add(v), M.current.watch(v));
  });
  const St = [...de.map((v) => `${v.key}@${v.point.join(",")}`), ...nt.map((v) => `${v.key}@${v.axis}`)].join("|");
  st(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), $(() => {
    M.current?.render();
  }, [St]), $(() => {
    const v = k.current;
    if (!v) return;
    const L = new Ri();
    L.background = new ge(Fi().stage);
    const I = new Sl(45, 1, 0.1, 1e4);
    I.up.set(0, 0, 1);
    const G = new xe(), Z = new xe(), [W, Q, fe, ce] = [new xe(), new xe(), new xe(), new xe()];
    G.add(Z, W, Q, fe, ce), L.add(G);
    const Me = new Al(new D(0, 0, -1), ag), Ye = new K6(Me);
    L.add(Ye.group);
    const we = new tg(L), P = {
      renderer: null,
      scene: L,
      camera: I,
      controls: null,
      plane: Me,
      studio: we,
      cut: Ye,
      shade: !0,
      root: G,
      stands: null,
      rims: new xe(),
      marks: Z,
      ruler: W,
      picks: Q,
      hover: fe,
      over: "",
      measured: [],
      chosen: null,
      trail: ce,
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
      pitch: Wf,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      names: null,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new D(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new De(),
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
    M.current = P, v.__nurbViewer = P;
    try {
      P.renderer = ng();
    } catch {
      v.setAttribute("data-nogl", "");
    }
    const Xe = P.renderer?.domElement ?? null;
    let cn, un;
    const Gi = () => {
      we.furnish(P.renderer), P.render();
    };
    if (P.renderer && Xe) {
      P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, Xe.className = "block h-full w-full";
      const { renderer: oe } = P;
      we.furnish(oe), Xe.addEventListener("webglcontextrestored", Gi), v.appendChild(Xe), P.controls = new D4(I, Xe), cn = P4(Xe, P.controls, () => {
        T.current = C.current = null;
      }), un = F4(v, P.controls, { wake: () => P.render(!0), whole: Zg });
    }
    let Re = 0;
    const Br = (oe) => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      P.controls.settle(oe - Re > 0 && oe - Re < 50 ? oe - Re : 1e3 / 60), Re = oe;
      const me = un.push(), Pe = P.controls.update() || me;
      Pe || P.controls.stopMotion(), P.shade && (P.shade = !1, we.cast(P.renderer, MS(P), P.stands?.patch?.on !== "wall")), P.renderer.render(L, I);
      const ke = S.current.piece;
      ke && P.part && P.loaded === P.generation && (P.outline ??= new N6(), P.outline.draw(P.renderer, I, qn(P.part, ke.index), qt() ? 15593974 : 1185825)), b.current && j4(b.current, I), P.place(), Pe && P.render(!0);
    }, ni = new i6(v);
    let Yt = 0;
    const dt = () => {
      const { names: oe, renderer: me } = P;
      if (!oe || !me || P.explode <= Jr[0] || P.loaded !== P.generation) return ni.draw([], 0);
      const Pe = performance.now(), ke = () => {
        Yt = 0;
        const ot = oe.look(me, I, P.lastW, P.lastH, performance.now());
        ot instanceof Promise && ot.then((je) => je && oe === P.names && P.render(!0));
      };
      oe.due(Pe) ? ke() : Yt || (Yt = window.setTimeout(() => oe === P.names && P.explode && ke(), 150));
      const { left: Ke, top: ze, width: se, height: Ge } = P.free, Se = { left: Ke + 12, top: ze + 8, right: Ke + se - 12, bottom: ze + Ge - lg }, [Ze] = P.covers;
      ni.draw(oe.place(I, P.lastW, P.lastH, { ...Se, card: Ze && [Ze[0] - 8, Ze[1] - 8] }, Pe), Math.min(1, (P.explode - Jr[0]) / Jr[1])), oe.moving(Pe) && P.render(!0);
    }, { picture: dn } = S.current;
    dn && (dn.current = async (oe) => {
      if (!P.renderer || !P.part) throw new Error("There is nothing to take a picture of.");
      const me = P.part.children.filter((ke) => ke.name === "context"), Pe = await c6({ renderer: P.renderer, scene: L, camera: I, part: P.part, studio: we, away: [P.plate, Z, W, Q, fe, ce, P.rims, ...me], called: P.names && P.explode > Jr[0] ? S.current.names ?? null : null }, oe);
      return P.render(), Pe;
    }), P.place = () => {
      const oe = v.getBoundingClientRect();
      P.covers = (S.current.covers ?? []).flatMap(({ current: Ke }) => {
        const ze = Ke?.getBoundingClientRect();
        return ze?.width ? [[ze.left - oe.left, ze.top - oe.top, ze.bottom - oe.top]] : [];
      });
      const me = P.part?.children.find((Ke) => Ke.isMesh && !at(Ke.name));
      let Pe = null;
      for (const [Ke, ze] of (S.current.anchors ?? []).entries()) {
        const se = R.current[Ke];
        if (!se) continue;
        const Ge = ze.asShown ? P.part : me, Se = Ge ? Ge.localToWorld(new D(...ze.point)).project(I) : null;
        if (!Se || Se.z > 1 || !ze.asShown && (P.explode || P.previewing) || P.loaded !== P.generation) {
          se.style.visibility = "hidden";
          continue;
        }
        const Ze = (Se.x + 1) / 2 * P.lastW, ot = P.free.left + P.free.width, je = Ze > ot - nS;
        se.toggleAttribute("data-flip", je), se.style.visibility = "visible";
        const Qe = (1 - Se.y) / 2 * P.lastH;
        if (ze.asShown && (Pe = [Ze, Qe]), ze.keepVisible) {
          const fn = Ze - (je ? se.offsetWidth : 0), Cn = Math.max(P.free.left + 10, Math.min(fn, ot - se.offsetWidth - 10)), ii = P.free.top + P.free.height, ri = Qe + se.offsetHeight + 24 < ii, jr = fn === Cn ? 0 : ri ? 20 : -se.offsetHeight - 10, Wr = Math.max(P.free.top + 12, Math.min(Qe + jr, ii - se.offsetHeight - 10));
          se.style.setProperty("--pin-x", `${fn - Cn}px`), se.style.setProperty("--pin-y", `${Qe - Wr}px`), se.style.transform = `translate(${Cn}px, ${Wr}px)`;
        } else
          se.style.transform = `translate(${Ze}px, ${Qe}px)${je ? " translateX(-100%)" : ""}`;
      }
      for (const [Ke, ze] of (S.current.sizes ?? []).entries()) {
        const se = O.current[Ke], Ge = ee.current[Ke];
        if (Ge && (Ge.style.visibility = "hidden"), !se) continue;
        const Se = !me || !P.localBox || P.explode ? null : vS(me, P.changeBox ?? P.localBox, ze.axis, I, P.lastW, P.lastH);
        if (!Se || Se.edge[0] < 0 || Se.edge[0] > P.lastW || Se.edge[1] < 0 || Se.edge[1] > P.lastH) {
          se.style.visibility = "hidden";
          continue;
        }
        se.style.visibility = "visible", se.dataset.dx = String(Se.dir[0]), se.dataset.dy = String(Se.dir[1]), se.dataset.pxMm = String(Se.pxPerMm);
        const [Ze, ot] = Se.out, je = se.offsetWidth / 2, Qe = se.offsetHeight / 2;
        if (ze.line && Ge) {
          const [Jg, oi, si, e1] = Se.line, [t1, n1, i1] = Ge.querySelectorAll("line");
          for (const [En, qi, fu] of [[t1, Jg, oi], [n1, oi, si], [i1, si, e1]])
            En.setAttribute("x1", String(qi[0])), En.setAttribute("y1", String(qi[1])), En.setAttribute("x2", String(fu[0])), En.setAttribute("y2", String(fu[1]));
          Ge.querySelectorAll("circle").forEach((En, qi) => {
            En.setAttribute("cx", String([oi, si][qi][0])), En.setAttribute("cy", String([oi, si][qi][1]));
          }), Ge.style.visibility = "visible";
          const { left: cu, top: uu, width: r1, height: o1 } = P.free, du = kr(P.covers, Math.max(cu + 4, Math.min((oi[0] + si[0]) / 2 - je, cu + r1 - 2 * je - 4)), Math.max(uu + 4, Math.min((oi[1] + si[1]) / 2 - Qe, uu + o1 - 2 * Qe - 4)), 2 * je, 2 * Qe);
          se.style.transform = `translate(${du[0]}px, ${du[1]}px)`;
          continue;
        }
        const fn = bS + Math.min(Ze ? je / Math.abs(Ze) : 1 / 0, ot ? Qe / Math.abs(ot) : 1 / 0), Cn = Se.edge[0] + Ze * fn - je, ii = Se.edge[1] + ot * fn - Qe, { left: ri, top: jr, width: Wr, height: Qg } = P.free, lu = kr(P.covers, Math.max(ri + 4, Math.min(Cn, ri + Wr - 2 * je - 4)), Math.max(jr + 4, Math.min(ii, jr + Qg - 2 * Qe - 4)), 2 * je, 2 * Qe);
        se.style.transform = `translate(${lu[0]}px, ${lu[1]}px)`;
      }
      B6(S.current.rulers ?? [], P.inside ? P.part : null, I, [P.lastW, P.lastH], P.free, typeof S.current.inside == "object" ? S.current.inside?.box ?? null : null, Tn.current, zt.current), dt(), nh(P, S.current.piece?.index, B.current), SS(P, U.current), CS(P, S.current.playback, j.current, U.current, Pe);
      const ke = [];
      for (const [Ke, ze] of ve.current.entries()) {
        const se = Ve.current[Ke];
        if (!se) continue;
        const Ge = P.sketch?.visible ? P.sketch.localToWorld(ze.point.clone()).project(I) : null, [Se, Ze] = [se.offsetWidth, se.offsetHeight], ot = Ge ? (Ge.x + 1) / 2 * P.lastW - Se / 2 : 0, je = Ge ? (1 - Ge.y) / 2 * P.lastH - Ze / 2 : 0, Qe = !!Ge && Ge.z <= 1 && ke.every(([fn, Cn, ii, ri]) => ot > ii || ot + Se < fn || je > ri || je + Ze < Cn);
        se.style.visibility = Qe ? "visible" : "hidden", Qe && (se.style.transform = `translate(${ot}px, ${je}px)`, ke.push([ot - 4, je - 4, ot + Se + 4, je + Ze + 4]));
      }
    }, P.render = (oe) => {
      oe || (P.shade = !0), !(!P.renderer || P.raf) && (P.raf = requestAnimationFrame(Br));
    };
    const eu = (oe, me) => {
      const Pe = Math.floor(oe), ke = Math.floor(me);
      !Pe || !ke || Pe === P.lastW && ke === P.lastH || (P.lastW = Pe, P.lastH = ke, P.renderer?.setSize(Pe, ke, !1), tu(!0));
    }, tu = (oe) => {
      const me = S.current.free?.current?.getBoundingClientRect(), Pe = v.getBoundingClientRect(), ke = me?.width && me.height ? { left: me.left - Pe.left, top: me.top - Pe.top, width: me.width, height: me.height } : { left: 0, top: 0, width: P.lastW, height: P.lastH }, Ke = (S.current.covers ?? []).flatMap(({ current: ze }) => {
        const se = ze?.getBoundingClientRect();
        return se?.width && se.height > ke.height * (P.beside ? 0.28 : 0.34) ? [se.left - Pe.left - 16 - ke.left] : [];
      });
      P.beside = Ke.length > 0, me && (ke.width = Math.max(ke.width / 2, Math.min(ke.width, ...Ke))), me && (v.style.setProperty("--free-left", `${ke.left}px`), v.style.setProperty("--free-bottom", `${P.lastH - ke.top - ke.height}px`)), mS(P, ke, !!S.current.camera || P.touched || !!P.nudgeRaf || !!P.before, oe || !P.free.width);
    }, nu = new ResizeObserver((oe) => {
      const me = oe[oe.length - 1].contentRect;
      eu(me.width, me.height);
    });
    nu.observe(v), eu(v.clientWidth, v.clientHeight);
    const ws = S.current.free?.current, bs = ws ? new ResizeObserver(() => {
      v.clientWidth === P.lastW && v.clientHeight === P.lastH && tu(!1);
    }) : null;
    ws && bs?.observe(ws), P.watch = (oe) => bs?.observe(oe);
    const iu = P.report = () => {
      P.camTimer = null, P.controls && S.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray()
      });
    }, vs = () => {
      P.before && (P.before = null, S.current.onTurned?.());
    }, ru = () => {
      P.render(!0), !(P.quiet || !P.part && !P.sketch) && (P.touched = !0, ne(null), vs(), P.camTimer && clearTimeout(P.camTimer), P.explode || (P.camTimer = setTimeout(iu, 250)));
    };
    P.controls?.addEventListener("change", ru);
    function Zg(oe) {
      if (!P.controls || !(P.part || P.sketch)) return;
      const me = Kn(P), Pe = me.position.clone().sub(me.target);
      P.controls.stopMotion(), P.quiet = !0, ur(P), oe && !$c(P) ? Rr(P.camera, P.controls, P.box, Pe) : Bc(P), So(P), P.quiet = !1, P.touched = !0, ne(null), vs(), Di(P, me, P.report);
    }
    const ou = () => {
      P.hand = !0, P.nudgeRaf && (cancelAnimationFrame(P.nudgeRaf), P.nudgeRaf = 0, P.quiet = !1, vs());
    }, su = () => {
      P.hand = !!P.controls?.hasPointer() || !!un?.holds();
    };
    P.controls?.addEventListener("start", ou), P.controls?.addEventListener("end", su);
    const au = new MutationObserver(() => {
      L.background = new ge(Fi().stage), P.plate && Rn(P, P.plateSize), P.sketch && y6(P.sketch), Mo(P, P.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), we.tint(), P.render();
    });
    return au.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      au.disconnect(), nu.disconnect(), bs?.disconnect(), clearTimeout(Yt), ni.remove(), P.names?.dispose(), P.names = null, dn && (dn.current = null), P.freeRaf && cancelAnimationFrame(P.freeRaf), P.outline?.dispose(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), iu()), P.generation++, P.targetGeneration++;
      for (const oe of [P.rims, P.ruler, P.picks, P.hover, P.trail]) Ce(oe);
      P.controls?.removeEventListener("change", ru), P.controls?.removeEventListener("start", ou), P.controls?.removeEventListener("end", su), cn?.(), un?.leave(), P.controls?.dispose(), Ye.dispose(), we.dispose(), fl(P);
      for (const oe of Z.children) Ce(oe);
      rr(P), Ao(P), P.part && Ce(P.part), P.sketch && Ce(P.sketch), P.change && Ce(P.change), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && Ce(P.plate), Xe?.removeEventListener("webglcontextrestored", Gi), P.renderer && ig(P.renderer), delete v.__nurbViewer, M.current = null;
    };
  }, []), $(() => {
    const v = M.current;
    if (!v || !v.controls) return;
    const L = ++v.generation;
    rr(v);
    const I = () => {
      v.part && (v.root.remove(v.part), v.ghost && v.part.remove(v.ghost), Ce(v.part), v.part = null, v.localBox = null);
    };
    if (!t && !e.comparison) {
      Yf(v), I(), Zi(v, null), ln(v, null), v.pieces = 0, S.current.onPieces?.([]), Rn(v, S.current.bed), Zf(v), v.cut.detach(), Qi(v, [], null, null), Vn(v, S.current.section);
      return;
    }
    const G = new hu();
    (e.comparison ? G.parseAsync(Uint8Array.from(atob(e.comparison.glb), (W) => W.charCodeAt(0)).buffer, "") : G.loadAsync(t)).then((W) => {
      if (L !== v.generation) {
        Ce(W.scene);
        return;
      }
      const Q = wM(W.scene, v.plane, Le), fe = v.stands;
      if (v.stands = S.current.inUse && W.asset?.extras?.stands || null, v.stands ? (kM(Q, v.stands), v.root.quaternion.copy(vM(v.stands))) : fe && v.root.quaternion.setFromUnitVectors(new D(...S.current.up ?? [0, 0, 1]).normalize(), new D(0, 0, 1)), v.root.updateMatrixWorld(!0), v.loaded = L, v.loadedUrl = t ?? void 0, !Q.children.length) {
        I(), Ce(Q), v.cut.detach(), Qi(v, [], null, null), Vn(v, S.current.section);
        return;
      }
      Yf(v);
      const ce = v.part;
      ce && v.ghost && ce.remove(v.ghost), v.ghost && Q.add(v.ghost), ua(Q, fa(S.current)), S.current.comparison && th(Q, S.current.comparison.layer), v.hardware = S.current.hardware ?? !0, S.current.seeThrough && Zs(Q, !0), v.root.add(Q, v.rims), v.part = Q, v.localBox = wS(Q), Zi(v, null), ln(v, null);
      const Me = Nc(Q);
      v.pieces = Me.length, da(v, Q, S.current.hiddenPieces ?? []), sa(v, S.current.names), Xf(v, S.current.camera), ra(v, S.current.explode ?? 0, S.current.up), v.posed = "", oa(v, S.current.playback, { ...S.current, section: null }), Mo(v, S.current.playback, S.current.trail), S.current.onPieces?.(Me), ue((Xe) => Xe + 1), Rn(v, S.current.bed), eh(v, S.current.purge, A), N.current = S.current.camera ?? null, Zi(v, S.current.change), v.cut.detach(), Vn(v, S.current.section), ca(v, S.current), Qi(v, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const Ye = v.sketch;
      aa(v, S.current.sketch, null);
      const we = ce && Ye ? new xe().add(ce, Ye) : ce ?? Ye;
      we && (v.root.add(we), la(v, we, Q, !!S.current.instantSwap));
      const { inside: P } = S.current;
      P && P !== "soon" ? Qf(v, P) : Ao(v), S.current.follow && (qf(v, !0), Kf(v, S.current.follow, S.current.onTurned)), v.render();
    }).catch((W) => {
      if (L !== v.generation) return;
      Zi(v, S.current.change), S.current.comparison?.failed();
      const Q = v.sketch;
      aa(v, S.current.sketch, null), la(v, Q, v.sketch, !0), v.render(), console.warn(`ViewerIsland: could not load ${t}`, W);
    });
  }, [t, e.comparison?.glb]), $(() => {
    const v = M.current;
    !v || !e.comparison || (th(v.part, e.comparison.layer), v.render());
  }, [e.comparison?.layer]), $(() => {
    const v = M.current;
    if (!v) return;
    const { sketch: L } = S.current;
    if (t && v.loaded !== v.generation || !L && !v.sketch) return;
    rr(v);
    const I = v.sketch;
    aa(v, L, S.current.camera), v.part || Rn(v, S.current.bed), la(v, I, v.sketch, !1), v.render();
  }, [e.sketch?.id]);
  const it = JSON.stringify(e.change ?? null);
  $(() => {
    const v = M.current;
    !v || t && v.loaded !== v.generation || !e.change && !v.change || (Zi(v, e.change), v.render());
  }, [it]);
  const rt = (i ?? [0, 0, 0]).join(",");
  $(() => {
    const v = M.current;
    if (!v || !v.controls) return;
    const L = ++v.targetGeneration;
    if (v.ghost && (v.ghost.parent?.remove(v.ghost), v.ghost.geometry.dispose(), v.ghost.material.dispose(), v.ghost = null), !n) {
      v.render();
      return;
    }
    new hu().loadAsync(n).then((I) => {
      if (L !== v.targetGeneration) {
        Ce(I.scene);
        return;
      }
      const G = sS(I.scene);
      if (!G) return;
      G.attributes.normal || G.computeVertexNormals();
      const Z = new re(
        G,
        new Gt({
          color: Le.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Tt,
          clippingPlanes: [v.plane]
        })
      );
      Z.name = "target";
      const W = rt.split(",").map(Number);
      Z.position.set(W[0], W[1], W[2]), v.ghost = Z, v.part?.add(Z), v.render();
    }).catch(() => {
    });
  }, [n, rt]), st(() => {
    const v = M.current;
    v && ca(v, S.current);
  }, [t, e.holes, e.activeSize]), st(() => {
    T.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Et = e.follow?.id;
  st(() => {
    const v = M.current;
    v && qf(v, !!Et);
  }, [Et]);
  const Nt = V(e.posedBy);
  st(() => {
    const v = M.current;
    if (!v) return;
    const L = v.loadedUrl === t ? e.playback : void 0, I = Nt.current !== e.posedBy;
    I && !Nt.current && (v.recut = v.cut.keep()), I && !e.posedBy && (v.recut?.(), v.recut = null), Nt.current = e.posedBy, oa(v, L, I ? { ...S.current, section: null } : S.current), Mo(v, L, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), st(() => {
    const v = M.current;
    v && dg(v, e.measurement);
  }, [e.measurement]), st(() => {
    const v = M.current;
    v && fg(v, e.selected);
  }, [e.selected]), $(() => {
    const v = M.current;
    v && !e.measuring && Fn(v, null);
  }, [e.measuring]), $(() => {
    const v = M.current;
    !v || v.loaded !== v.generation || Qi(v, r ?? [], s, o);
  }, [r, s, o]), $(() => {
    const v = M.current;
    v && (ua(v.part, g), v.render());
  }, [g]), $(() => M.current?.render(!0), [e.motionHandles]), $(() => {
    const v = M.current;
    v && (v.hardware = e.hardware ?? !0, _i(v), v.render());
  }, [e.hardware]), $(() => {
    const v = M.current;
    v && (v.floorGrid = e.floorGrid ?? !0, v.openFloor = !!e.openFloor, v.keptClear = e.keptClear, v.tower = e.tower, v.floorGrid || fl(v), Rn(v, a), Zf(v), v.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const Jn = !!e.seeThrough;
  $(() => {
    const v = M.current;
    v?.part && (rr(v), Zs(v.part, Jn), v.render());
  }, [Jn]);
  const ei = typeof e.inside == "string" ? e.inside : e.inside?.id;
  $(() => {
    const v = M.current;
    if (!v || t && v.loaded !== v.generation) return;
    const { inside: L } = S.current;
    if (L && L !== "soon") return Qf(v, L);
    if (!(!v.controls || !v.inside && !v.outside)) {
      if (Ao(v), v.part && (Zs(v.part, !!S.current.seeThrough), da(v, v.part, S.current.hiddenPieces ?? []), ua(v.part, fa(S.current))), v.outside && !L) {
        const I = Kn(v);
        v.quiet = !0, v.camera.position.copy(v.outside.position), v.controls.target.copy(v.outside.target), v.controls.update(), v.quiet = !1, v.outside = null, Di(v, I);
      }
      v.render();
    }
  }, [ei]);
  const yt = V(d);
  $(() => {
    const v = M.current, L = yt.current;
    yt.current = d, !(!v || d === void 0 || d === L || v.before) && gS(v);
  }, [d]), $(() => {
    const v = M.current;
    v && eh(v, f, A);
  }, [f, a?.[0], a?.[1]]), $(() => {
    let v = null;
    const L = () => {
      x(!0), v && clearTimeout(v), v = setTimeout(() => x(!1), Q6);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), v && clearTimeout(v);
    };
  }, []), $(() => {
    const v = M.current;
    v && (v.pitch = w ? Z6 : Wf, Rn(v, S.current.bed), v.render());
  }, [w]);
  const Ui = (l ?? [0, 0, 1]).join(",");
  $(() => {
    const v = M.current;
    if (!v) return;
    const L = new D(...Ui.split(",").map(Number)).normalize();
    v.root.quaternion.setFromUnitVectors(L, new D(0, 0, 1)), v.root.updateMatrixWorld(!0), v.part && (Xf(v, S.current.camera), ra(v, v.explode, S.current.up), Rn(v, S.current.bed), Vn(v, S.current.section), ca(v, S.current), Qi(v, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), v.render();
  }, [Ui]), $(() => {
    const v = M.current;
    if (v) {
      v.measured.length && v.explode !== (h ?? 0) && S.current.onMeasure?.(null), ra(v, h ?? 0, S.current.up), !h && v.touched && v.report(), !h && v.loadedUrl === t && oa(v, S.current.playback, { ...S.current, section: null });
      for (const L of v.picks.children) L.matrixWorldNeedsUpdate = !0;
    }
  }, [h]), $(() => {
    const v = M.current;
    v && Vn(v, c);
  }, [c]);
  const ti = e.screen ? JSON.stringify(e.screen) : null;
  $(() => {
    const v = M.current, L = ti && v?.part ? E6(v.part, JSON.parse(ti)) : null;
    if (!(!v || !L))
      return v.render(!0), () => {
        L(), M.current === v && v.render(!0);
      };
  }, [ti, H]);
  const Pt = e.flow ?? null;
  $(() => {
    const v = M.current, L = Pt && v?.part ? S6(v.part, Pt) : null;
    if (!v || !L || !Pt) return;
    let I = 0;
    const G = performance.now(), Z = An(), W = () => {
      L(Z ? 1.01 : Math.min((performance.now() - G) / (Pt.seconds * 1e3), 1) * 1.01), v.render(), !Z && performance.now() - G < Pt.seconds * 1e3 && (I = requestAnimationFrame(W));
    };
    W();
    const Q = setTimeout(() => {
      L(0), v.render();
    }, Pt.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(I), clearTimeout(Q), L(0), M.current === v && v.render();
    };
  }, [Pt?.key]);
  const qg = (e.hiddenPieces ?? []).join(",");
  $(() => {
    const v = M.current;
    v?.part && (da(v, v.part, S.current.hiddenPieces ?? []), sa(v, S.current.names), Vn(v, S.current.section));
  }, [qg]);
  const zr = !!e.names, Kc = V(zr);
  $(() => {
    const v = M.current;
    !v || Kc.current === zr || (Kc.current = zr, sa(v, S.current.names), So(v));
  }, [zr]), $(() => {
    const v = M.current;
    v && Kf(v, S.current.follow, S.current.onTurned);
  }, [Et]), st(() => {
    const v = M.current;
    v && (nh(v, e.piece?.index, B.current), v.render());
  }, [e.piece]);
  const Yc = !!e.onPick || !!e.measuring;
  $(() => {
    const v = M.current;
    v && Yc && ln(v, null);
  }, [Yc]), $(() => {
    const v = M.current;
    if (!v || !(v.part || v.sketch) || !u || oS(u, N.current) || (N.current = u, v.before)) return;
    v.nudgeRaf && cancelAnimationFrame(v.nudgeRaf), v.nudgeRaf = 0, v.quiet = !0;
    const L = Fc(v, u, v.box);
    v.quiet = !1, L && v.render();
  }, [u]);
  function Kg(v) {
    const L = M.current;
    if (!(!L?.controls || !(L.part || L.sketch))) {
      if (L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.nudgeRaf = 0, L.quiet = !1, L.controls.stopMotion(), ur(L), v === "home")
        hg(L);
      else {
        const I = L.camera.position.distanceTo(L.controls.target);
        L.box.getCenter(L.controls.target), L.camera.position.fromArray(v), v[0] === 0 && v[1] === 0 && (L.camera.position.y = -1e-6), L.camera.position.setLength(I).add(L.controls.target), L.controls.update();
      }
      So(L);
    }
  }
  function Yg(v) {
    const L = M.current;
    if (!L?.controls || !L.part) return;
    const I = { position: L.camera.position.clone(), target: L.controls.target.clone() };
    L.controls.stopMotion(), ur(L);
    const { position: G, target: Z } = sg(v, L.part, L.camera);
    L.quiet = !0, L.camera.position.copy(G), L.controls.target.copy(Z), L.controls.update(), L.quiet = !1, L.touched = !0, L.before && (L.before = null, S.current.onTurned?.()), Di(L, I, () => {
      ne(v.name), L.report();
    }), L.render(!0);
  }
  function Xc() {
    const v = M.current;
    v?.before && (v.nudgeRaf && cancelAnimationFrame(v.nudgeRaf), v.nudgeRaf = 0, v.quiet = !1, v.before = null, S.current.onTurned?.());
  }
  const Hi = (v, L) => {
    const I = k.current?.getBoundingClientRect();
    if (!I?.width || !I.height) return null;
    const G = new zh();
    return G.setFromCamera(
      new pt((v.clientX - I.left) / I.width * 2 - 1, -((v.clientY - I.top) / I.height) * 2 + 1),
      L.camera
    ), G;
  };
  function $r(v, L, I, G = !1, Z = I) {
    const W = (v.part?.children ?? []).filter((P) => P.isMesh && P.visible), Q = (P) => !v.cut.on || v.plane.distanceToPoint(P.point) >= 0, fe = L.intersectObjects(W.filter((P) => !at(P.name)), !1).find(Q), ce = Z ? L.intersectObjects(W.filter((P) => P.name === "context"), !1).find(Q) : void 0, Me = ce && (!fe || ce.distance < fe.distance) ? ce : fe, Ye = (P) => 2 * Math.tan(Fe.degToRad(v.camera.fov / 2)) * P / (v.free.height || v.lastH || 1);
    if (v.part && !v.cut.on) {
      const P = p4(L.ray.clone().applyMatrix4(v.part.matrixWorld.clone().invert()), W.filter((cn) => !at(cn.name)));
      if (P && (!Me || Me.distance > P.far && P.found.feature.across < Ye(P.far) * 40)) return P.found;
    }
    if (!Me?.face || Me.faceIndex == null) return null;
    const we = Ye(v.camera.position.distanceTo(Me.point));
    return br(Me.object, Me.faceIndex, Me.object.worldToLocal(Me.point.clone()), Me.face.normal, I ? we * (G ? 14 : 7) : 0, Me === fe ? "part" : "object");
  }
  function Zc(v, L, I) {
    const G = I ?? $r(v, L, !1, !1, !0);
    if (!G) return null;
    const Z = G.feature.on === "object" || ["spot", "curved"].includes(G.feature.kind), W = Z ? h4(G) : G, Q = Z ? [W] : m4(W, v.part.children.filter((ce) => ce.isMesh && !at(ce.name))), fe = `${W.mesh.uuid}:${W.shape.slice(0, 9).join()}`;
    return v.chosen = { id: fe, found: Q }, { ...W.feature, id: fe, count: Q.length };
  }
  function Xg(v, L, I) {
    if ($r(v, L, !1)?.feature.kind === "hole") return null;
    const G = (v.part?.children ?? []).filter((fe) => fe.isMesh && fe.visible && !at(fe.name)), Z = (v.part?.children ?? []).filter((fe) => fe.isMesh && fe.visible && fe.name === "context"), W = L.intersectObjects([...G, ...Z], !1).find((fe) => !v.cut.on || v.plane.distanceToPoint(fe.point) >= 0);
    if (!W?.face || W.faceIndex == null || W.object.name === "context") return null;
    const Q = 2 * Math.tan(Fe.degToRad(v.camera.fov / 2)) * v.camera.position.distanceTo(W.point) / (v.free.height || v.lastH || 1);
    return T4(G, W.object, W.faceIndex, W.object.worldToLocal(W.point.clone()), W.face.normal, Q * (I ? 14 : 7));
  }
  function Qc(v, L) {
    const I = (v.part?.children ?? []).filter((W) => W.isMesh && W.visible && !at(W.name)), G = L.intersectObjects(I, !1)[0];
    if (!G?.face) return;
    const Z = G.object.userData.piece?.index;
    return E4(I.filter((W) => W.userData.piece?.index === Z), {
      mesh: G.object,
      point: G.object.worldToLocal(G.point.clone()),
      normal: G.face.normal
    });
  }
  function Jc(v, L) {
    const I = S.current.playback;
    if (!I || !L || !v.part || v.loadedUrl !== t || v.loaded !== v.generation) return;
    const G = L.intersectObjects(v.part.children.filter((Q) => Q.visible && Q.isMesh), !1).find((Q) => !v.cut.on || v.plane.distanceToPoint(Q.point) >= 0), Z = G?.object.userData.piece;
    if (!G || !Z) return;
    const W = I.tracks.findIndex((Q) => Q.pieces.includes(Z.index));
    if (W >= 0) return { index: W, piece: Z, point: G.point };
  }
  const ln = (v, L, I, G = "") => {
    const Z = q.current, W = k.current?.getBoundingClientRect();
    if (Z && W && L && I) {
      Z.textContent = Tc(L) + G;
      const Q = Math.min(I.clientX - W.left + 14, W.width - Z.offsetWidth - 8), fe = Math.min(I.clientY - W.top + 14, W.height - Z.offsetHeight - 8);
      Z.style.transform = `translate(${Q}px, ${fe}px)`, Z.style.visibility = "visible";
    } else Z && (Z.style.visibility = "hidden");
    k.current && (k.current.style.cursor = L ? "pointer" : ""), !(L === v.lit || !v.part) && (v.lit = L, FM(v.part, L), v.render(!0));
  };
  return /* @__PURE__ */ E(
    "div",
    {
      ref: k,
      className: K("chrome relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (v) => {
        const L = M.current, I = S.current.playback;
        if (T.current = null, C.current = v.isPrimary === !1 || L?.controls?.enabled === !1 ? null : [v.clientX, v.clientY], !C.current || !I || !L?.part || v.target !== L.renderer?.domElement || v.button !== 0 || v.shiftKey || v.ctrlKey || v.metaKey) return;
        const G = Jc(L, Hi(v, L));
        if (!G) return;
        L.controls?.stopMotion();
        const Z = I.tracks[G.index], { width: W, height: Q } = v.currentTarget.getBoundingClientRect();
        T.current = {
          id: v.pointerId,
          origin: new pt(v.clientX, v.clientY),
          index: G.index,
          active: !1,
          start: Z === I.track ? I.frame : Z.positions.indexOf(Z.at),
          path: qM(Z, G.piece.index, G.point, L.part, L.camera, W, Q)
        };
      },
      onLostPointerCapture: () => {
        T.current = null;
      },
      onPointerCancel: () => {
        T.current = C.current = null;
      },
      onPointerMove: (v) => {
        const L = M.current, I = T.current, { onPiece: G, onPick: Z, playback: W } = S.current;
        if (I && W && I.id === v.pointerId) {
          const ce = new pt(v.clientX, v.clientY).sub(I.origin);
          if (!I.active) {
            if (ce.length() <= 5) return v.stopPropagation();
            if (C.current = null, L && ln(L, null), Math.abs(ce.cross(I.path)) > Math.abs(ce.dot(I.path))) {
              T.current = null;
              return;
            }
            I.active = !0, v.currentTarget.style.cursor = "grabbing";
          }
          v.stopPropagation();
          const Me = W.tracks[I.index], Ye = Me.positions.length - 1, we = Math.round(ce.dot(I.path) / I.path.lengthSq() * Ye);
          Xc(), W.seek(Me, Math.max(0, Math.min(Ye, I.start + we)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!L?.part || v.buttons || v.target !== L.renderer?.domElement) return;
          const ce = Hi(v, L);
          return Fn(L, ce && Qc(L, ce) || null);
        }
        if (S.current.measuring) {
          if (!L?.part || v.buttons || v.target !== L.renderer?.domElement) return;
          const ce = Hi(v, L);
          return Fn(L, ce && $r(L, ce, !0));
        }
        if (!L?.part || !L.pieces || !G && !W || Z || v.buttons) return;
        const Q = Hi(v, L), fe = Jc(L, Q);
        fe ? (ln(L, fe.piece.part || null, v, " · Drag to move"), v.currentTarget.style.cursor = "grab") : ln(L, Q && G && df(L.part, Q, L.plane, L.cut.on)?.part || null, v);
      },
      onPointerLeave: () => {
        const v = M.current;
        v && (ln(v, null), Fn(v, null));
      },
      onPointerUp: (v) => {
        T.current && (v.currentTarget.style.cursor = ""), T.current = null;
        const L = C.current;
        C.current = null;
        const I = M.current, { onHighlight: G, onPick: Z, onPiece: W, measuring: Q, onMeasure: fe, onSelect: ce, onSide: Me, onHand: Ye } = S.current;
        if (!L || !I || !G && !Z && !W && !Q && !ce && !Me || Math.hypot(v.clientX - L[0], v.clientY - L[1]) > 5) return;
        const we = Hi(v, I);
        if (!we) return;
        if (Me) {
          if (v.button !== 0 || I.loaded !== I.generation) return;
          const Re = Qc(I, we);
          return Re === void 0 ? void 0 : (Fn(I, null), Me(Re && { normal: Re.feature.normal, piece: Re.feature.piece }));
        }
        if (Q) {
          if (v.button !== 0 || I.loaded !== I.generation) return;
          const Re = $r(I, we, !0, v.pointerType === "touch");
          if (!Re) return;
          I.measured = I.measured.length === 1 ? [I.measured[0], Re] : [Re], Fn(I, null), fe?.(v4(I.measured[0], I.measured[1], I.explode > 0 || I.previewing));
          return;
        }
        if (Z) {
          if (v.button !== 0 || I.loaded !== I.generation) return;
          const Re = (I.part?.children ?? []).filter((dt) => dt.isMesh && dt.visible), Br = (dt) => !I.cut.on || I.plane.distanceToPoint(dt.point) >= 0, ni = we.intersectObjects(Re.filter((dt) => !at(dt.name)), !1).find(Br), Yt = ni ?? we.intersectObjects(Re.filter((dt) => dt.name === "context"), !1).find(Br);
          if (Yt?.face) {
            const dt = Yt.object.worldToLocal(Yt.point.clone()), dn = Yt.face.normal;
            Z({ point: [dt.x, dt.y, dt.z], normal: [dn.x, dn.y, dn.z], on: ni ? "part" : "object" });
          }
          return;
        }
        const P = I.marks.visible ? we.intersectObjects(I.glows, !1).find((Re) => !I.cut.on || I.plane.distanceToPoint(Re.point) >= 0) : void 0, Xe = v.shiftKey;
        if (P && !Xe) {
          G?.(P.object.userData.finding);
          return;
        }
        const cn = W && I.part ? df(I.part, we, I.plane, I.cut.on) : null, un = Ye && v.button === 0 && I.loaded === I.generation ? Xg(I, we, v.pointerType === "touch") : null;
        Ye?.(!Xe && un?.spot || null, cn);
        const Gi = un?.spot.kind === "round" ? un.found : void 0;
        if (cn && W && !Xe) {
          ln(I, null), W(cn, I.loaded === I.generation ? Zc(I, we, Gi) : null);
          return;
        }
        if (W?.(null), ce && v.button === 0 && I.loaded === I.generation) {
          const Re = Zc(I, we, Gi);
          (Re || !Xe) && ce(Re, Xe);
        }
        G?.(null);
      },
      children: [
        de.map((v, L) => /* @__PURE__ */ m(
          "div",
          {
            ref: (I) => {
              R.current[L] = I;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (I) => I.stopPropagation(),
            onPointerUp: (I) => I.stopPropagation(),
            children: v.node
          },
          v.key
        )),
        nt.some((v) => v.line) ? /* @__PURE__ */ m("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: nt.map((v, L) => /* @__PURE__ */ E("g", { ref: (I) => {
          ee.current[L] = I;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ m("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ m("line", {}),
          /* @__PURE__ */ m("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ m("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ m("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, v.key)) }) : null,
        nt.map((v, L) => /* @__PURE__ */ m(
          "div",
          {
            ref: (I) => {
              O.current[L] = I;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (I) => I.stopPropagation(),
            onPointerUp: (I) => I.stopPropagation(),
            onWheel: (I) => k.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", I.nativeEvent)),
            children: v.node
          },
          v.key
        )),
        e.rulers?.length ? /* @__PURE__ */ m("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((v, L) => /* @__PURE__ */ E("g", { ref: (I) => {
          Tn.current[L] = I;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ m("line", {}),
          /* @__PURE__ */ m("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ m("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, v.key)) }) : null,
        e.rulers?.map((v, L) => /* @__PURE__ */ m("div", { ref: (I) => {
          zt.current[L] = I;
        }, className: "pointer-events-none absolute top-0 left-0 z-10", style: { visibility: "hidden" }, children: v.node }, v.key)),
        e.piece ? /* @__PURE__ */ m(
          "div",
          {
            ref: B,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (v) => v.stopPropagation(),
            onPointerUp: (v) => v.stopPropagation(),
            onPointerMove: (v) => v.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        te.map(({ text: v }, L) => /* @__PURE__ */ m(
          "div",
          {
            ref: (I) => {
              Ve.current[L] = I;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: v
          },
          v
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((v, L) => v.run ? null : /* @__PURE__ */ m(
          u4,
          {
            ref: (I) => {
              j.current[L] = I;
            },
            track: v,
            frame: v === e.playback.track ? e.playback.frame : v.positions.indexOf(v.at),
            path: () => M.current ? ug(M.current, v) : [],
            onSeek: (I) => {
              Xc(), S.current.playback?.seek(v, I, !0);
            }
          },
          L
        )),
        c && e.onSection ? /* @__PURE__ */ m(
          Y6,
          {
            ref: U,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const v = M.current;
              return v ? v.cut.handle(v.camera, v.lastW, v.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ m(
          "div",
          {
            ref: q,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ E(
          "div",
          {
            className: K("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              w && e.floorGrid !== !1 && /* @__PURE__ */ m("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ E("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ m("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ m(
                U4,
                {
                  cube: b,
                  snap: Kg,
                  views: e.views,
                  at: pe,
                  onView: Yg,
                  onSave: e.onSaveView && t ? async (v) => {
                    const L = M.current;
                    !L?.controls || !L.part || (await e.onSaveView?.(X6(v, L.part, L.camera, L.controls.target)), ne(v));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (v) => {
                    await e.onRemoveView?.(v), ne(null);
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
const zn = [
  { smooth: !0, thin: !1, plain: !1, shadow: !0, pixels: 1 / 0 },
  { smooth: !1, thin: !0, plain: !1, shadow: !0, pixels: 13e5 },
  { smooth: !1, thin: !0, plain: !0, shadow: !1, pixels: 6e5 }
], [pg, ES] = [40, 120], NS = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let to;
function PS() {
  if (to !== void 0) return to;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return to = !!t && NS.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), to;
}
let ih = 0;
const rh = /* @__PURE__ */ new Map();
async function DS(e, t) {
  const n = rh.get(e);
  if (n !== void 0) return zn[n];
  const i = zn.length - 1;
  for (let r = PS() ? i : ih; r <= i; r++) {
    const s = await t(zn[r]);
    if (s === null) return zn[r];
    if (!(s > (r < i ? pg : ES)))
      return ih = r, rh.set(e, r), zn[r];
  }
  return null;
}
const be = (e) => new D(e[0], e[1], e[2]);
function mg(e, t, n, i) {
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
const _t = mg(0.65, 0, 0.35, 1), yi = mg(0.23, 1, 0.32, 1), ha = (e) => e, ae = (e, t, n) => Fe.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class LS {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = be(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: be(o), turn: a ? new wt().setFromAxisAngle(be(a).normalize(), a[3]) : new wt(), give: l ?? 0 }));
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
    const [o, a] = [n[Math.max(s - 1, 0)], n[s]], l = s ? ae(t, i[s - 1], i[s]) : 1, c = o.off.clone().lerp(a.off, l), u = o.turn.clone().slerp(a.turn, l);
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Fe.lerp(o.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. One that somebody has `known` for a while is turned in quicker. */
  plan(t, n = !1) {
    const i = [];
    let r = 0;
    const s = (h, p, g, y = _t) => {
      i.push({ t0: r, t1: r += g, from: h, to: p, ease: y });
    }, o = (h) => Fe.clamp(0.55 + 0.9 * h / t, 0.55, 1.35), { kind: a, held: l, threaded: c } = this.part, { rows: u, at: d, stops: f } = this;
    for (let h = 1; h < f.length; h++) {
      const [p, g] = [f[h - 1], f[h]];
      h > 1 && (r += 0.14);
      const y = Math.max(p, g - Math.max(l ?? 0, 0.03 * t));
      if (h < f.length - 1) s(p, g, o(g - p));
      else if (a === "screw")
        s(p, y, 0.4), r += 0.04, s(y, g, n ? 0.9 : 1.3, ha);
      else if (a === "thread") {
        const x = Math.max(p, g - (c ?? 0));
        s(p, x, 0.7), r += 0.08, s(x, g, 1.6);
      } else if (a === "heat")
        s(p, y, 0.5), r += 0.2, s(y, g, 1.3, ha);
      else if (a === "snap" && u.some((x) => x.give)) {
        const x = u.flatMap((k, M) => k.give ? [M] : []), [w, b] = [Math.max(p, d[Math.max(x[0] - 1, 0)]), d[Math.min(x[x.length - 1] + 1, d.length - 1)]];
        s(p, w, o(w - p)), r += 0.1, s(w, b, 0.75, ha), s(b, g, 0.16, yi);
      } else a === "press" ? (s(p, y, o(y - p)), r += 0.14, s(y, g, 0.45)) : s(p, g, o(g - p));
    }
    return { legs: i, seconds: r || (a === "there" ? 0.9 : 0.5) };
  }
}
function RS(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Fe.lerp(r.from, r.to, r.ease(ae(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const IS = (e) => {
  const [t, n] = [be(e.along), be(e.out)];
  return { ...e, at: be(e.at), along: t, out: n, side: new D().crossVectors(t, n) };
};
function OS(e, t, n) {
  const i = new D();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [s, o] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -o);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, s * Fe.clamp(1 - o / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(o) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (o >= r.long * 1.5) continue;
      {
        const u = Fe.clamp(o / r.long, 0, 1);
        c = u * u * (3 - u) / 2 + 1.5 * Math.max(o / r.long - 1, 0);
      }
    }
    e.addScaledVector(r.out, -c * s);
  }
  return e;
}
function FS(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: s }) => be(s[0]).add(be(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(be(s[0]).distanceTo(be(s[1])) / 2, 1e-6), r = Math.acos(Fe.clamp(be(e.toward).normalize().dot(be(t.toward).normalize()), -1, 1));
  return Fe.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const VS = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), zS = 4, Yn = ["screw", "heat"];
function $S(e, t, n) {
  const i = e.looks.flatMap((f, h) => {
    const p = e.parts.filter(({ part: g }) => g.group === h).map((g) => ({ ...g, box: f.box }));
    return p.length ? [{ look: f, items: p }] : [];
  }), r = ({ look: f }) => be(f.toward).normalize(), s = (f, h) => f.items[0].part.kind === h.items[0].part.kind && f.items[0].part.name === h.items[0].part.name && f.look.over === h.look.over, o = (f) => {
    const h = f.map((y) => f.filter((x) => r(y).dot(r(x)) > 0.9).length), { look: p } = f[h.indexOf(Math.max(...h))], g = (y, x) => [0, 1, 2].map((w) => x(...f.map((b) => b.look.box[y][w])));
    return { look: { ...p, box: [g(0, Math.min), g(1, Math.max)], pale: [...new Set(f.flatMap((y) => y.look.pale ?? []))] }, items: f.flatMap(({ items: y }) => y) };
  }, a = [];
  for (let f = 0; f < i.length; ) {
    let h = f + 1;
    for (; h < i.length && s(i[f], i[h]); ) h++;
    if (h - f <= zS) for (h = f + 1; h < i.length && s(i[f], i[h]) && r(i[f]).dot(r(i[h])) > 0.9; ) h++;
    a.push(h - f > 1 ? o(i.slice(f, h)) : i[f]), f = h;
  }
  if (!t) return a;
  const l = a.filter(({ items: f }) => f.every(({ part: h }) => Yn.includes(h.kind))), c = a[a.indexOf(l[0]) - 1], u = n && !!c && a.slice(a.indexOf(c) + 1).every((f) => l.includes(f) && f.look.over === c.look.over && r(f).dot(r(c)) > 0);
  if (!l.length || !u && l.length < 2 && (!c || c.look.over === l[0].look.over)) return a;
  const d = !u && l.filter((f) => !c || f.look.over === c.look.over).sort((f, h) => h.items.length - f.items.length)[0];
  return d ? a.flatMap((f) => f === d ? [{ look: f.look, items: [...f.items, ...l.filter((h) => h !== d).flatMap(({ items: h }) => h)] }] : l.includes(f) ? [] : [f]) : a.flatMap((f) => f === c ? [{ look: f.look, items: [...f.items, ...l.flatMap(({ items: h }) => h.map((p) => ({ ...p, later: !0 })))] }] : l.includes(f) ? [] : [f]);
}
const To = 0.7, gg = 0.3, BS = (e, t) => Yn.includes(e.part.kind) && Yn.includes(t.part.kind) && e.way.axis.dot(t.way.axis) > 0.999;
function jS(e, t, n, i, r = !1, s = !1) {
  let o = 0;
  const a = [];
  return $S(e, r, s).forEach(({ look: l, items: c }, u) => {
    const d = o, f = FS(n, l);
    n = l;
    const h = c.some(({ part: M }) => M.glue?.length) ? [d + f * 0.8, d + f * 0.8 + 0.6] : null, p = h ? h[1] + (i ? 0.2 : 1.2) : d + f + (i ? 0.2 : 0.5), g = new Set(c.filter(({ later: M }) => !M).map(({ part: M }) => M.group)).size > 1, x = g || c.length > 1 && ["screw", "heat", "press"].includes(c[0].part.kind) && !(e.first && u === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / c.length) : 0, w = [];
    let b = 0;
    const k = c.map(({ part: M, way: T, box: C, later: N }, S) => {
      const { legs: A, seconds: R } = T.plan(t, r && s), O = Math.max(p + S * (N ? 0.04 : x), N ? b + 0.1 : 0, ...w.filter((F) => F.part.group !== M.group && !VS(F.box, C) && !(r && BS(F, { part: M, way: T }))).map(({ end: F }) => F));
      return w.push({ box: C, part: M, way: T, end: O + R }), N || (b = Math.max(b, O + R)), { part: M, way: T, legs: A, shown: Math.max(d + f * (e.first && u === 0 ? 0.4 : 0.7) + S * Math.min(x, 0.06), g || N ? O - 0.4 : 0), start: O, end: O + R };
    });
    o = Math.max(...k.map(({ end: M }) => M)) + (i ? 0.1 : 0.3), a.push({ look: l, from: d, until: o, travel: f, items: k, glue: h });
  }), { phases: a, seconds: o + (i ? 0.1 : To + gg) };
}
const [WS, Mr, Wc] = [90, 1.1, 4.2], [pa, _S] = [1.15, 1.5], US = 1.6, HS = 40, oh = 28, no = (e) => e.reduce((t, n) => t + n, 0);
function GS(e, t = WS - Mr - Wc) {
  const n = (o) => e.map(({ seconds: a, again: l }) => Math.max(a / (pa + (_S - pa) * Math.min(Math.max(l ? o : o - 1, 0), 1)), Math.min(a / pa, US)));
  if (no(n(0)) <= t) return n(0);
  const i = n(2);
  if (no(i) > t) return i.map((o) => o * t / no(i));
  let [r, s] = [0, 2];
  for (let o = 0; o < 40; o++) {
    const a = (r + s) / 2;
    no(n(a)) > t ? r = a : s = a;
  }
  return n(s);
}
function qS(e) {
  const t = e.parts.map(({ part: o }) => o).filter(({ kind: o }) => !Yn.includes(o)), n = t.filter(({ kind: o }) => o !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: o }) => o.split(/[,(]/)[0].trim()))].filter((o) => o && o.length <= oh && !/^Piece [A-Z]{1,2}$/.test(o)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > oh ? i[0] : r).replace(/^./, (o) => o.toUpperCase());
}
const io = Math.tan(Fe.degToRad(12)), KS = Math.tan(Fe.degToRad(0.75)), sh = 0.3, ah = 0.45, ma = 2.2, YS = 0.5, XS = [0.589, -0.631, 0.505], { lerp: xi, clamp: wi } = Fe, lh = /* @__PURE__ */ new WeakMap();
function ZS(e) {
  const t = lh.get(e);
  if (t) return t;
  const n = e.attributes.position, i = Array.from({ length: 60 }, (o, a) => {
    const l = 1 - (2 * a + 1) / 60, c = a * Math.PI * (3 - Math.sqrt(5));
    return [Math.sqrt(1 - l * l) * Math.cos(c), Math.sqrt(1 - l * l) * Math.sin(c), l];
  }), r = i.map(() => [-1 / 0, 0]);
  for (let o = 0, a = Math.max(1, Math.floor(n.count / 6e3)); o < n.count; o += a) {
    const [l, c, u] = [n.getX(o), n.getY(o), n.getZ(o)];
    i.forEach(([d, f, h], p) => {
      const g = d * l + f * c + h * u;
      g > r[p][0] && (r[p] = [g, o]);
    });
  }
  const s = [...new Set(r.map(([, o]) => o))].map((o) => new D().fromBufferAttribute(n, o));
  return lh.set(e, s), s;
}
function ro(e, t, n, i = 0) {
  const r = new wt().slerpQuaternions(new wt(), new wt().setFromUnitVectors(e.dir, t.dir), n), s = (c) => xi(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = wi(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: xi(e.over, t.over, n),
    low: xi(e.low, t.low, n),
    lens: xi(e.lens, t.lens, n),
    scale: Math.exp(xi(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function QS(e) {
  const t = () => e.film.map((o) => e.timeline(o, !0).seconds);
  t().reduce((o, a) => o + a, 0) > HS && e.shorten();
  const n = t(), i = GS(e.film.map((o, a) => ({ seconds: n[a], again: e.again(o) })));
  let r = Mr;
  const s = i.map((o) => {
    const a = r;
    return r += o, a;
  });
  return { rates: n.map((o, a) => o / i[a]), marks: s, end: r, seconds: r + Wc };
}
async function o8(e, t, n) {
  let i = null;
  const r = (s) => i?.grade === s ? i : (i?.dispose(), i = t(s));
  try {
    const s = await DS(e, async (o) => n() ? r(o).takes() : null);
    if (s && n()) return r(s);
  } catch {
  }
  return i?.dispose(), null;
}
class JS {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, s = zn[0], o = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = s, this.sharp = o, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new Ri(), this.lens = new Sl(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.cut = [!1, !1, !1, !1], this.frame = (c) => {
      this.raf = 0;
      const u = this.last ? Math.min((c - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = c, this.advance(u)) {
        const p = performance.now();
        this.draw(), this.spent.push(performance.now() - p), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: d, paused: f, mode: h } = this.state;
      h !== "off" && !this.raf && (d && !f || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = QS(i), i.draw(s), this.renderer = ng(s.smooth), this.renderer.setClearColor(0, 0);
    const a = this.renderer.domElement;
    a.className = "block h-full w-full", a.addEventListener("webglcontextlost", this.onLost), t.appendChild(a), t.__nurbSteps = this, this.studio = new tg(this.scene, i.dark), this.studio.furnish(this.renderer, !s.plain), this.studio.simple(this.renderer, s), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const l = i.told.whole;
    this.studio.cast(this.renderer, new De(new D(-l / 2, -l / 2, 0), new D(l / 2, l / 2, l * 0.8)), !i.hangs), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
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
      this.thing.finish(ma), this.renderer.shadowMap.needsUpdate = !0, this.eye = null, this.draw(this.whole());
      const s = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      for (t.flush(); t.getSyncParameter(s, t.SYNC_STATUS) !== t.SIGNALED && !t.isContextLost(); ) await new Promise((o) => setTimeout(o, 1));
      if (t.deleteSync(s), i && (n = Math.min(n, performance.now() - r)), n <= pg) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.domElement.style.opacity = "", this.renderer.setClearColor(0, 1), ig(this.renderer);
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
    this.at = wi(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(t, n, i = !0) {
    this.room = n, this.at = wi(t, 0, this.film.seconds), this.state = { ...this.state, mode: "film", playing: !0, paused: !0, beat: this.beatAt(this.at) }, this.posed = !1, i ? this.draw() : this.aim();
  }
  /** How much of the canvas is seen, for whoever draws it elsewhere. */
  get faint() {
    return this.thing.faint;
  }
  get canvas() {
    return this.renderer.domElement;
  }
  /** How far all that is there goes in the picture, in CSS pixels, as the last moment had it. */
  reach() {
    const { w: t, h: n } = this.size, i = [1 / 0, 1 / 0, -1 / 0, -1 / 0], r = [1 / 0, 1 / 0, -1 / 0, -1 / 0], s = new D();
    this.scene.updateMatrixWorld();
    for (const u of this.thing.root.children)
      if (!(!(u instanceof re) || "isInstancedMesh" in u || !u.visible || u.material.opacity < 0.05))
        for (const d of ZS(u.geometry)) {
          s.copy(d).applyMatrix4(u.matrixWorld).project(this.lens);
          for (const f of u.userData.beside ? [r] : [r, i])
            f[0] = Math.min(f[0], s.x), f[1] = Math.min(f[1], -s.y), f[2] = Math.max(f[2], s.x), f[3] = Math.max(f[3], -s.y);
        }
    let [o, a, l, c] = r;
    if (i[0] < i[2]) {
      const u = Math.max((i[2] - i[0]) * t, (i[3] - i[1]) * n) * 0.8;
      [o, a, l, c] = [Math.max(o, i[0] - u / t), Math.max(a, i[1] - u / n), Math.min(l, i[2] + u / t), Math.min(c, i[3] + u / n)];
    }
    return this.cut = [o > r[0], a > r[1], l < r[2], c < r[3]], { left: (o + 1) * t / 2, top: (a + 1) * n / 2, width: (l - o) * t / 2, height: (c - a) * n / 2 };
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
    const o = wi(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? sh : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < ah ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (o === "step" && a > 1 ? YS : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : ma) && this.say({ playing: !1, seen: a + 1 }), !0;
  }
  // ---- the eye ----
  live() {
    if (this.room) return this.room;
    const [t, n] = [this.host.getBoundingClientRect(), (this.region() ?? this.host).getBoundingClientRect()];
    return { left: n.left - t.left, top: n.top - t.top, width: Math.max(n.width, 40), height: Math.max(n.height, 40) };
  }
  /** Where a point of the design is once it lies on the table, turned over or on its way there. */
  onTable(t, n, i) {
    const { middle: r } = this.thing, [s, o, a] = [n * Math.PI, t.y - r.y, t.z - r.z];
    return new D(t.x - r.x, o * Math.cos(s) - a * Math.sin(s), o * Math.sin(s) + a * Math.cos(s) + r.z - i);
  }
  /** What a look has to have in the picture: what moves, and for a video all else there too. */
  taken(t, n) {
    return this.room ? { toward: n.toward, box: this.thing.whereabouts(t) } : n;
  }
  /** How the eye stands for a look: as near as everything that moves in it allows, and never nearer than a fifth of the thing. */
  seen({ toward: t, box: n }, { over: i, low: r }) {
    const s = this.live(), o = Array.from({ length: 8 }, (g, y) => this.onTable(new D(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, y) => g.add(y), new D()).multiplyScalar(1 / 8), l = be(t).normalize(), c = new D(-l.y, l.x, 0).normalize(), u = new D().crossVectors(l, c), d = this.host.clientHeight || 1, [f, h] = [io * s.width / d, io * s.height / d];
    let p = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, h)));
    for (const g of o)
      g.sub(a), p = Math.max(p, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / h) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * p * io / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: XS, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: be(t.toward).normalize(), at: this.onTable(be(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = _t(ae(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(this.taken(t, c.look), this.thing.stood(t, a, c));
      s = u < 1 ? ro(o, d, u, l) : d, o = d;
    }
    return s;
  }
  lastOf(t) {
    const n = this.thing.timeline(t, !0), i = n.phases[n.phases.length - 1];
    return this.seen(this.taken(t, i.look), this.thing.stood(t, n, i));
  }
  // ---- a frame ----
  /** Poses the pieces when they moved, and says how the eye stands now. */
  set() {
    const { thing: t, going: n, state: i } = this, r = !this.posed;
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return ro(this.from, n.to, _t(ae(n.t, 0, ah)));
    const s = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), o = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rates: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (p, g) => ({ ...p, dir: p.dir.clone().applyAxisAngle(new D(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const p = u < 0 ? 99 : this.at - c;
        return r && t.finish(p, u < 0 ? null : s(d[u - 1])), this.there = o, u < 0 ? f(this.whole(), (1 - this.at / Mr) * -0.25) : f(ro(this.lastOf(d[u - 1]), this.whole(), _t(ae(p, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(p / Wc, 1) * Math.PI)));
      }
      const h = (this.at - a[u]) * l[u];
      return r && t.pose(d[u], h, !0, 0, u ? s(d[u - 1]) : o), this.there = s(d[u]), this.through(d[u], h, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / sh : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? ma : this.t, this.was), this.there = o, this.from ? ro(this.from, this.whole(), _t(ae(this.t, 0, 1.1))) : this.whole());
  }
  draw(t) {
    this.aim(t) && (this.renderer.domElement.style.opacity = `${this.faint}`, this.renderer.render(this.scene, this.lens));
  }
  /** Puts everything in its place, the eye too. `false` where the page has no room. */
  aim(t) {
    const { renderer: n, lens: i, hand: r, host: s, thing: o } = this, [a, l] = [s.clientWidth, s.clientHeight];
    if (!a || !l) return !1;
    (this.size.w !== a || this.size.h !== l) && (this.size = { w: a, h: l }, n.setPixelRatio(Math.min(this.sharp, Math.sqrt(this.grade.pixels / (a * l)))), n.setSize(a, l, !1));
    const c = this.eye = t ?? this.set(), u = Math.sin(c.over * Math.PI) * o.told.whole * 0.22, { middle: d } = o;
    o.root.matrix.makeTranslation(-d.x, -d.y, -d.z), o.root.matrix.premultiply(new et().makeRotationX(c.over * Math.PI)).premultiply(new et().makeTranslation(0, 0, d.z - c.low + u)), o.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(wi(c.dir.z, -1, 1)), h = r.pitch ? wi(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = h - f);
    const p = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new D(Math.cos(h) * Math.cos(p), Math.cos(h) * Math.sin(p), Math.sin(h)), y = xi(KS, io, c.lens), x = c.scale * l / (2 * y), w = o.told.whole;
    i.fov = Fe.radToDeg(Math.atan(y) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(x - w * 3, x * 0.02), i.far = x + w * 6, i.position.copy(c.at).addScaledVector(g, x), i.lookAt(c.at);
    const { room: b } = c;
    return i.setViewOffset(a, l, a / 2 - (b.left + b.width / 2 + r.x), l / 2 - (b.top + b.height / 2 + r.y), a, l), i.updateProjectionMatrix(), i.updateMatrixWorld(), !0;
  }
}
const Qo = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
}), eA = Math.cos(0.5), tA = 0.05, nA = 0.012;
function iA(e, t) {
  const n = Array.from({ length: e.length / 3 }, (a, l) => `${Math.round(e[l * 3] * 1e3)},${Math.round(e[l * 3 + 1] * 1e3)},${Math.round(e[l * 3 + 2] * 1e3)}`), i = /* @__PURE__ */ new Map();
  n.forEach((a, l) => {
    i.get(a)?.push(l >> 1) ?? i.set(a, [l >> 1]);
  });
  const r = /* @__PURE__ */ new Set(), s = [];
  for (let a = 0; a < n.length / 2; a++) {
    if (r.has(a)) continue;
    const l = [a];
    r.add(a);
    let c = !0;
    const [u, d] = [[1 / 0, 1 / 0, 1 / 0], [-1 / 0, -1 / 0, -1 / 0]];
    for (let f = 0; f < l.length; f++)
      for (const h of [l[f] * 2, l[f] * 2 + 1]) {
        const p = i.get(n[h]);
        p.length < 2 && (c = !1);
        for (let g = 0; g < 3; g++)
          u[g] = Math.min(u[g], e[h * 3 + g]), d[g] = Math.max(d[g], e[h * 3 + g]);
        for (const g of p) r.has(g) || (r.add(g), l.push(g));
      }
    Math.hypot(...d.map((f, h) => f - u[h])) > t * (c ? nA : tA) && s.push(...l);
  }
  const o = new Float32Array(s.length * 6);
  return s.forEach((a, l) => o.set(e.subarray(a * 6, a * 6 + 6), l * 6)), o;
}
function ch(e, t, n = !1) {
  const i = new Uint16Array(t, e.corners[0], e.corners[1] * 3), r = new Float32Array(i.length);
  for (let x = 0; x < i.length; x++) r[x] = i[x] / 65535 * e.size;
  const s = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), o = s.length / 3, a = new Float32Array(s.length), l = new Uint32Array(r.length / 3 + 1);
  for (let x = 0; x < o; x++) {
    const [w, b, k] = [s[x * 3] * 3, s[x * 3 + 1] * 3, s[x * 3 + 2] * 3], [M, T, C] = [r[b] - r[w], r[b + 1] - r[w + 1], r[b + 2] - r[w + 2]], [N, S, A] = [r[k] - r[w], r[k + 1] - r[w + 1], r[k + 2] - r[w + 2]], [R, O, F] = [T * A - C * S, C * N - M * A, M * S - T * N], ee = Math.hypot(R, O, F) || 1;
    a[x * 3] = R / ee, a[x * 3 + 1] = O / ee, a[x * 3 + 2] = F / ee;
    for (let q = 0; q < 3; q++) l[s[x * 3 + q] + 1]++;
  }
  for (let x = 1; x < l.length; x++) l[x] += l[x - 1];
  const [c, u] = [l.slice(), new Uint32Array(s.length)];
  for (let x = 0; x < s.length; x++) u[c[s[x]]++] = Math.floor(x / 3);
  const [d, f] = [new Float32Array(s.length * 3), new Float32Array(s.length * 3)];
  for (let x = 0; x < s.length; x++) {
    const [w, b] = [s[x], Math.floor(x / 3) * 3];
    let [k, M, T] = [0, 0, 0];
    for (let N = l[w]; N < l[w + 1]; N++) {
      const S = u[N] * 3;
      a[b] * a[S] + a[b + 1] * a[S + 1] + a[b + 2] * a[S + 2] < eA && b !== S || (k += a[S], M += a[S + 1], T += a[S + 2]);
    }
    const C = Math.hypot(k, M, T) || 1;
    d.set(r.subarray(w * 3, w * 3 + 3), x * 3), f[x * 3] = k / C, f[x * 3 + 1] = M / C, f[x * 3 + 2] = T / C;
  }
  const h = new kt();
  h.setAttribute("position", new qe(d, 3)), h.setAttribute("normal", new qe(f, 3));
  const p = new kt();
  p.setAttribute("position", new qe(r, 3)), p.setIndex(new qe(s, 1));
  const g = S0(p, 25), y = n ? iA(g, e.size) : g;
  return { mesh: h, edges: new kn().setPositions(y), lines: y };
}
const Co = 10726841, rA = 16183780, uh = 1.15, ci = 0.26, oA = 6, sA = 0.25, dh = new D(0, 0, 1), fh = 0.5, aA = 0.18, lA = { during: [], after: [] }, ga = 0.3, ui = (e, t) => e.clone().multiplyScalar(t ? 0.45 : 0.62), hh = 6583435, cA = 0.2;
function uA(e) {
  if (!e) return new ge(Co);
  const t = new ge(e);
  if (t.getHex() === Cc || t.getHex() === Go) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new ge(Co) : t.lerp(new ge(Co), 0.55);
}
const dA = 2, ya = (e) => e.parts.map(({ part: t }) => Yn.includes(t.kind) ? "driven" : t.name.split(/[,(]/)[0].trim().replace(/ (?:[A-Z]{1,2}|\d+)$/, ""));
class fA {
  constructor(t, n, i, r = null, s = qt) {
    this.told = t, this.numbers = n, this.dark = s, this.root = new xe(), this.box = new De(), this.steps = [], this.film = [], this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new F1(new Xn(1, 10, 8), new Gt({ color: rA, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.faint = 1, this.real = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1, this.shapes = r && !r.gone ? r.shapes : { by: /* @__PURE__ */ new Map(), users: 0 }, this.shapes.users++;
    for (const o of t.shapes) if (o.corners[0] + o.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: o, at: a, color: l, soft: c, beside: u }) => {
      const { corners: d, size: f } = t.shapes[o], h = new Uint16Array(n, d[0], d[1] * 3), [p, g] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let x = 0; x < h.length; x++)
        h[x] < p[x % 3] && (p[x % 3] = h[x]), h[x] > g[x % 3] && (g[x % 3] = h[x]);
      const y = be(a);
      return { at: y, box: new De(be(p).multiplyScalar(f / 65535).add(y), be(g).multiplyScalar(f / 65535).add(y)), color: new ge(u === "place" ? hh : l ?? gn), calm: u ? new ge(u === "place" ? hh : l) : uA(l), soft: !!c, beside: u, drawn: null };
    });
    for (const o of i) {
      const a = t.steps[o];
      if (!a || !("parts" in a)) continue;
      const { before: l } = a, c = a.parts.filter(({ objects: d }) => d.length);
      for (const { gives: d } of c) for (const { objects: f, springs: h } of d ?? []) for (const p of f) this.bends.set(p, h.map(IS));
      const u = {
        id: o,
        before: l,
        parts: c.map((d) => ({ part: d, way: new LS(d, this.around(d.objects).getSize(new D()).length() / 2) })),
        looks: a.looks.map((d, f) => this.placed(d, c, f, l)),
        first: !l.length,
        wires: a.wires ?? lA
      };
      for (const { part: d, way: f } of u.parts) d.kind === "screw" && d.held && /screw|bolt/i.test(d.name) && this.screws.set(d.objects[0], { way: f.axis, held: d.held, kind: /hex|socket/i.test(d.name) ? "hex" : /slot/i.test(d.name) ? "slot" : "cross" });
      c.length && (a.still !== "looking" && this.steps.push(u), this.film.push(u));
    }
    this.box = this.around(this.end), this.middle = this.box.getCenter(new D()), this.glue.count = 0, this.glue.frustumCulled = !1, this.root.add(this.glue), this.root.matrixAutoUpdate = !1;
  }
  /** It hangs on a wall, so there is no table under it. */
  get hangs() {
    return this.pieces.some(({ beside: t, box: n }) => t === "place" && n.max.z - n.min.z > 1);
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
    if (n.some((u) => u.group === i && !Yn.includes(u.kind))) return t;
    const s = n.filter((u) => !Yn.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new De(be(t.box[0]), be(t.box[1])), c = l.getCenter(new D());
    return l.expandByPoint(new D(...[0, 1, 2].map((u) => (Math.abs(o.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? o : a).getComponent(u)))), l.expandByVector(l.getSize(new D()).multiplyScalar(-0.5).addScalar(this.told.whole * aA).max(new D())), { ...t, box: [l.min.toArray(), l.max.toArray()] };
  }
  /** All that has to be made before a step can be shown, or the finished thing without one. A wire's number comes after those of all pieces. */
  needs(t) {
    const n = t ? [...t.wires.during, ...t.wires.after] : this.told.laid ?? [];
    return [...t ? this.after(t) : this.end, ...n.map((i) => this.pieces.length + i)];
  }
  made(t) {
    return t < this.pieces.length ? !!this.pieces[t].drawn : !!this.wires[t - this.pieces.length];
  }
  /** The room that all of a step takes: what stands there, and the ways of what comes. */
  whereabouts(t) {
    const n = this.around(this.after(t));
    for (const i of t.looks) n.union(new De(be(i.box[0]), be(i.box[1])));
    return [n.min.toArray(), n.max.toArray()];
  }
  around(t) {
    return t.reduce((n, i) => n.union(this.pieces[i].box), new De());
  }
  timeline(t, n) {
    const i = `${t.id}`;
    if (!this.lines.has(i)) {
      const r = (o) => {
        const a = o.indexOf(t);
        return a > 0 ? o[a - 1].looks.at(-1) ?? null : null;
      }, s = (o, a) => jS(t, this.told.whole, r(o), a, a && this.short, this.film.slice(0, this.film.indexOf(t)).filter((l) => ya(l).includes("driven")).length >= dA);
      this.lines.set(i, { slow: s(this.steps, !1), brisk: s(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** Whether steps before it showed all of its kinds of pieces already. */
  again(t) {
    const n = new Set(this.film.slice(0, this.film.indexOf(t)).flatMap(ya));
    return ya(t).every((i) => n.has(i));
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: s, y: o, z: a } = r.getSize(new D());
      return s * o + o * a + a * s;
    }, [n, i] = this.end.reduce(([r, s], o) => {
      const [a, { color: l }] = [t(this.pieces[o]), this.told.objects[o]];
      return [r + a, s + (l && ![Cc, Go, gn].includes(new ge(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * sA, this.real) for (const r of this.pieces) r.calm = r.color.clone();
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
        if (performance.now() - i > oA) {
          if (await Qo(), this.gone || !n()) return !1;
          i = performance.now();
        }
        r < this.pieces.length ? this.make(r) : this.lead(r - this.pieces.length);
      }
    return !this.gone;
  }
  ready(t) {
    return t.every((n) => this.made(n));
  }
  named(t) {
    return this.told.shapes[t].name ?? `${t}`;
  }
  lit(t, n) {
    return this.grade.plain ? new V1(n) : new Gt({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new kt().setAttribute("position", new qe(t.lines.slice(), 3)), new Li(t.thin, new Wt({ toneMapped: !1 }))) : new bt(t.edges, new vn({ linewidth: uh, toneMapped: !1 }));
  }
  /** From now on it is drawn like this, with all that is made already. */
  draw(t) {
    t.thin === this.grade.thin && t.plain === this.grade.plain || (this.grade = t, this.pieces.forEach(({ drawn: n }, i) => {
      n && (n.mesh.material.dispose(), n.mesh.material = this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), n.line && (n.line.removeFromParent(), n.line.material.dispose(), n.line = this.edged(n.rest?.shape ?? this.shapes.by.get(this.named(this.told.objects[i].shape))), n.rest && (n.line.frustumCulled = !1), n.mesh.add(n.line)));
    }), this.wires.forEach(({ mesh: n }) => {
      n.material.dispose(), n.material = this.lit(0.7, { side: Tt });
    }));
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let s = this.shapes.by.get(this.named(i));
    s || this.shapes.by.set(this.named(i), s = ch(this.told.shapes[i], this.numbers, this.real));
    const o = r ? ch(this.told.shapes[i], this.numbers, this.real) : s, a = new re(o.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft && n.beside !== "place" ? this.edged(o) : null, c = new re(s.mesh, new Ee({ transparent: !0, depthWrite: !1, toneMapped: !1, color: gn, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    n.beside === "place" && (a.receiveShadow = !1), a.userData.beside = n.beside, (this.real || n.beside) && c.material.color.copy(n.color);
    const u = new re(o.mesh, new Ee({ transparent: !0, depthWrite: !1, depthFunc: Oh, toneMapped: !1, color: this.real || n.beside ? n.color : gn }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], s = new Bh(r.map(be)), o = new ge(n), a = new re(new jh(s, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: Tt }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: o, calm: this.real ? o : o.clone().lerp(new ge(Co), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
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
      const d = new _h(), [f, h] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : s === "slot" ? [[-h, -f], [h, -f], [h, f], [-h, f]] : [[-f, -h], [f, -h], [f, -f], [h, -f], [h, f], [f, f], [f, h], [-f, h], [-f, f], [-h, f], [-h, -f], [-f, -f]]).forEach(([g, y], x) => x ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(s, new Wh(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new D()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new re(this.marks.get(s), new Ee({ toneMapped: !1, side: Tt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new D()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new wt().setFromUnitVectors(dh, i), new D(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i);
    if (this.faint = 1, s?.own && t.first) {
      const w = Math.min(...o[0].items.map(({ shown: b }) => b));
      if (n < w) {
        this.finish(99), this.faint = 1 - yi(ae(n, 0, Math.min(ci, w)));
        return;
      }
      s = null;
    }
    const a = new Set(t.before), l = this.isFor(t), c = /* @__PURE__ */ new Map();
    for (const w of o) for (const b of w.items) for (const k of b.part.objects) c.set(k, [b, w]);
    this.pieces.forEach((w, b) => {
      if (!w.drawn) return;
      const k = c.get(b);
      if (k) return this.move(b, k[0], n, i, k[1] === o[0] ? r : 0);
      let M = 0, T = ui(w.calm, this.dark());
      const C = w.calm.clone();
      if (a.has(b)) {
        M = !s || s.all.has(b) ? 1 : yi(ae(n, 0, ci)), s?.fresh.has(b) && !this.real && (T = new ge(gn).lerp(T, ae(n, 0, ci)));
        for (const N of o) {
          const S = Math.min(ae(n, N.from + N.travel * 0.5, N.from + N.travel), 1 - ae(n, N.until - 0.1, N.until + 0.25));
          N.look.pale?.includes(b) && (M = Math.min(M, Fe.lerp(1, 0.16, S)));
          const A = N.items.find(({ part: R }) => R.aside?.includes(b));
          A && (M = Math.min(M, 1 - Math.min(ae(n, N.from, N.from + 0.3), 1 - ae(n, A.end, A.end + 0.3))));
        }
      } else s?.all.has(b) && (M = 1 - ae(n, 0, ci));
      if (l)
        C.lerp(w.color, s?.own ? 1 : ae(n, 0, ci)), T = ui(C, this.dark());
      else if (s?.own) {
        const N = a.has(b) ? ae(n, 0, ci) : 0;
        C.lerp(w.color, 1 - N), T = ui(C, this.dark());
      }
      this.wear(b, { color: C, edge: T, alpha: M, veil: M < 0.996 });
    }), this.glueOn(o, n);
    const u = o.flatMap((w) => w.items), [d, f] = [Math.min(...u.map(({ start: w }) => w)), Math.max(...u.map(({ end: w }) => w)) + (i ? 0 : To)], h = i ? 0.2 : ga, [p, g] = [ae(n, 0, Math.min(h, d)), ae(n, f, f + h)], { during: y, after: x } = t.wires;
    this.laid((w) => {
      const b = y.includes(w) ? !s || s.wires.includes(w) ? 1 : p : s?.wires.includes(w) ? 1 - p : 0;
      return Fe.lerp(b, x.includes(w) ? 1 : 0, g);
    }, () => s?.own ? 1 - p : 0);
  }
  /** Whether a step only puts what the finished thing is for in its place. */
  isFor(t) {
    return t.parts.length > 0 && t.parts.every(({ part: n }) => n.objects.every((i) => this.pieces[i].beside));
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    this.faint = 1;
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), s = this.film.at(-1), o = (l) => s && this.isFor(s) ? 1 : _t(ae(t, 0.35 + l * 0.8, 0.95 + l * 0.8)), a = this.told.laid ?? [];
    this.laid((l) => a.includes(l) ? !n || n.wires.includes(l) ? 1 : ae(t, 0, ga) : n?.wires.includes(l) ? 1 - ae(t, 0, ga) : 0, (l) => o((l - this.box.min.z) / r)), this.pieces.forEach((l, c) => {
      if (!l.drawn) return;
      const u = (l.box.min.z / 2 + l.box.max.z / 2 - this.box.min.z) / r, d = l.calm.clone().lerp(l.color, o(u));
      this.wear(c, { color: d, edge: ui(d, this.dark()), alpha: i.has(c) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, h = n.kind === "there", p = Math.max(yi(u), h ? _t(ae(l, s, s + fh)) : yi(ae(l, s, s + 0.24))), { off: g, turn: y, give: x } = i.pose(RS(r, l - o, i.long)), w = h ? ae(l, s + fh, a + 0.2) : c ? ae(l, a, a + 0.2) : ae(l, a + To, a + To + gg), b = this.real || !!d.beside, k = b ? d.color : new ge(gn);
    this.wear(t, { color: k.clone().lerp(d.calm, w), edge: b ? ui(k, this.dark()) : ui(k, this.dark()).lerp(k, w), alpha: p, veil: !1, heavy: w > 0.5 && !b, through: 0.35 * (1 - w) * p, ghost: i.long ? p * (1 - ae(ae(l, o, a), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new et().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new et().makeRotationFromQuaternion(y)), f.matrix.premultiply(new et().makeTranslation(i.about.clone().add(g)));
    for (const { objects: M } of n.gives ?? []) for (const T of M) this.bend(T, x);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u, beside: d } = this.pieces[t], { mesh: f, line: h, mark: p, ghost: g, through: y } = u;
    if (d === "place" && (r *= cA), f.visible = r > 4e-3, g.visible = l > 0.01, !f.visible) return;
    f.matrix.makeTranslation(c);
    const x = r < 0.996 || a > 0.01;
    for (const w of [f.material, h?.material])
      w && (w.opacity = r, w.transparent !== x && (w.transparent = x, w.needsUpdate = !0), w.depthWrite = !s);
    f.material.color.copy(n), f.renderOrder = s ? 0.5 : x ? 2 : 0, f.castShadow = r > 0.6, h && (h.renderOrder = f.renderOrder, h.material.color.copy(i), this.grade.thin || (h.material.linewidth = o ? 2 : uh)), y.visible = a > 0.01, y.material.opacity = a, g.material.opacity = l, p && (p.visible = r > 0.5, p.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [s, o] = [r?.rest, this.bends.get(t)];
    if (!s || !o || s.bent === n) return;
    s.bent = n;
    const a = new D(), l = (d, f) => {
      for (let h = 0; h < d.length; h += 3)
        OS(a.set(d[h], d[h + 1], d[h + 2]).add(i), o, n).sub(i), f[h] = a.x, f[h + 1] = a.y, f[h + 2] = a.z;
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
    return new D().setComponent(r.indexOf(Math.min(...r)), 1);
  }
  glueOn(t, n) {
    let i = 0;
    for (const { glue: r, items: s } of t) {
      if (!r) continue;
      const o = this.told.whole * 0.016;
      for (const { part: a, end: l } of s) (a.glue ?? []).forEach((c, u, d) => {
        const f = u / d.length * 0.7, h = o * yi(ae(ae(n, ...r), f, f + 0.3)), p = ae(n, l - 0.35, l), g = h * (1 + 0.9 * p);
        h > 0 && p < 1 && i < 1600 && this.glue.setMatrixAt(i++, new et().compose(be(c), new wt().setFromUnitVectors(dh, this.faces(a, be(c))), new D(g, g, h * 0.1 * (1 - 0.8 * p))));
      });
    }
    this.glue.count = i, i && (this.glue.instanceMatrix.needsUpdate = !0);
  }
  dispose() {
    if (!this.gone) {
      this.gone = !0;
      for (const { drawn: t } of this.pieces)
        if (t) {
          for (const n of [t.mesh, t.line, t.ghost, t.through, t.mark]) n?.material.dispose();
          t.rest?.shape.mesh.dispose(), t.rest?.shape.edges.dispose(), t.rest?.shape.thin?.dispose();
        }
      if (!--this.shapes.users) for (const { mesh: t, edges: n, thin: i } of this.shapes.by.values())
        t.dispose(), n.dispose(), i?.dispose();
      for (const t of this.marks.values()) t.dispose();
      this.wires.forEach(({ mesh: t }) => {
        t.geometry.dispose(), t.material.dispose();
      }), this.glue.geometry.dispose(), this.glue.material.dispose(), this.glue.dispose(), this.root.clear(), this.root.removeFromParent();
    }
  }
}
function s8(e, t, n) {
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
const yg = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Ji = 0.1, hA = 0.5, ph = [0.9, 0.94], pA = 0.96, xa = (e, [t, n, i]) => {
  const [r, s] = [e.width * Math.exp(i), e.height * Math.exp(i)];
  return { left: t - r / 2, top: n - s / 2, width: r, height: s };
};
function xg(e, t) {
  const [n, i] = [e.left + e.width / 2, e.top + e.height / 2];
  return Math.max(0, Math.log(Math.max(2 * Math.max(n - t.left, t.left + t.width - n) / (e.width * pA), 2 * Math.max(i - t.top, t.top + t.height - i) / e.height)) || 0);
}
function mA(e, t, n) {
  const i = Math.exp(-xg(e, n));
  if (!(i > 0 && i < 1)) return t;
  const [r, s] = [e.left + e.width / 2, e.top + e.height / 2];
  return { left: r + (t.left - r) * i, top: s + (t.top - s) * i, width: t.width * i, height: t.height * i };
}
async function gA(e, t, n, i) {
  const r = [t.left + t.width / 2, t.top + t.height / 2], s = Math.ceil(e / Ji) + 1, o = [];
  for (let g = 0; g < s; g++) {
    let y = o[g - 1] ?? [...r, 0], x = null;
    for (let w = 0; w < (g ? 3 : 5); w++) {
      const b = n(Math.min(g * Ji, e), xa(t, y));
      if (x && x.grows > 0.02 && Math.log(b.width / x.width) < x.grows / 2) {
        y = x.eye;
        break;
      }
      const k = Math.log(Math.min(t.width * ph[0] / b.width, t.height * ph[1] / b.height));
      if (!Number.isFinite(k)) break;
      x = { eye: y, width: b.width, grows: k };
      const M = Math.exp(k);
      y = [r[0] + (y[0] - b.left - b.width / 2) * M, r[1] + (y[1] - b.top - b.height / 2) * M, y[2] + k];
    }
    o.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round(hA / Ji), l = (g) => Array.from({ length: a * 2 + 1 }, (y, x) => Math.max(0, Math.min(s - 1, g + x - a))), c = o.map((g, y) => Math.min(...l(y).map((x) => o[x][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = o.map((g, y) => {
    const x = l(y), w = (T) => x.reduce((C, N, S) => C + T(N) * u[S], 0) / d, b = w((T) => c[T]), [k, M] = [0, 1].map((T) => r[T] + w((C) => (o[C][T] - r[T]) / Math.exp(o[C][2])) * Math.exp(b));
    return [k, M, b];
  }), h = [];
  for (let g = 0; g < s; g++) {
    const y = n(Math.min(g * Ji, e), xa(t, f[g]));
    h.push(xg(t, y)), g % 8 === 7 && await i();
  }
  const p = h.map((g, y) => Math.max(...l(y).map((x) => h[x])));
  return p.forEach((g, y) => {
    const x = l(y).reduce((M, T, C) => M + p[T] * u[C], 0) / d, [w, b, k] = f[y];
    f[y] = [r[0] + (w - r[0]) * Math.exp(-x), r[1] + (b - r[1]) * Math.exp(-x), k - x];
  }), (g) => {
    const y = Math.min(Math.max(g / Ji, 0), s - 1), [x, w] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return xa(t, x.map((b, k) => b + (w[k] - b) * (y % 1)));
  };
}
const wn = 30, bi = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), Xt = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), $e = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), In = (e) => new Array(e).fill(0), mh = $e(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function Ae(e, ...t) {
  const n = t.reduce((s, o) => s + o.length, 8), i = new Uint8Array(n);
  i.set($e(n)), i.set(bi(e), 4);
  let r = 8;
  for (const s of t)
    i.set(s, r), r += s.length;
  return i;
}
function yA(e, t, n, i, r, s, { curve: o, matrix: a }) {
  const l = r.length, c = Ae("avcC", [1, n[1], n[2], n[3], 255, 225, ...Xt(n.length)], n, [1, ...Xt(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), u = Ae("avc1", In(6), Xt(1), In(16), Xt(e, t), $e(4718592, 4718592, 0), Xt(1), In(32), Xt(24, 65535), c, Ae("colr", bi("nclx"), Xt(1, o, a), [0])), d = (y) => Ae("stbl", Ae("stsd", $e(0, 1), u), Ae("stts", $e(0, 1, l, 1)), Ae("stss", $e(0, s.length, ...s)), Ae("stsc", $e(0, 1, 1, l, 1)), Ae("stsz", $e(0, 0, l, ...r)), Ae("stco", $e(0, 1, y))), f = (y) => Ae(
    "moov",
    Ae("mvhd", $e(0, 0, 0, wn, l, 65536), Xt(256), In(10), mh, In(24), $e(2)),
    Ae(
      "trak",
      Ae("tkhd", $e(3, 0, 0, 1, 0, l), In(16), mh, $e(e * 65536, t * 65536)),
      Ae(
        "mdia",
        Ae("mdhd", $e(0, 0, 0, wn, l), Xt(21956, 0)),
        Ae("hdlr", $e(0, 0), bi("vide"), In(13)),
        Ae("minf", Ae("vmhd", $e(1, 0, 0)), Ae("dinf", Ae("dref", $e(0, 1), Ae("url ", $e(1)))), d(y))
      )
    )
  ), h = Ae("ftyp", bi("isom"), $e(512), bi("isomiso2avc1mp41")), p = h.length + f(0).length + 8, g = new Uint8Array(p);
  return g.set(h), g.set(f(p), h.length), g.set($e(r.reduce((y, x) => y + x, 8)), p - 8), g.set(bi("mdat"), p - 4), g;
}
function xA(e) {
  const t = (r) => e[r] << 8 | e[r + 1], n = e.slice(8, 8 + t(6)), i = 8 + n.length;
  if ((e[5] & 31) !== 1 || e[i] !== 1) throw new Error("the video has more than one set of parameters");
  return [n, e.slice(i + 3, i + 3 + t(i + 1))];
}
function wA(e, t, n = 1) {
  const i = [];
  e.forEach((y, x) => {
    y === 3 && x > 1 && !e[x - 1] && !e[x - 2] ? 0 : i.push(y);
  });
  let r = i.slice(4).map((y) => y.toString(2).padStart(8, "0")).join(""), s = 0;
  const o = (y) => parseInt(r.slice(s, s += y) || "0", 2), a = () => {
    const y = r.indexOf("1", s) - s;
    return s += y, o(y + 1) - 1;
  };
  if (a(), i[1] === 100) for (const y of [a, a, a, () => o(1), () => o(1)]) y();
  a(), a() === 0 && a();
  for (const y of [a, () => o(1), a, a]) y();
  if (!o(1)) throw new Error("the video isn't made of whole pictures");
  if (o(1), o(1)) for (let y = 0; y < 4; y++) a();
  const l = s;
  let c = n;
  const u = r.lastIndexOf("1");
  let [d, f] = ["00", "000000"];
  if (o(1)) {
    const y = s;
    o(1) && o(8) === 255 && o(32), o(1) && o(1), d = r.slice(y, s), o(1) && (o(4), o(1) && (o(16), c = o(8) === 1 ? 1 : 6)), f = r.slice(s, u);
  }
  const h = (y) => y.toString(2).padStart(8, "0");
  r = `${r.slice(0, l)}1${d}110101${h(1)}${h(t)}${h(c)}${f}1`, r = r.padEnd(Math.ceil(r.length / 8) * 8, "0");
  const p = i.slice(0, 4);
  let g = 0;
  for (let y = 0; y < r.length; y += 8) {
    const x = parseInt(r.slice(y, y + 8), 2);
    g === 2 && x <= 3 && (p.push(3), g = 0), p.push(x), g = x ? 0 : g + 1;
  }
  return { sps: Uint8Array.from(p), matrix: c };
}
function bA(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [];
  let i = !1;
  for (let s = 0; s < e.length; ) {
    const o = s + 4 + t.getUint32(s), a = e[s + 4] & 31;
    (a === 1 || a === 5) && n.push(e.subarray(s, o)), i ||= a === 5, s = o;
  }
  const r = new Uint8Array(n.reduce((s, o) => s + o.length, 0));
  return n.reduce((s, o) => (r.set(o, s), s + o.length), 0), { data: r, key: i };
}
const hl = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: !0 } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: !1 } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: !0 } }
}, wg = { 1080: 4e6, 720: 2e6 }, vA = 1e6, kA = 2, MA = "avc1.640028", SA = 4, pl = 0.15, AA = 'Satoshi, "Instrument Sans", system-ui, sans-serif', bg = (e, t, n, i = !1) => ({ codec: MA, width: hl[e].w * t / 540, height: hl[e].h * t / 540, bitrate: n, framerate: wn, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } }), TA = 2e4;
let CA = null;
const a8 = () => CA ??= EA().catch(() => !1);
async function EA() {
  if (typeof VideoEncoder > "u") return !1;
  typeof MediaRecorder > "u" ? document.createElement("video").canPlayType("video/mp4") : MediaRecorder.isTypeSupported("video/mp4");
  const e = bg("upright", 1080, wg[1080]);
  if (!(await VideoEncoder.isConfigSupported(e)).supported) return !1;
  const t = Object.assign(document.createElement("canvas"), { width: e.width, height: e.height }), n = t.getContext("2d", { alpha: !1 });
  return new Promise((i) => {
    let [r, s] = [0, !1];
    const o = new VideoEncoder({
      output: (c, u) => {
        r++, s ||= !!u?.decoderConfig?.description;
      },
      error: () => l(!1)
    }), a = setTimeout(() => l(!1), TA), l = (c) => {
      clearTimeout(a), o.state !== "closed" && o.close(), i(c);
    };
    try {
      o.configure(e);
      for (let c = 0; c < 3; c++) {
        n.fillStyle = ["#e5f0fb", "#fe4f2d", "#141a22"][c], n.fillRect(0, 0, t.width, t.height);
        const u = new VideoFrame(t, { timestamp: Jo(c), duration: Jo(1) });
        o.encode(u, { keyFrame: c === 0 }), u.close();
      }
      o.flush().then(() => l(s && r === 3), () => l(!1));
    } catch {
      l(!1);
    }
  });
}
const Jo = (e) => Math.round(e * 1e6 / wn);
async function NA(e, t, n, { shape: i, title: r, made: s, size: o = 1080, most: a, dark: l, signal: c, progress: u }) {
  const d = o / 540, f = l ?? qt(), { w: h, h: p, room: g, words: y, letters: x, mark: w } = hl[i], b = new fA(e, t, n, null, () => f);
  b.wearOwn();
  const k = document.createElement("div");
  k.style.cssText = `position:fixed;left:-9999px;top:0;width:${h}px;height:${p}px`;
  let M = null, T = !1;
  const C = () => {
    M?.dispose(), b.dispose(), k.remove();
  };
  try {
    await b.prepare([.../* @__PURE__ */ new Set([...b.needs(), ...b.film.flatMap((te) => b.needs(te))])]), c?.throwIfAborted(), document.body.append(k);
    const N = M = new JS(k, () => k, b, { state: () => {
    }, film: () => {
    }, lost: () => T = !0 }, zn[0], a ? 2 : d);
    await Qo(), c?.throwIfAborted();
    const { marks: S, end: A } = N.film, R = a ? A + kA : N.film.seconds, O = (te) => te >= A ? S.length : S.filter((ve) => te >= ve).length - 1, F = b.film.map(qS), ee = getComputedStyle(document.documentElement), q = (te, ve, de) => (f !== qt() ? "" : ee.getPropertyValue(`--color-${te}`).trim()) || (f ? de : ve), [B, U, j] = [a ? f ? "#141a22" : "#e5f0fb" : q("stage", "#e5f0fb", "#0e1218"), q("ink", "#121821", "#edf1f6"), q("on-stage-muted", "#556174", "#8f9bad")], H = new Image();
    H.src = `data:image/svg+xml,${encodeURIComponent(yg.replace('fill="#121821"', `fill="${U}"`))}`, await Promise.all([H.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const ue = await gA(R, g, (te, ve) => (u?.(te / R * pl), N.still(te, ve, !1), N.reach()), async () => {
      await Qo(), c?.throwIfAborted();
    }), pe = document.createElement("canvas");
    pe.width = h * d, pe.height = p * d;
    const ne = pe.getContext("2d", { alpha: !1 }), Ve = (te, ve, de = 0) => {
      !te || ve <= 0 || (ne.globalAlpha = ve, ne.fillStyle = U, ne.font = `700 ${x}px ${AA}`, ne.fillText(te, y[0], y[1] + de, h - y[0] * 2), ne.globalAlpha = 1);
    }, Tn = ({ left: te, top: ve, width: de, height: nt }, St) => {
      const it = Math.min(de, nt) * 0.14;
      [[te, 0, te + it, 0, 0, te + it], [0, ve, 0, ve + it, 0, ve + it], [te + de, 0, te + de - it, 0, te + de - it, h], [0, ve + nt, 0, ve + nt - it, ve + nt - it, p]].forEach(([Et, Nt, Jn, ei, yt, Ui], ti) => {
        if (!St[ti]) return;
        const Pt = ne.createLinearGradient(Et, Nt, Jn, ei);
        Pt.addColorStop(0, B), Pt.addColorStop(1, `${B}00`), ne.fillStyle = Pt, ti % 2 ? ne.fillRect(0, yt, h, Ui - yt) : ne.fillRect(yt, 0, Ui - yt, p);
      });
    };
    return { canvas: pe, seconds: R, draw: (te, ve = s) => {
      if (N.still(te, ue(te), !1), N.still(te, mA(g, ue(te), N.reach())), T) throw new Error("the graphics chip was taken away");
      ne.setTransform(d, 0, 0, d, 0, 0), ne.fillStyle = B, ne.fillRect(0, 0, h, p), ne.globalAlpha = N.faint, ne.drawImage(N.canvas, 0, 0, h, p), ne.globalAlpha = 1, Tn(N.reach(), N.cut);
      const de = O(te);
      if (de < 0) Ve(r, 1 - ae(te, Mr - 0.2, Mr));
      else if (de < S.length) {
        const Nt = F[de - 1] === F[de] ? 1 : _t(ae(te, S[de] + 0.05, S[de] + 0.3));
        Ve(F[de], Math.min(Nt, F[de + 1] === F[de] ? 1 : 1 - ae(te, (S[de + 1] ?? A) - 0.12, S[de + 1] ?? A)), (1 - Nt) * 8);
      } else Ve(r, _t(ae(te, A + 0.5, A + 0.95)));
      if (!ve || de < S.length) return;
      const nt = "Made with";
      ne.globalAlpha = _t(ae(te, A + 1.1, A + 1.6)), ne.font = `500 ${w.size}px "Instrument Sans", system-ui, sans-serif`, ne.fillStyle = j;
      const [St, it] = [w.size * 4.8, w.size * 0.55], rt = ne.measureText(nt).width + it + St, Et = w.right ? h - y[0] - rt : y[0];
      ne.fillText(nt, Et, w.low), ne.drawImage(H, Et + rt - St, w.low - St * 0.2, St, St * 46 / 166), ne.globalAlpha = 1;
    }, says: F, reach: () => N.reach(), dispose: C };
  } catch (N) {
    throw C(), N;
  }
}
async function l8(e, t, n, i) {
  const { signal: r, progress: s, shape: o, size: a = 1080, most: l } = i, c = await NA(e, t, n, i), u = Math.round(c.seconds * wn), d = async (f, h) => {
    const p = [], g = [];
    let y = null, x, w = null, b = !1;
    const k = new VideoEncoder({
      output: (R, O) => {
        try {
          const F = O?.decoderConfig?.description;
          F && (y ??= xA(ArrayBuffer.isView(F) ? new Uint8Array(F.buffer, F.byteOffset, F.byteLength) : new Uint8Array(F))), x ??= O?.decoderConfig?.colorSpace?.matrix, b ||= Math.round(R.timestamp * wn / 1e6) !== p.length;
          const ee = new Uint8Array(R.byteLength);
          R.copyTo(ee);
          const { data: q, key: B } = bA(ee);
          p.push(q), B && g.push(p.length);
        } catch (F) {
          w ??= F;
        }
      },
      error: (R) => {
        w ??= R;
      }
    });
    try {
      k.configure(bg(o, a, f, h));
      for (let R = 0; R < u; R++) {
        c.draw(R / wn);
        const O = new VideoFrame(c.canvas, { timestamp: Jo(R), duration: Jo(1) });
        k.encode(O, { keyFrame: R % (wn * (l ? 10 : 2)) === 0 }), O.close();
        do
          if (await Qo(), r?.throwIfAborted(), w) throw w;
        while (k.encodeQueueSize > SA);
        s?.(pl + (1 - pl) * (R + 1) / u);
      }
      if (await k.flush(), w) throw w;
      if (!y || p.length !== u) throw new Error(`the encoder gave ${p.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      k.state !== "closed" && k.close();
    }
    if (b) return null;
    const [M, T] = y, C = l ? 13 : 1, { sps: N, matrix: S } = wA(M, C, x === "smpte170m" ? 6 : 1), A = yA(c.canvas.width, c.canvas.height, N, T, p.map((R) => R.length), g, { curve: C, matrix: S });
    return new Blob([A, ...p], { type: "video/mp4" });
  };
  try {
    let f = l ? vA : wg[a];
    for (let h = 0; h < 4; h++) {
      const p = await d(f, !1) ?? await d(f, !0);
      if (!p) break;
      if (!l || p.size <= l) return p;
      f *= l / p.size * 0.7;
    }
    throw new Error("this computer's encoder can't make the video");
  } finally {
    c.dispose();
  }
}
const PA = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function DA(e, t) {
  return `${Hm(e, t)} ${t ?? "mm"}`;
}
function vg(e) {
  const t = typeof e == "string" ? e : e.path;
  return t.split("/").pop() ?? t;
}
function LA(e) {
  const t = e.map(vg);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function c8({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ m("div", { className: "border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ E("div", { className: "flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ m(gh, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ m(gh, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ m("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ E("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${PA[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ m(Be, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ E("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        LA(e.meshes)
      ] })
    ) : null,
    e.meshes?.map((l) => typeof l == "string" ? null : /* @__PURE__ */ E("span", { className: "text-xs leading-4", children: [
      e.meshes.length > 1 ? `${vg(l)}: ` : null,
      l.mended
    ] }, l.path))
  ] });
}
function gh({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ E("span", { className: K("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ m("span", { className: "mono-value font-normal", children: DA(t, n) })
  ] });
}
const kg = wl(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = V(null);
  return Ih(l, () => c.current), _0(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Tl(
    /* @__PURE__ */ m(
      "div",
      {
        ref: c,
        style: { width: n },
        className: K("fixed overflow-y-auto", s),
        ...a,
        children: o
      }
    ),
    document.body
  );
}), Mg = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Sg = "nurb.exportFormat";
function RA() {
  try {
    const e = localStorage.getItem(Sg);
    if (Mg.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function u8({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = z(RA), [c, u] = z(!1), [d, f] = z(null), [h, p] = z(null), g = V(null), y = V(null), x = V(null), w = V(null), b = V(0);
  Ih(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => x.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = V({ partId: t, revision: r, runId: s });
  $(() => {
    const N = k.current;
    N.partId === t && Object.is(N.revision, r) && Object.is(N.runId, s) || (k.current = { partId: t, revision: r, runId: s }, b.current += 1, f(null), p(null));
  }, [t, r, s]), $(() => {
    if (!c) return;
    const N = (A) => {
      const R = A.target;
      g.current?.contains(R) || w.current?.contains(R) || u(!1);
    }, S = (A) => {
      if (A.key === "Escape") {
        u(!1), y.current?.focus();
        return;
      }
      if (A.key !== "ArrowDown" && A.key !== "ArrowUp") return;
      const R = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (R.length === 0) return;
      A.preventDefault();
      const O = A.key === "ArrowDown" ? 1 : -1, F = R.indexOf(document.activeElement), ee = F === -1 ? O === 1 ? 0 : R.length - 1 : (F + O + R.length) % R.length;
      R[ee].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", S);
    };
  }, [c]);
  const M = async (N, S) => {
    const A = ++b.current;
    f(N), p(null);
    try {
      await S(), A === b.current && u(!1);
    } catch (R) {
      if (A !== b.current) return;
      p(R instanceof Error ? R.message : "The download did not finish."), u(!0);
    } finally {
      A === b.current && f(null);
    }
  }, T = (N) => M(N, () => n(N)), C = (N) => {
    l(N);
    try {
      localStorage.setItem(Sg, N);
    } catch {
    }
    T(N);
  };
  return /* @__PURE__ */ E("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ E("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ E(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? M("slicer", o.open) : T(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ m(ie, { name: "download" }),
            d ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ m(
        "button",
        {
          ref: y,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => u((N) => !N),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ m(ie, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ E(
      kg,
      {
        ref: w,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ E("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ m("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ m("span", { className: "text-caption text-muted", children: xc(r) }) : null
          ] }),
          h ? /* @__PURE__ */ E("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ m("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ m("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ E(
            "div",
            {
              ref: x,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Mg.map((N) => {
                  const S = d === N.format, A = !o && a === N.format;
                  return /* @__PURE__ */ E(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": A || void 0,
                      onClick: () => C(N.format),
                      className: K(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        A && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ E("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ m("span", { className: "text-label text-ink", children: N.format.toUpperCase() }),
                          A ? /* @__PURE__ */ m(ie, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          S ? /* @__PURE__ */ E("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ m("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : N.recommended ? /* @__PURE__ */ m("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ m("span", { className: "text-xs leading-4 text-ink-soft", children: N.caption })
                      ]
                    },
                    N.format
                  );
                }),
                /* @__PURE__ */ E(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      T("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ E("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ m("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ E("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ m("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ m("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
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
function d8({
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
  return $(() => {
    const u = (f) => {
      const h = f.target;
      c.current?.contains(h) || a.current?.contains(h) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ E(
    kg,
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
        /* @__PURE__ */ E("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ m("span", { children: "Print on" }),
          /* @__PURE__ */ m("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((u) => {
          const d = u.name === n;
          return /* @__PURE__ */ E(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => r(u.name),
              className: K(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ m("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ m(ie, { name: "check" }) : null }),
                /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 truncate", children: u.label }),
                u.name === i ? /* @__PURE__ */ m("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            u.name
          );
        }),
        /* @__PURE__ */ m("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ E(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ m("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        o ? /* @__PURE__ */ E(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ m("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ m(ie, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Ag({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ E(
    "div",
    {
      className: `chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${n === 14 ? "px-3.5" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ m("div", { className: "text-label shrink-0 font-semibold text-ink", children: e }),
        t ? /* @__PURE__ */ m("div", { className: "text-caption min-w-0 text-muted tabular-nums", children: t }) : null
      ]
    }
  );
}
function IA(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -OA(e));
  return { lo: yh(Math.floor(n / r) * r, r), hi: yh(Math.ceil(i / r) * r, r), step: r };
}
function f8(e, t) {
  const n = IA(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function _c(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const ml = 25.4;
function Eo(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? _c(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : ml);
}
function Uc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < ml, s = i === "int" ? 1 : (t === "mm" ? 1 : ml / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? cs(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Eo(l, t) === Eo(a(c), t),
    read: (l) => {
      const c = o(Eo(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function h8(e, t) {
  const n = Uc(e);
  if (n) return n.read(t);
  const i = _c(t);
  return Number.isFinite(i) || Cg(e) || Eg(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Eo(t, "mm").toFixed(6);
}
function p8(e, t) {
  const n = e && Uc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function OA(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function yh(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const FA = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Tg(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : FA.has(e.kind);
}
function m8(e, t) {
  const n = {};
  for (const i of e) {
    if (!Tg(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function g8(e, t, n, i) {
  const r = e.filter(Tg), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const VA = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Cg = (e) => e.kind === "int" && !VA.test(e.name);
function y8(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const zA = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, $A = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, BA = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Eg(e) {
  const t = Uc(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return BA.test(n) || n.endsWith("_mm") ? "mm" : zA.test(n) ? "°" : $A.test(n) ? "" : "mm";
}
const x8 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !Cg(e) && ["mm", "in"].includes(Eg(e)), jA = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, w8 = (e) => At(jA(e)), Ng = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", oo = (e) => e.toLowerCase().replace(/×/g, "x").replace(/[\s-]/g, "");
function WA(e, t) {
  const n = t.replace(/(\d)\s*[x×]\s*(?=\d)/gi, "$1x").split(/\s+/).map(oo).filter(Boolean);
  return e.filter((i) => {
    const r = [oo(i.label), oo(i.brand)], s = oo(Ng(i.bed));
    return n.every((o) => r.some((a) => a.includes(o)) || /^\d{3}|\dx\d/.test(o) && s.includes(o));
  });
}
const di = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", so = "text-caption text-muted";
function b8({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = Zh(), [l, c] = z("catalog"), [u, d] = z(""), [f, h] = z(null), [p, g] = z(""), [y, x] = z("256"), [w, b] = z("256"), [k, M] = z("256"), [T, C] = z(""), [N, S] = z(""), [A, R] = z(null);
  $(() => {
    const B = (U) => {
      U.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const O = Ft(() => {
    const B = WA(e, u), U = [], j = /* @__PURE__ */ new Map();
    for (const H of B)
      j.has(H.brand) || (j.set(H.brand, []), U.push(H.brand)), j.get(H.brand).push(H);
    return U.map((H) => ({ brand: H, rows: j.get(H) }));
  }, [e, u]), F = (B) => {
    B && !p.trim() && g(B.trim()), R(null), c("custom");
  }, ee = () => {
    if (!s) return;
    const B = p.trim();
    if (!B) {
      R("Give this printer a name.");
      return;
    }
    const U = [y, w, k].map(_c);
    if (U.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      R("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    R(null), s({
      label: B,
      bed: [U[0], U[1], U[2]],
      ...T.trim() ? { slicer: T.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, q = A || i;
  return Tl(
    /* @__PURE__ */ m(
      "div",
      {
        ref: a,
        className: "modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
        onClick: (B) => B.target === B.currentTarget && o(),
        children: /* @__PURE__ */ E(
          "div",
          {
            className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Add a printer",
            children: [
              /* @__PURE__ */ m(
                Ag,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ m(ms, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ E("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ E("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ m("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ m(
                    tl,
                    {
                      label: "Printer source",
                      options: [
                        { value: "catalog", label: "Catalog" },
                        { value: "custom", label: "Custom" }
                      ],
                      value: l,
                      onValueChange: (B) => {
                        R(null), c(B);
                      },
                      className: "shrink-0"
                    }
                  ) : null
                ] }),
                l === "catalog" ? /* @__PURE__ */ E("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                  /* @__PURE__ */ m("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ m(ie, { name: "search" }) }),
                  /* @__PURE__ */ m(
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
              l === "catalog" ? /* @__PURE__ */ E(Y, { children: [
                /* @__PURE__ */ m("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ E("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ m("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  s ? /* @__PURE__ */ E(
                    "button",
                    {
                      type: "button",
                      onClick: () => F(u),
                      className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                      children: [
                        "+ Add ",
                        u.trim() ? `"${u.trim()}"` : "a custom printer"
                      ]
                    }
                  ) : null
                ] }) : O.map((B) => /* @__PURE__ */ E("div", { className: "flex flex-col", children: [
                  /* @__PURE__ */ m("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: B.brand }),
                  B.rows.map((U) => {
                    const j = f === U.name;
                    return /* @__PURE__ */ E(
                      "button",
                      {
                        type: "button",
                        disabled: n,
                        "aria-pressed": j,
                        onClick: () => h(U.name),
                        className: K(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          j ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ m("span", { className: "flex size-3 shrink-0 items-center justify-center", children: j ? /* @__PURE__ */ m(ie, { name: "check" }) : null }),
                          /* @__PURE__ */ m("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: U.label }),
                          /* @__PURE__ */ m("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Ng(U.bed) })
                        ]
                      },
                      U.name
                    );
                  })
                ] }, B.brand)) }),
                q ? /* @__PURE__ */ m("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: q }) : null,
                /* @__PURE__ */ E("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  s ? /* @__PURE__ */ E("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                    "Not listed?",
                    " ",
                    /* @__PURE__ */ m(
                      "button",
                      {
                        type: "button",
                        onClick: () => F(u),
                        className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                        children: "Add a custom printer"
                      }
                    )
                  ] }) : /* @__PURE__ */ m("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                  /* @__PURE__ */ m(Be, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                  /* @__PURE__ */ m(
                    Be,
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
              ] }) : /* @__PURE__ */ E(
                "form",
                {
                  className: "flex min-h-0 flex-1 flex-col",
                  onSubmit: (B) => {
                    B.preventDefault(), ee();
                  },
                  children: [
                    /* @__PURE__ */ E("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ E("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ m("span", { className: so, children: "Printer name" }),
                        /* @__PURE__ */ m(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: di,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: p,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ E("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ m("span", { className: so, children: "Build volume (mm)" }),
                        /* @__PURE__ */ E("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ E("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ m("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ m(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${di} font-mono tabular-nums`,
                                value: y,
                                onChange: (B) => x(B.target.value)
                              }
                            )
                          ] }),
                          /* @__PURE__ */ E("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ m("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                            /* @__PURE__ */ m(
                              "input",
                              {
                                name: "bed-y",
                                inputMode: "decimal",
                                className: `${di} font-mono tabular-nums`,
                                value: w,
                                onChange: (B) => b(B.target.value)
                              }
                            )
                          ] }),
                          /* @__PURE__ */ E("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ m("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                            /* @__PURE__ */ m(
                              "input",
                              {
                                name: "bed-z",
                                inputMode: "decimal",
                                className: `${di} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => M(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ E("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ m("span", { className: so, children: "Preferred slicer" }),
                        /* @__PURE__ */ E(
                          "select",
                          {
                            name: "slicer-app",
                            className: di,
                            value: N,
                            onChange: (B) => S(B.target.value),
                            children: [
                              /* @__PURE__ */ m("option", { value: "", children: "Automatic" }),
                              t.map((B) => /* @__PURE__ */ m("option", { value: B.name, children: B.label }, B.name))
                            ]
                          }
                        )
                      ] }) : null,
                      /* @__PURE__ */ E("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ m("span", { className: so, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ m(
                          "input",
                          {
                            name: "slicer-profile",
                            className: di,
                            placeholder: "e.g. Voron 2.4 300",
                            value: T,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ m("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    q ? /* @__PURE__ */ m("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: q }) : null,
                    /* @__PURE__ */ E("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ m(Be, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                      /* @__PURE__ */ m(Be, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const _A = [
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
function Pg(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const UA = _A.map(([e, t]) => ({ name: e, at: Pg(t) }));
function v8(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Pg(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return UA.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const HA = "" + new URL("nurb-lockup.svg", import.meta.url).href, GA = "" + new URL("nurb-mark-16.svg", import.meta.url).href, qA = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, KA = "" + new URL("nurb-mark-small.svg", import.meta.url).href, YA = "" + new URL("favicon.svg", import.meta.url).href, XA = "" + new URL("auth-plane.svg", import.meta.url).href, ZA = "" + new URL("ghost-bracket.svg", import.meta.url).href, QA = "" + new URL("404-squiggle.svg", import.meta.url).href, Hc = { lockup: HA, mark: GA, markOutline: qA, markSmall: KA, favicon: YA, authPlane: XA, ghostBracket: ZA, squiggle: QA }, Gc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), er = 240, ao = 148;
function mn(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Dg({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((A) => A > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((A) => A / s), c = [
    mn(0, 0, 0),
    mn(o, 0, 0),
    mn(o, a, 0),
    mn(0, a, 0),
    mn(0, 0, l),
    mn(o, 0, l),
    mn(o, a, l),
    mn(0, a, l)
  ], u = c.map((A) => A[0]), d = c.map((A) => A[1]), f = Math.min(...u), h = Math.max(...u), p = Math.min(...d), g = Math.max(...d), y = Math.min((er - 60) / (h - f), (ao - 40) / (g - p)), x = er / 2 - (f + h) / 2 * y, w = ao / 2 - (p + g) / 2 * y, b = (A) => `${(c[A][0] * y + x).toFixed(1)},${(c[A][1] * y + w).toFixed(1)}`, k = `${b(4)} ${b(5)} ${b(6)} ${b(7)}`, M = `${b(3)} ${b(2)} ${b(6)} ${b(7)}`, T = `${b(1)} ${b(2)} ${b(6)} ${b(5)}`, C = er / 2, N = Math.max(...c.map((A) => A[1])) * y + w + 6, S = (h - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ m("svg", { viewBox: `0 0 ${er} ${ao}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ E("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ m("polygon", { points: k }),
    /* @__PURE__ */ m("polygon", { points: M }),
    /* @__PURE__ */ m("polygon", { points: T })
  ] }) }) : /* @__PURE__ */ E("svg", { viewBox: `0 0 ${er} ${ao}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ m("ellipse", { cx: C, cy: N, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ E("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ m("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ m("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ m("polygon", { points: T, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Lg = ye.out, Rg = 2.5, lo = 20, JA = 10;
function eT({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = z(0), [s, o] = z("idle"), a = V("idle"), l = V(!1), c = V(0), u = V(0), d = V(0), f = V(null), h = V(e);
  h.current = e;
  const p = Ie((b) => {
    a.current = b, o(b);
  }, []), g = Ie(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), p("idle");
  }, [p]), y = Ie(
    (b) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = b ?? null, l.current = !0, p("holding"), Ii("press"), d.current)) return;
      u.current = performance.now();
      const k = (M) => {
        const T = Math.max(0, Math.min(64, M - u.current));
        if (u.current = M, c.current += l.current ? T : -T * Rg, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(lo), p("committed"), h.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), p("idle");
          return;
        }
        const C = Math.min(lo, Math.floor(c.current / t * lo));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, p]
  ), x = Ie(() => {
    a.current === "holding" && (l.current = !1, f.current = null, p("releasing"));
  }, [p]);
  return $(() => {
    const b = () => x(), k = () => {
      document.hidden && x();
    };
    return window.addEventListener("blur", b), document.addEventListener("visibilitychange", k), () => {
      window.removeEventListener("blur", b), document.removeEventListener("visibilitychange", k), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [x]), { bind: {
    onPointerDown: (b) => {
      b.pointerType === "mouse" && b.button !== 0 || (b.currentTarget.setPointerCapture?.(b.pointerId), y({ x: b.clientX, y: b.clientY }));
    },
    onPointerMove: (b) => {
      const k = f.current;
      a.current !== "holding" || !k || Math.hypot(b.clientX - k.x, b.clientY - k.y) > JA && x();
    },
    onPointerUp: x,
    onPointerCancel: x,
    onPointerLeave: x,
    onKeyDown: (b) => {
      if (b.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (b.preventDefault(), g());
        return;
      }
      b.repeat || (b.key === " " || b.key === "Enter") && (b.preventDefault(), y());
    },
    onKeyUp: (b) => {
      (b.key === " " || b.key === "Enter") && x();
    },
    onBlur: x,
    onClick: (b) => b.preventDefault(),
    onContextMenu: (b) => b.preventDefault()
  }, phase: s, progress: i / lo, reset: g };
}
function tT({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = eT({ onConfirm: i, holdMs: n, disabled: s }), u = Ne(), d = Ct(), f = l === "committed", h = Math.round(n / 100) / 10, p = Wo(0), g = bo(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return $(() => {
    if (!f) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [f, c]), $(() => {
    if (u) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = Pi(p, 1, { duration: J.tick, ease: "linear" });
      return () => w.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const w = Pi(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const x = Pi(p, 0, { duration: n * y / Rg / 1e3, ease: Lg });
    return () => x.stop();
  }, [l, n, u, p]), /* @__PURE__ */ E(
    Be,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ m(xh, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ m(
          X.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ m(xh, { committed: f, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ E("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          h,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ m("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f ? t : "" })
      ]
    }
  );
}
function xh({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: J.settle, ease: Lg };
  return /* @__PURE__ */ E("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ m(
      X.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ E(
      X.span,
      {
        initial: !1,
        animate: { opacity: e ? 1 : 0 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
        children: [
          /* @__PURE__ */ m(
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
              children: /* @__PURE__ */ m("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
function k8({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = Zh(), a = V(null);
  return $(() => {
    a.current?.focus();
  }, []), /* @__PURE__ */ E(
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
        /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ m("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ m("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ E("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ m(Be, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ m(tT, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ m(Be, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const nT = yg.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function M8({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ m(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: nT }
    }
  );
  return t ? /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ m("div", { className: "inline-flex", children: i });
}
const iT = ye.out, rT = { duration: 0 }, oT = typeof window > "u" ? $ : st;
function sT({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, s] = z({ status: "loading", instant: !1 }), o = V(t);
  o.current = t;
  const a = V(n);
  return a.current = n, oT(() => {
    const l = i.current, c = (p, g) => s((y) => y.status === p && y.instant === g ? y : { status: p, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, f = () => {
      u && (c("ready", d), o.current?.());
    }, h = () => {
      u && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? f() : h(), () => {
      u = !1;
    }) : (c("loading", !1), l.addEventListener("load", f), l.addEventListener("error", h), () => {
      u = !1, l.removeEventListener("load", f), l.removeEventListener("error", h);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function aT({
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
  const d = Ne() === !0, { ref: f, status: h, instant: p } = sT({ src: e, onReady: l, onError: c }), g = h === "ready", y = d || p, x = y ? rT : { duration: J.arrive, ease: iT };
  return /* @__PURE__ */ E(
    "div",
    {
      "aria-busy": h === "loading",
      "data-status": h,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: K("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ m(
          X.img,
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
              y ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: x
          }
        ),
        h === "error" ? /* @__PURE__ */ m("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ m(ie, { name: "image" }) }) : null
      ]
    }
  );
}
const lT = ye.out;
function qc({ draw: e = !1, size: t = 12, className: n }) {
  const i = Ne() === !0;
  return /* @__PURE__ */ m("svg", { "aria-hidden": !0, "data-drawn": e && !i ? "" : void 0, width: t, height: t, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: n, children: /* @__PURE__ */ m(X.path, { d: "m1.76,7.004l2.25,3L10.24,1.746", initial: e && !i ? { pathLength: 0 } : !1, animate: { pathLength: 1 }, transition: { duration: J.arrive, ease: lT } }) });
}
const cT = [
  ["a die", 16, 16, 16],
  ["a golf ball", 43, 43, 43],
  ["a tennis ball", 67, 67, 67],
  ["an AA battery", 50, 14, 14],
  ["a matchbox", 53, 36, 15],
  ["a deck of cards", 91, 66, 19],
  ["a stick of butter", 121, 32, 32],
  ["a hockey puck", 76, 76, 25],
  ["a soda can", 122, 66, 66],
  ["a CD case", 142, 125, 10],
  ["a paperback", 178, 108, 25],
  ["a brick", 194, 92, 57],
  ["a shoebox", 330, 190, 120]
], uT = [
  ["a paper clip", 33],
  ["an AA battery", 50],
  ["a sticky note", 76],
  ["a bank card", 86],
  ["a light bulb", 110],
  ["a soda can", 122],
  ["a CD case", 142],
  ["a dollar bill", 156],
  ["a paperback", 178],
  ["a new pencil", 190],
  ["a chopstick", 230],
  ["a sheet of paper", 288],
  ["a hammer", 330],
  ["a bowling pin", 381],
  ["a baseball bat", 840],
  ["a guitar", 1e3]
], dT = 0.12, fT = 0.05;
function hT(e) {
  if (e?.length !== 3) return null;
  const t = [...e].sort((o, a) => a - o), n = ([, ...o]) => Math.max(...o.map((a, l) => Math.abs(t[l] - a) / a)), i = (o, a) => o.filter((l) => n(l) <= a).sort((l, c) => n(l) - n(c))[0]?.[0], r = i(cT, dT);
  if (r) return `About as big as ${r}`;
  const s = i(uT, fT);
  return s ? `About as long as ${s}` : null;
}
const wh = 3e4;
function pT(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = z(() => Date.now());
  return $(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + wh - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < wh : !1;
}
const Ig = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function Og({ says: e, seen: t }) {
  return /* @__PURE__ */ E("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ m(ie, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ m("span", { className: "truncate", children: e })
  ] });
}
function S8({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Hm(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Um(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = pT(c, e.buildingSince), [f, h] = z(e.status !== "built");
  $(() => {
    e.status !== "built" && h(!0);
  }, [e.status]);
  const p = e.pieces ? null : hT(e.bbox), g = U0(), y = qh(), x = e.thumbnailUrl && y ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ E(
    "div",
    {
      onContextMenu: (w) => g.open(w, i ? void 0 : n),
      className: "chrome group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        g.menu,
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ m(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${u ? "bg-raised/60" : "bg-ground"}`,
            children: u ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ m(
                aT,
                {
                  src: x,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ m(Dg, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ m("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ m(
          Ic,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ E("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ m(mT, { name: e.name, onDone: (w) => r?.(w) }) : /* @__PURE__ */ m("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ m("span", { className: "text-warn", children: /* @__PURE__ */ m(ie, { name: "warning" }) }) : c ? /* @__PURE__ */ m(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ m("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ m(ie, { name: "warning" }) }) : e.status === "built" && e.printed === void 0 ? /* @__PURE__ */ m("span", { className: "text-pass", children: /* @__PURE__ */ m(qc, { draw: f }) }) : null
          ] }),
          /* @__PURE__ */ E("div", { className: "text-caption relative text-muted normal-case", children: [
            /* @__PURE__ */ m("p", { className: `truncate transition-opacity ${p ? "group-focus-within:opacity-0 group-hover:opacity-0" : ""}`, children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " }),
            p ? /* @__PURE__ */ m("p", { className: "absolute inset-0 truncate opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100", children: p }) : null
          ] })
        ] }),
        /* @__PURE__ */ E("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${Ig(!!e.mark && !l)}`, children: [
          e.printed !== void 0 && !u && !l ? /* @__PURE__ */ E("span", { className: `flex items-center gap-1.5 normal-case ${e.printed ? "text-pass" : ""}`, children: [
            e.printed ? /* @__PURE__ */ m(ie, { name: "check" }) : null,
            e.printed ? "Printed" : "Not printed"
          ] }) : u ? /* @__PURE__ */ E("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ m("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ m(Og, { ...e.mark }) : /* @__PURE__ */ m("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u || e.printed !== void 0 ? "" : xc(e.revision)) })
        ] })
      ]
    }
  );
}
function mT({ name: e, onDone: t }) {
  const [n, i] = z(e), r = V(!1), s = (o) => {
    r.current || (r.current = !0, t(o && o.trim() && o.trim() !== e ? o.trim() : null));
  };
  return /* @__PURE__ */ m(
    "input",
    {
      autoFocus: !0,
      "aria-label": `Rename ${e}`,
      value: n,
      onFocus: (o) => o.currentTarget.select(),
      onChange: (o) => i(o.target.value),
      onBlur: () => s(n),
      onKeyDown: (o) => {
        o.keyCode !== 229 && (o.key === "Enter" ? s(n) : o.key === "Escape" && s(null));
      },
      className: "relative z-20 h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink focus:outline-none"
    }
  );
}
function A8({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = U0(), r = qh(), s = Um(e.builtAt), o = e.pictures.slice(0, 4), { system: a } = e, l = a?.parts ?? e.parts;
  return /* @__PURE__ */ E("div", { onContextMenu: (c) => i.open(c, n), className: "chrome group relative", children: [
    i.menu,
    /* @__PURE__ */ m("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ m("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ E("div", { className: "relative flex h-full flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ m(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      a?.picture ? (
        // As tall as two rows of cards, also where nothing stands beside it.
        /* @__PURE__ */ m("div", { className: "relative flex-1 overflow-hidden rounded-t-[6px] border-b border-line-soft", style: { minHeight: 380 }, children: /* @__PURE__ */ m("img", { loading: "lazy", decoding: "async", src: a.picture(r), alt: "", className: "absolute inset-0 size-full object-contain p-5" }) })
      ) : /* @__PURE__ */ m(
        "div",
        {
          className: K(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ m("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ m(ie, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...o, ...o.length === 3 ? [null] : []].map((c, u) => /* @__PURE__ */ m("div", { className: "min-h-0 bg-ground", children: c ? c.thumbnailUrl ? /* @__PURE__ */ m(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${c.thumbnailUrl}&theme=dark` : c.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ m(Dg, { bbox: c.bbox, ghost: !c.bbox, className: "size-full" }) : null }, u))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ m("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ m(
        Ic,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ E("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ E("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ m("span", { className: "text-muted", children: /* @__PURE__ */ m(ie, { name: "folder" }) }),
          /* @__PURE__ */ m("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ m("p", { className: "text-caption truncate text-muted normal-case", children: a ? a.says : `${l} ${l === 1 ? "part" : "parts"}` })
      ] }),
      /* @__PURE__ */ E("div", { className: K("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", Ig(!!e.mark)), children: [
        /* @__PURE__ */ E("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : a ? `${l} ${l === 1 ? "part" : "parts"}${a.printed ? `, ${a.printed} printed` : ""}` : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ m(Og, { ...e.mark }) : /* @__PURE__ */ m("span", { children: a ? "System" : "Project" })
      ] })
    ] })
  ] });
}
function T8({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ E("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ m("span", { "aria-hidden": "true", style: Gc(Hc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ E("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ m("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ m("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ m("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ E("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ m(Be, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ m(Be, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function C8({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ E("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ m("span", { "aria-hidden": "true", style: Gc(Hc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ E("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ m("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ m("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const gT = 300, Fg = "nurb.odd-drawer", bh = 40, Vg = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function yT() {
  try {
    return localStorage.getItem(Fg) !== Vg();
  } catch {
    return !1;
  }
}
function E8({ query: e, onAsk: t }) {
  const [n, i] = z(null), [r] = z(yT), s = n !== null;
  $(() => {
    const l = setTimeout(() => i(e.trim()), gT);
    return () => clearTimeout(l);
  }, [e]), $(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(Fg, Vg());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > bh ? `${o.slice(0, bh).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ E("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ m(xT, {}) : null,
    /* @__PURE__ */ E("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ m("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ m("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ m(Be, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ E("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const xn = "#2B3748", zg = "#CBD3DE", co = "#8E6D3C", vh = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function uo({ shaft: e, head: [t, n], slot: i, color: r = zg }) {
  return /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m("path", { d: e, stroke: xn, strokeWidth: "4.8" }),
    /* @__PURE__ */ m("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ m("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: xn }),
    i ? /* @__PURE__ */ m("path", { d: i, stroke: xn, strokeWidth: "0.9" }) : null
  ] });
}
function xT() {
  return /* @__PURE__ */ E("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ m("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ E("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ m("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: co }),
      /* @__PURE__ */ m("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ m("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ m("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ m("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ m(uo, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ m(uo, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ m("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: xn, strokeWidth: "4.8" }),
    /* @__PURE__ */ m("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ m("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: zg, stroke: xn }),
    /* @__PURE__ */ m("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: co, stroke: xn }),
    /* @__PURE__ */ m("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: xn }),
    /* @__PURE__ */ m("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: co, stroke: xn }),
    /* @__PURE__ */ m("path", { d: vh, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ m("path", { d: vh, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ m("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ m("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: co, stroke: "#6E5216" }),
    /* @__PURE__ */ m(uo, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ m("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ m(uo, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
    /* @__PURE__ */ E("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ m("polygon", { points: "16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6", fill: "#E9CA94" }),
      /* @__PURE__ */ m("polygon", { points: "180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9", fill: "#E9CA94" }),
      /* @__PURE__ */ m("polygon", { points: "12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6", fill: "#D5AC6C" }),
      /* @__PURE__ */ m("polygon", { points: "184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7", fill: "#B28B4E" })
    ] }),
    /* @__PURE__ */ E("g", { stroke: "#A32409", strokeWidth: "1.1", children: [
      /* @__PURE__ */ m("polygon", { points: "49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9", fill: "#FF7050" }),
      /* @__PURE__ */ m("polygon", { points: "43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9", fill: "#F0421F" }),
      /* @__PURE__ */ m("polygon", { points: "73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5", fill: "#C42D12" })
    ] })
  ] });
}
function N8({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ E(
    "div",
    {
      className: K("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...s ? { "data-tauri-drag-region": !0 } : {},
      children: [
        s ? /* @__PURE__ */ m("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ m("div", { className: "relative ml-[var(--side-bar,0px)] flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function wT({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ m(
    "div",
    {
      onContextMenu: n,
      className: K("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function P8({ children: e, className: t }) {
  return /* @__PURE__ */ m(wT, { className: K("items-center justify-center", t), children: e });
}
const kh = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, $g = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Bg(e, t) {
  return $g.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const D8 = (e, t) => $g.has(e.kind) && Bg(e, t), bT = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function vT({ count: e, used: t = !1, done: n = !1 }) {
  return n ? /* @__PURE__ */ E("span", { title: "All used", className: "flex h-[18px] shrink-0 items-center text-pass", children: [
    /* @__PURE__ */ m(qc, { draw: !0 }),
    /* @__PURE__ */ m("span", { className: "sr-only", children: "All used" })
  ] }) : e ? /* @__PURE__ */ E("span", { className: `text-label shrink-0 text-ink ${t ? "font-semibold" : ""}`, children: [
    "×",
    e
  ] }) : null;
}
function L8({ items: e, saved: t, onManage: n, plain: i, using: r, done: s, places: o }) {
  return /* @__PURE__ */ E("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ m("ul", { className: "flex flex-col", children: e.map((a) => {
      const l = !!t?.length && !Bg(a, t);
      return /* @__PURE__ */ E("li", { "aria-current": r?.includes(a.name) ? "step" : void 0, className: i ? bT(!!r?.includes(a.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ m("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ m(
          "span",
          {
            className: "size-2 rounded-full",
            style: a.kind === "oring" ? { border: `2px solid ${kh.oring}` } : { backgroundColor: kh[a.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ E("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ m("span", { className: "text-[13px] leading-[18px]", children: a.name }),
          a.note ? /* @__PURE__ */ m("span", { className: "text-[12px] leading-4 font-normal text-muted", children: a.note }) : null,
          o?.[a.name] ? /* @__PURE__ */ m("span", { className: "text-[12px] leading-4 font-normal text-muted", children: o[a.name] }) : null,
          l ? /* @__PURE__ */ m("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        i ? /* @__PURE__ */ m(vT, { count: a.count, used: r?.includes(a.name), done: s?.includes(a.name) }) : /* @__PURE__ */ E("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          a.count
        ] })
      ] }, a.name);
    }) }),
    n ? /* @__PURE__ */ m(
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
function R8(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function I8({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ E(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ E(Y, { children: [
          /* @__PURE__ */ m("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function O8() {
  return /* @__PURE__ */ m("div", { className: "h-full w-px bg-line" });
}
function kT({ children: e, className: t }) {
  return /* @__PURE__ */ m("div", { className: K("flex h-full items-center px-4", t), children: e });
}
function F8({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ m(kT, { className: n, children: /* @__PURE__ */ E("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ m("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ m("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function V8({ children: e, className: t }) {
  return /* @__PURE__ */ m("div", { className: K("flex h-full items-center gap-1 px-3", t), children: e });
}
const MT = on(null);
function z8({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Oe(MT);
  return /* @__PURE__ */ E("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ m("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ m(
      Ag,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ E("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ m(ms, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ m("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ m("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const ST = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function $8({ hand: e, problem: t, print: n, actions: i, after: r, beside: s, printRef: o, handRef: a, besideRef: l }) {
  return /* @__PURE__ */ E("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col justify-end gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ m("section", { ref: a, "aria-label": "Change by hand", className: "panel mb-auto flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    s ? /* @__PURE__ */ m("div", { ref: l, className: "flex w-full shrink-0 flex-col gap-4 empty:hidden", children: s }) : null,
    /* @__PURE__ */ E("section", { ref: o, "aria-label": "Print", className: `panel min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ E("div", { className: "min-h-0 overflow-y-auto", style: ST, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ m("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null,
      i ? r : null
    ] })
  ] });
}
function B8({ children: e, plain: t }) {
  return /* @__PURE__ */ E("div", { className: "panel flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ m("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ m("span", { className: "text-label text-ink", children: e })
  ] });
}
const Mh = ye.out;
function j8({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ m(ut, { children: e ? /* @__PURE__ */ m(AT, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function AT({ expected: e, label: t, onStop: n }) {
  const i = Ne(), [r] = z(() => performance.now()), [s, o] = z(0), [a, l] = z(!1);
  return $(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ E(
    X.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: J.settle, ease: Mh, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: J.settle, ease: Mh },
      className: "panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ m(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ m("span", { className: "text-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ m("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: ji(s) }),
        n ? /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            title: "Stop, and put the old value back",
            onClick: n,
            className: "text-label pointer-events-auto -mr-1.5 rounded-[4px] px-1.5 py-0.5 font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-accent",
            children: "Stop"
          }
        ) : null,
        e ? /* @__PURE__ */ m("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ m(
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
const TT = ye.out, CT = ye.inOut, yn = 31, No = 226, gl = No - yn, ET = 700, NT = 7;
function PT(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => gl / e * i >= NT) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: yn - 1 + (r + 1) * n * gl / e, long: (r + 1) % 5 === 0 }));
}
function DT({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = Ne() === !0, o = Ct(), a = Wo(yn), l = Wo(0), c = V(r);
  c.current = r;
  const [u, d] = z(t), f = yn + gl * Math.min(1, Math.max(0, e / t)), h = V({ to: f, total: t });
  h.current = { to: f, total: t };
  const p = V(yn), g = V(void 0);
  $(() => {
    if (i) return;
    const b = (k) => {
      clearTimeout(g.current), g.current = void 0, p.current = h.current.to, d(h.current.total), s ? a.jump(p.current) : Pi(a, p.current, k ? { duration: J.arrive, ease: CT } : { duration: J.settle, ease: TT });
    };
    f >= p.current ? b(!1) : g.current ??= setTimeout(() => b(!0), ET);
  }, [f, t, i, s]), $(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), $(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = yn, s) return c.current?.();
    let b;
    const k = Pi(a, yn, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        b = Pi(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), b?.stop();
    };
  }, [i, s]);
  const y = bo(a, (b) => Math.min(b + 4, No)), x = bo(a, (b) => Math.max(0, b - 24)), w = bo(a, (b) => b > yn + 0.5 ? 1 : 0);
  return /* @__PURE__ */ m("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ E("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ E("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ m(X.line, { x1: y, x2: No, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ m("path", { d: `M${No} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ m("clipPath", { id: o, children: /* @__PURE__ */ m(X.rect, { x: "24", y: "0", width: x, height: "30" }) }),
    /* @__PURE__ */ E(X.g, { style: { opacity: w }, children: [
      /* @__PURE__ */ m(X.rect, { x: "24", y: "17", width: x, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ m("path", { clipPath: `url(#${o})`, d: PT(u).map(({ at: b, long: k }) => `M${b.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ E(X.g, { style: { x: a }, children: [
      /* @__PURE__ */ m("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ m("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ E(X.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ m("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ m("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ m("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const LT = 12, RT = 700;
function W8({ open: e = !0, ...t }) {
  return /* @__PURE__ */ m(ut, { children: e ? /* @__PURE__ */ m(IT, { ...t }, "waiting") : null });
}
function IT({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = pc(), [a] = z(() => performance.now()), [l, c] = z(0);
  $(() => {
    const w = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(w);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = z(null), [h, p] = z(!1);
  $(() => {
    if (u)
      return f({ done: n, total: i }), p(!1);
    const w = setTimeout(() => p(!0), RT);
    return () => clearTimeout(w);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = V(!1), x = () => {
    if (!s) return o();
    y.current = !0, f(null);
  };
  return $(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ E("div", { "aria-hidden": s ? void 0 : !0, className: K("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ m("span", { "aria-hidden": "true", style: Gc(Hc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ E("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ m("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ m("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ E("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ E("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ m(DT, { ...g, label: e, over: !s || h && !u, onGone: x }),
          /* @__PURE__ */ m("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ E(X.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: J.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ m("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ m("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ m("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: ji(l) })
        ] })
      ] }),
      /* @__PURE__ */ m("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= LT ? r : null })
    ] })
  ] });
}
const jg = ye.out, OT = 3e3;
function _8({ on: e }) {
  const t = Ne();
  return /* @__PURE__ */ m(ut, { children: e ? /* @__PURE__ */ m(
    X.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : J.settle, ease: jg },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function U8({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = Ne(), a = V(e), [l, c] = z(!1), [u, d] = z(!1), f = u || r;
  $(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), OT);
    return () => clearTimeout(y);
  }, [e]);
  const h = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : J.settle, ease: jg }
  };
  return /* @__PURE__ */ m("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ m(ut, { mode: "popLayout", initial: !1, children: h ? /* @__PURE__ */ m(
    X.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: h === "working" ? /* @__PURE__ */ E(Y, { children: [
        /* @__PURE__ */ m(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ E("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ E(Y, { children: [
          /* @__PURE__ */ m("span", { className: "truncate text-muted", children: t.where }),
          /* @__PURE__ */ m(
            "button",
            {
              type: "button",
              onClick: t.onOpen,
              className: "shrink-0 rounded-[3px] font-medium whitespace-nowrap text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              children: t.open
            }
          )
        ] }) : n ? /* @__PURE__ */ m("span", { className: "truncate text-muted max-sm:hidden", children: n }) : null,
        s ? /* @__PURE__ */ E(
          "button",
          {
            type: "button",
            disabled: f,
            onClick: () => {
              d(!0), s();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ m("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              f ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ m("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ E(Y, { children: [
        /* @__PURE__ */ m(qc, { draw: !0, className: "text-pass" }),
        /* @__PURE__ */ m("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    h
  ) : null }) });
}
const FT = ye.out;
function H8({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = Ne() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ E(
    X.div,
    {
      ...o,
      transition: { duration: s ? 0 : J.settle, ease: FT },
      className: K("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ m("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ E("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ E("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ m("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ E("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ m(Be, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ m(Be, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const VT = ye.out, zT = { duration: J.settle, ease: VT }, $T = { duration: 0 };
function BT({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = z("idle"), r = V("idle"), s = V(0), o = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = Ie(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = Ie(() => {
    if (r.current === "pending") return;
    c();
    const d = ++s.current;
    r.current = "pending", i("pending");
    const f = (h) => {
      !a.current || d !== s.current || (r.current = h, i(h), o.current = setTimeout(() => {
        !a.current || d !== s.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => f("success"),
      () => f("error")
    );
  }, [c, t]);
  return $(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
function jT({ still: e }) {
  return /* @__PURE__ */ E(
    X.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: J.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ m("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ m("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Sh({ d: e, extra: t }) {
  return /* @__PURE__ */ E(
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
        /* @__PURE__ */ m("path", { d: e }),
        t ? /* @__PURE__ */ m("path", { d: t }) : null
      ]
    }
  );
}
function G8({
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
  const c = Ne(), { status: u, run: d, pending: f } = BT({ action: r, resetAfter: s }), h = c ? $T : zT, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ m(jT, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ m(Sh, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ m(Sh, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((y) => y.key === u) ?? p[0];
  return /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m(
      Be,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (Ii("press"), d());
        },
        children: /* @__PURE__ */ m("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ E(
          X.span,
          {
            initial: !1,
            animate: y.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: h,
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
    /* @__PURE__ */ m("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const Ah = ye.out;
function WT(e, t = 900) {
  const [n, i] = z({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), s = V(null);
  return $(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), $(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function q8({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = WT(e, i), l = Ne(), c = t ? t(e) : String(e), [u, d] = z(c);
  $(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const f = { duration: l ? 0 : J.settle, ease: Ah }, h = { duration: l ? 0 : J.tick * 2, ease: Ah };
  return /* @__PURE__ */ E(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: K(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ m(
          X.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: f,
            className: K(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ m("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ m(ut, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ m(
          X.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: s === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: s === "down" ? "0.7em" : "-0.7em", transition: h },
            transition: h,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ m("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ m(ut, { initial: !1, children: o && s ? /* @__PURE__ */ m(
          X.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: f },
            transition: f,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: s === "up" ? /* @__PURE__ */ m("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ m("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${s}`
        ) : null }) }),
        /* @__PURE__ */ m("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${u}` : u })
      ]
    }
  );
}
const _T = ye.out, Th = [100, 93, 97, 88, 95, 91];
function UT(e, t) {
  return t > 1 && e === t - 1 ? 62 : Th[(e * 7 + 3) % Th.length];
}
function HT({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = z(!1), s = V(0);
  return $(() => {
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
function K8({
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
  const { showSkeleton: c } = HT({ loading: e, delay: s, minVisible: o }), u = Ne(), d = V(null), f = V(null), [h, p] = z(!1), g = r ?? n * i, y = { duration: u ? 0 : J.settle, ease: _T };
  return $(() => {
    const x = d.current;
    if (!x || typeof ResizeObserver > "u") return;
    const w = () => p(x.scrollHeight - x.clientHeight > 1);
    w();
    const b = new ResizeObserver(w);
    return b.observe(x), f.current && b.observe(f.current), () => b.disconnect();
  }, []), /* @__PURE__ */ E(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: h ? 0 : void 0,
      style: { height: g },
      className: K("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ m(
          X.div,
          {
            ref: f,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: y,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ m(ut, { initial: !1, children: c ? /* @__PURE__ */ m(
          X.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (x, w) => /* @__PURE__ */ m("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ m("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${UT(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ m("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Ch = ye.out, Eh = 0.35, GT = 2200;
function Y8({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = Ne(), l = Ct(), [c, u] = z(0), d = e === null;
  $(() => {
    if (!d || a) return;
    const b = performance.now();
    let k = requestAnimationFrame(function M() {
      const T = Eh * (1 - Math.exp(-(performance.now() - b) / GT));
      u((C) => Math.max(C, T)), Eh - T > 2e-3 && (k = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), h = Math.max(d ? c : 0, f), p = n ? Math.round(h * n) / n : h, g = Math.round(p * 100), y = !d && p >= 1, x = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : J.settle, ease: Ch };
  return /* @__PURE__ */ E("div", { className: K("w-full", o), children: [
    /* @__PURE__ */ E("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ m("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ E("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ m(
          X.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: w,
            children: r
          }
        ),
        /* @__PURE__ */ E(
          X.span,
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
    /* @__PURE__ */ m(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...x,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ m("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (b, k) => /* @__PURE__ */ m(
          X.span,
          {
            "data-lit": k < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : J.tick, ease: Ch }
          },
          k
        )) }) : /* @__PURE__ */ m(
          X.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: w
          }
        )
      }
    ),
    /* @__PURE__ */ m("span", { "aria-live": "polite", className: "sr-only", children: y ? s : d ? r : "" })
  ] });
}
const wa = ye.out, Nh = { duration: 0 }, Ph = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function qT({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = z(t), o = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = Ie((p) => {
    s(p), a.current?.(p);
  }, []), u = Ie(() => c("folded"), [c]), d = Ie(() => c("open"), [c]), f = Ie(() => c(o === "open" ? "folded" : "open"), [c, o]), h = Ie(() => {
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
    dismiss: h
  };
}
function X8({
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
  const f = Ne() === !0, h = Ct(), p = `${h}-body`, g = `${h}-title`, { state: y, open: x, dismissed: w, toggle: b, fold: k, dismiss: M } = qT({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), T = !!(t || n || i), C = { duration: f ? 0 : J.settle, ease: wa };
  return /* @__PURE__ */ E(Y, { children: [
    /* @__PURE__ */ m(
      X.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ E(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: K("rounded-[12px] border", Ph[r].surface, d),
            children: [
              /* @__PURE__ */ E("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ m("span", { "aria-hidden": "true", className: K("flex shrink-0", Ph[r].mark), children: /* @__PURE__ */ m(ie, { name: r === "neutral" ? "box" : "warning" }) }),
                T ? /* @__PURE__ */ E(
                  "button",
                  {
                    type: "button",
                    onClick: b,
                    onKeyDown: (N) => {
                      N.key !== "Escape" || !x || (N.stopPropagation(), k());
                    },
                    "aria-expanded": x,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ m("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ m(
                        X.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: x ? 180 : 0 },
                          transition: f ? Nh : { duration: J.tick, ease: wa },
                          children: /* @__PURE__ */ m(ie, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ m("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ m(ms, { icon: "xmark", label: u, onClick: M }) : null
              ] }),
              T ? /* @__PURE__ */ m(
                X.div,
                {
                  id: p,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: f ? Nh : { height: C, opacity: { duration: J.tick, ease: wa, delay: x ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ E("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ m("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ m("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ m("span", { role: "status", "aria-live": "polite", className: "sr-only", children: y === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const KT = ye.out, Wg = { duration: 0 }, YT = { duration: J.coast, ease: "linear", repeat: 1 / 0 };
function Z8({ linger: e = 2e3 } = {}) {
  const [t, n] = z(null), i = V(0), r = V(null), s = Ie(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = Ie(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = Ie((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = Ie(() => {
    s(), n(null);
  }, [s]), c = Ie(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = Ie(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return $(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function Q8({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Ne() === !0, s = XT(e, r ? 0 : J.settle * 1e3), o = !e && s !== null, [a, l] = z(""), c = V(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return $(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ E("div", { role: "region", "aria-label": n, className: K("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ E(
      X.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? Wg : { duration: J.settle, ease: KT },
        style: { transformOrigin: "50% 0%" },
        className: K(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ m(ZT, { tone: u, reduced: r }),
          /* @__PURE__ */ E("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ m("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ m(
              "span",
              {
                className: K(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ m(ms, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ m("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function XT(e, t) {
  const [n, i] = z(e);
  return e && e !== n && i(e), $(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function ZT({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ m("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ m(ie, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ m("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ m(ie, { name: "warning" }) }) : /* @__PURE__ */ m(
    X.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Wg : YT,
      children: /* @__PURE__ */ m(ie, { name: "loader" })
    }
  );
}
const QT = ye.out, Dh = { duration: 0 }, JT = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function J8({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = JT,
  className: r
}) {
  const s = Ne() === !0, [o, a] = z(0);
  $(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const u = setTimeout(() => a(e), 700);
    return () => clearTimeout(u);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ E(
    "div",
    {
      className: K(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ m(ut, { initial: !1, children: e > 0 ? /* @__PURE__ */ E(
          X.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Dh } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Dh : { duration: J.settle, ease: QT },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ m("span", { "aria-hidden": "true", className: K("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ m(ie, { name: "arrow-up" }) }),
              /* @__PURE__ */ m("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ m("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const _g = ye.out, vi = { duration: 0 };
function e7({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function t7({ reduced: e }) {
  return /* @__PURE__ */ m("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ m(
    X.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : J.settle, ease: _g }
    }
  ) });
}
function n7() {
  return /* @__PURE__ */ m("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ m("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function i7({ reduced: e }) {
  return /* @__PURE__ */ E(
    X.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? vi : { duration: J.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ m("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ m("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const r7 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function e9({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = e7({ steps: e, current: t, failed: n }), l = Ne() === !0, [c, u] = z("");
  $(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : J.settle, ease: _g };
  return /* @__PURE__ */ E("div", { className: K("w-full", r), children: [
    /* @__PURE__ */ m("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ E(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ m("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ m(ut, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ m(
            X.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: vi },
              transition: d,
              children: /* @__PURE__ */ m(t7, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ m(
            X.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: vi },
              transition: d,
              children: /* @__PURE__ */ m(n7, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ m(
            X.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: vi },
              transition: d,
              children: /* @__PURE__ */ m(i7, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ m(
            X.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: vi },
              transition: vi
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ m("span", { className: K("text-caption min-w-0 flex-1 truncate transition-colors", r7[f.status]), children: f.label }),
          f.meta ? /* @__PURE__ */ m(
            "span",
            {
              "aria-hidden": f.status !== "done",
              className: K(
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
    /* @__PURE__ */ m("span", { role: "status", className: "sr-only", children: c }),
    /* @__PURE__ */ m("span", { className: "sr-only", "aria-live": o || n ? "polite" : "off", children: o ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const o7 = ye.out, Ug = /-?\d*\.?\d+/g, s7 = "12", a7 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function l7(e) {
  const t = e.match(Ug);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function c7(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Ug, s7);
    return { key: s, d: l, visible: !l7(l) };
  });
}
function t9({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = a7[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ft(() => c7(o, a), [o, a]), u = Ne() ? { duration: 0 } : { duration: J.settle, ease: o7 };
  return /* @__PURE__ */ m(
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
      children: l.map((d) => /* @__PURE__ */ m(
        X.path,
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
const Hg = ye.out;
function u7({ value: e }) {
  const t = Ne() === !0;
  return /* @__PURE__ */ m("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ m(ut, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ m(
    X.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : J.tick, ease: Hg },
      children: e
    },
    e
  ) }) });
}
function n9({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = z(0), s = V(!1), o = e.length;
  $(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Ii("scan"));
  }, [o]);
  const a = wc(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((h) => h + 1), t(l.id, f);
  };
  return /* @__PURE__ */ E("div", { className: K("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ E("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ E("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ m(u7, { value: u }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ E("span", { className: "sr-only", children: [
        "Question ",
        u,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ m(X.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ m("div", { ref: a.ref, children: /* @__PURE__ */ m(ut, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ E(
      X.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: J.settle, ease: Hg },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ m("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ m("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ m("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ m(Be, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const d7 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function f7(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Lh(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(d7);
  if (!n) return t;
  for (const i of f7(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function h7(e, t) {
  const n = Lh(e), i = Lh(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function p7(e, t) {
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
function m7(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Rh = 12;
function i9({ input: e, className: t }) {
  const [n, i] = z(null), [r, s] = z(!1), o = wc(n !== null), a = m7(e), l = a?.before !== void 0 ? h7(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = p7(a.before ?? "", a.after), d = r ? u : u.slice(0, Rh);
  return /* @__PURE__ */ E("div", { className: K("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ m("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((h) => h === f ? null : f),
        className: K(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ m(X.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ m("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ E("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, h) => /* @__PURE__ */ E(
        "span",
        {
          className: K(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            f.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            f.sign,
            " ",
            f.text
          ]
        },
        h
      )),
      !r && u.length > Rh ? /* @__PURE__ */ m(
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
const Gg = ye.out;
function r9({ active: e, label: t = "Drop the photo here" }) {
  const n = Ne() === !0;
  return /* @__PURE__ */ m(ut, { initial: !1, children: e ? /* @__PURE__ */ m(
    X.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : J.tick, ease: Gg },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ m("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function o9({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = z(0), o = Ne() === !0;
  return $(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ m("span", { "aria-hidden": "true", className: K("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ m(ut, { initial: !1, children: /* @__PURE__ */ m(
    X.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : J.settle, ease: Gg },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function s9(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  A3 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  b8 as AddPrinterDialog,
  n9 as ApprovalCard,
  j7 as AssistantMarkdown,
  aT as BlurUpImage,
  B7 as BuildCard,
  Be as Button,
  z8 as ChatPanel,
  X8 as CollapsibleBanner,
  k8 as ConfirmDialog,
  o9 as CyclingPlaceholder,
  q7 as DesignsCard,
  qc as DrawnCheck,
  r9 as DropHint,
  i9 as EditChips,
  C8 as EmptyProject,
  T8 as EmptyShelf,
  u8 as ExportMenu,
  kg as Floating,
  I8 as FloatingHeader,
  MT as FoldChatContext,
  L8 as HardwareList,
  kT as HeaderCell,
  O8 as HeaderDivider,
  V8 as HeaderIcons,
  F8 as HeaderStack,
  tT as HoldToConfirm,
  ie as Icon,
  ms as IconButton,
  t9 as IconMorph,
  Dg as IsoBox,
  Q8 as LiveActivity,
  G8 as LoadingButton,
  M8 as Lockup,
  H7 as MeasurementCard,
  Ic as Menu,
  C3 as MessageLink,
  T3 as MessageLinks,
  J8 as NewItemsPill,
  E8 as NothingMatches,
  X7 as PRINTER,
  Ag as PanelStrip,
  S8 as PartCard,
  $8 as PartRail,
  c8 as PartSize,
  vT as PlainCount,
  d8 as PrinterMenu,
  Y8 as ProgressBar,
  A8 as ProjectCard,
  tl as SegmentedControl,
  Y7 as SizeCard,
  K8 as SkeletonSwap,
  U7 as SpecCard,
  N8 as Stage,
  j8 as StageBuilding,
  wT as StageColumn,
  P8 as StageEmpty,
  B8 as StageNotice,
  W8 as StageWaiting,
  U8 as StageWorking,
  JS as StepStage,
  e9 as TaskSteps,
  fA as Thing,
  Km as ToolStepCard,
  Kv as ToolStepGroup,
  L3 as UnitContext,
  H8 as UpdateCard,
  q8 as ValueFlash,
  r8 as ViewerIsland,
  _8 as WorkingFrame,
  K7 as askedSizes,
  Ng as bedLine,
  Hc as brand,
  a8 as canMakeVideo,
  p7 as changedLines,
  z3 as changedSize,
  _m as clock,
  v8 as colorName,
  y8 as countName,
  Ii as cue,
  g8 as currentVariant,
  OA as decimals,
  h7 as diffDefaults,
  F3 as dimensionSource,
  m8 as dirtyValues,
  J as duration,
  ye as ease,
  ji as elapsedLabel,
  Hm as formatBbox,
  s8 as handOn,
  Eo as heardMm,
  cs as inches,
  $7 as initials,
  Cg as isCount,
  qt as isDark,
  x8 as isLength,
  Lh as keywordDefaults,
  l8 as makeVideo,
  GM as motionUnit,
  I7 as onSelection,
  D8 as owned,
  w8 as paramWords,
  W7 as partInside,
  Tc as partWords,
  s9 as photoDescription,
  bT as plainRow,
  J7 as playedTracks,
  t8 as plug,
  Q7 as pulledColors,
  f8 as rangeFor,
  h8 as readSize,
  N7 as readSoundPrefs,
  ny as readThemeChoice,
  Um as relativeTime,
  xc as rev,
  Uc as saidIn,
  P7 as setSoundEnabled,
  D7 as setSoundVolume,
  L7 as setThemeChoice,
  G7 as settledDesigns,
  Bv as sizeIn,
  _7 as sizeName,
  p8 as sizeSaid,
  m7 as sourceEdit,
  z7 as stackLabel,
  o8 as stageFor,
  O7 as startSelecting,
  R7 as startTheme,
  n8 as steer,
  i8 as step,
  yh as tidy,
  e8 as timed,
  Z7 as toolUnits,
  R8 as totalHardware,
  _c as typedNumber,
  Eg as unitOf,
  BT as useAsyncAction,
  wc as useAutoHeight,
  _0 as useBeside,
  sT as useBlurUpImage,
  qT as useCollapsibleBanner,
  U0 as useContextMenu,
  F7 as useCopyToClipboard,
  eT as useHoldToConfirm,
  qh as useIsDark,
  Z8 as useLiveActivity,
  Zh as useModal,
  ps as useSizeSaid,
  HT as useSkeletonSwap,
  e7 as useTaskSteps,
  R3 as useUnit,
  WT as useValueFlash,
  NA as videoOf,
  At as words
};
