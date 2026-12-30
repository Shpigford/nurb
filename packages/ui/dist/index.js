import * as go from "react";
import { useSyncExternalStore as Tg, useRef as F, useLayoutEffect as Ge, useState as I, useEffect as O, useCallback as ve, createContext as jt, useId as ht, useContext as ke, useInsertionEffect as Sa, useMemo as wt, Children as Cg, isValidElement as Pg, Fragment as Aa, createElement as Ng, forwardRef as Ta, Component as Eg, useImperativeHandle as vf } from "react";
import { jsx as h, jsxs as M, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import Dg from "react-markdown";
import { MathUtils as Ae, Mesh as re, Ray as Lg, Matrix4 as et, Vector3 as L, Group as fe, MeshStandardMaterial as Pn, MeshBasicMaterial as Me, GreaterDepth as kf, DoubleSide as Pt, IncrementWrapStencilOp as Vo, BackSide as Rg, AlwaysStencilFunc as Vg, DecrementWrapStencilOp as Fo, FrontSide as Fg, Color as De, LineBasicMaterial as Vt, BufferAttribute as rt, PlaneGeometry as Yi, BoxGeometry as Ca, SphereGeometry as ci, BufferGeometry as Ft, LineSegments as Ii, EdgesGeometry as Pa, Box3 as Le, Quaternion as xt, Frustum as Ig, SRGBColorSpace as Na, Vector2 as dt, Triangle as Mf, Euler as Ts, RingGeometry as Og, CylinderGeometry as zg, LatheGeometry as Bg, CanvasTexture as $g, WebGLRenderTarget as jg, Scene as Xr, OrthographicCamera as Wg, ShaderMaterial as Sf, TextureLoader as _g, CatmullRomCurve3 as Ug, TubeGeometry as Hg, ExtrudeGeometry as Gg, ShapeGeometry as Af, Float32BufferAttribute as qg, Shape as Tf, Plane as Ea, DirectionalLight as Kg, ShadowMaterial as Yg, NeutralToneMapping as Xg, PCFShadowMap as Qg, PMREMGenerator as Zg, WebGLRenderer as Jg, ReplaceStencilOp as Io, NotEqualStencilFunc as e0, PerspectiveCamera as Cf, Raycaster as t0, Box2 as n0, Sphere as i0, InstancedMesh as r0 } from "three";
import { LineMaterial as It } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as ft } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as tn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as o0 } from "three/addons/controls/OrbitControls.js";
import { createPortal as Da } from "react-dom";
import { GLTFLoader as lc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as s0 } from "three/addons/environments/RoomEnvironment.js";
const Pf = {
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
function a0(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Pf, e);
}
const La = 0.05, l0 = 0.05, c0 = 1e-3, u0 = 4;
function d0(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + La);
}
function f0(e, t, n, i) {
  const r = n.attack + n.decay + La, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function h0(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function p0(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + La));
}
function m0(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(c0) / Math.log(e.feedback)));
}
let Oo = null;
function g0(e) {
  if (Oo)
    return Oo;
  const t = e.createGain();
  t.gain.value = u0;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Oo = t, t;
}
function cc(e, t, n) {
  const i = e.currentTime, r = g0(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? h0(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? d0(e, s, l, c) : f0(e, s, l, c);
  }
  const a = (p0(t) + m0(t.shimmer) + l0) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let gr = null, Cs = !0, Ps = 1;
function Nf(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function y0(e) {
  typeof e == "boolean" && (Cs = e);
}
function x0(e) {
  Ps = Nf(e, Ps);
}
function b0() {
  if (gr)
    return gr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    gr = new e();
  } catch {
    return null;
  }
  return gr;
}
function w0(e = "chime", t) {
  if (!Cs || !a0(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Ps * Nf(t?.volume, 1);
  if (n === 0)
    return;
  const i = b0();
  if (!i)
    return;
  const r = Pf[e];
  if (i.state === "running")
    cc(i, r, n);
  else
    try {
      i.resume().then(() => {
        Cs && i.state === "running" && cc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Jn = "nurb-sound-enabled", Ra = "nurb-sound-volume", uc = "nurb-completion-sound", Va = 0.6;
function wn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Qr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Fa(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Va;
}
<<<<<<< HEAD
function mS() {
  const e = wn(uc);
  e !== null && (e === "off" && wn(Jn) === null && Qr(Jn, "off"), Qr(uc, null));
  const t = wn(Jn) !== "off", n = wn(Ra), i = n === null ? Va : Fa(Number(n));
  return Ia(t, i), { enabled: t, volume: i };
}
function gS(e) {
  Qr(Jn, e ? null : "off"), Ia(e, v0());
}
function yS(e) {
  const t = Fa(e);
  Qr(Ra, String(t)), Ia(wn(Jn) !== "off", t);
=======
function pS() {
  const e = wn(cc);
  e !== null && (e === "off" && wn(Zn) === null && Qr(Zn, "off"), Qr(cc, null));
  const t = wn(Zn) !== "off", n = wn(La), i = n === null ? Ra : Va(Number(n));
  return Fa(t, i), { enabled: t, volume: i };
}
function mS(e) {
  Qr(Zn, e ? null : "off"), Fa(e, w0());
}
function gS(e) {
  const t = Va(e);
  Qr(La, String(t)), Fa(wn(Zn) !== "off", t);
>>>>>>> origin/main
}
function v0() {
  const e = wn(Ra);
  return e === null ? Va : Fa(Number(e));
}
function Ia(e, t) {
  try {
    y0(e), x0(t);
  } catch {
  }
}
function ri(e, t) {
  if (!(typeof window > "u") && wn(Jn) !== "off")
    try {
      w0(e, t);
    } catch {
    }
}
const Ns = "nurb-theme", Ef = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function k0() {
  let e = null;
  try {
    e = localStorage.getItem(Ns);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Es() {
  const e = k0(), t = e === "dark" || e === "system" && !!Ef?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
<<<<<<< HEAD
function xS(e) {
=======
function yS(e) {
>>>>>>> origin/main
  try {
    e === "system" ? localStorage.removeItem(Ns) : localStorage.setItem(Ns, e);
  } catch {
  }
  Es();
}
<<<<<<< HEAD
function bS() {
  Es(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Ef?.addEventListener("change", Es);
=======
function xS() {
  Es(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Nf?.addEventListener("change", Es);
>>>>>>> origin/main
}
const Ct = () => document.documentElement.dataset.theme === "dark", M0 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Df = () => Tg(M0, Ct, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, le = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, S0 = 140;
function Lf() {
  const e = F(null);
  return Ge(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = A0() ? T0(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || C0(t, n);
      });
    };
  }, []), e;
}
const A0 = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function T0(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function C0(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const o = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: S0, easing: "ease-out", fill: "forwards" }).finished.then(o, o);
}
<<<<<<< HEAD
function wS({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
=======
function bS({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
>>>>>>> origin/main
  const [i, r] = I("idle"), s = F(null);
  O(() => () => {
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
        else if (!P0(l)) throw new Error("clipboard unavailable");
        ri("success"), t?.(l), o("copied");
      } catch (c) {
        ri("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function P0(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const N0 = {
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
      children: N0[e]
    }
  );
}
const Oa = jt({});
function Xi(e) {
  const t = F(null);
  return t.current === null && (t.current = e()), t.current;
}
const E0 = typeof window < "u", Oi = E0 ? Ge : O, Qi = /* @__PURE__ */ jt(null);
function za(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Nn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const vt = (e, t, n) => n > t ? t : n < e ? e : n;
function Ds(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Ln = () => {
}, at = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Ln = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Ds(t, n));
}, at = (e, t, n) => {
  if (!e)
    throw new Error(Ds(t, n));
});
const Ot = {}, Ba = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), $a = (e) => typeof e == "object" && e !== null, ja = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Rf(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const bt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Zi = (...e) => e.reduce((t, n) => (i) => n(t(i))), oi = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Zr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return za(this.subscriptions, t), () => this.remove(t);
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
const tt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ot = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Vf = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, dc = /* @__PURE__ */ new Set();
function yo(e, t, n) {
  e || dc.has(t) || (console.warn(Ds(t, n)), dc.add(t));
}
const D0 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Ff = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, L0 = 1e-7, R0 = 12;
function V0(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Ff(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > L0 && ++a < R0);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Ji(e, t, n, i) {
  if (e === t && n === i)
    return bt;
  const r = (s) => V0(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Ff(r(s), t, i);
}
const If = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Wa = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Of = /* @__PURE__ */ Ji(0.33, 1.53, 0.69, 0.99), _a = /* @__PURE__ */ Wa(Of), zf = /* @__PURE__ */ If(_a), Bf = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * _a(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ua = (e) => 1 - Math.sin(Math.acos(e)), $f = /* @__PURE__ */ Wa(Ua), jf = /* @__PURE__ */ If(Ua), F0 = /* @__PURE__ */ Ji(0.42, 0, 1, 1), I0 = /* @__PURE__ */ Ji(0, 0, 0.58, 1), Wf = /* @__PURE__ */ Ji(0.42, 0, 0.58, 1), _f = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Uf(e, t) {
  return /* @__PURE__ */ _f(e) ? e[D0(0, e.length, t)] : e;
}
const Hf = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", fc = {
  linear: bt,
  easeIn: F0,
  easeInOut: Wf,
  easeOut: I0,
  circIn: Ua,
  circInOut: jf,
  circOut: $f,
  backIn: _a,
  backInOut: zf,
  backOut: Of,
  anticipate: Bf
}, O0 = (e) => typeof e == "string", hc = (e) => {
  if (/* @__PURE__ */ Hf(e)) {
    at(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Ji(t, n, i, r);
  } else if (O0(e))
    return at(fc[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), fc[e];
  return e;
}, yr = [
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
function z0(e) {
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
const B0 = 40;
function Gf(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = yr.reduce((v, k) => (v[k] = z0(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = o, g = () => {
    const v = Ot.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, B0), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: yr.reduce((v, k) => {
    const T = o[k];
    return v[k] = (E, C = !1, N = !1) => (n || x(), T.schedule(E, C, N)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < yr.length; k++)
      o[yr[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: ne, cancel: zt, state: Ce, steps: zo } = /* @__PURE__ */ Gf(typeof requestAnimationFrame < "u" ? requestAnimationFrame : bt, !0);
let Fr;
function $0() {
  Fr = void 0;
}
const He = {
  now: () => (Fr === void 0 && He.set(Ce.isProcessing || Ot.useManualTiming ? Ce.timestamp : performance.now()), Fr),
  set: (e) => {
    Fr = e, queueMicrotask($0);
  }
}, ei = (e) => Math.round(e * 1e5) / 1e5, qf = (e) => (t) => typeof t == "string" && t.startsWith(e), Kf = /* @__PURE__ */ qf("--"), j0 = /* @__PURE__ */ qf("var(--"), Ha = (e) => j0(e) ? W0.test(e.split("/*")[0].trim()) : !1, W0 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function pc(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ui = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, zi = {
  ...ui,
  transform: (e) => vt(0, 1, e)
}, xr = {
  ...ui,
  default: 1
}, Ga = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function _0(e) {
  return e == null;
}
const U0 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, qa = (e, t) => (n) => !!(typeof n == "string" && U0.test(n) && n.startsWith(e) || t && !_0(n) && Object.prototype.hasOwnProperty.call(n, t)), Yf = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(Ga);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, H0 = (e) => vt(0, 255, e), Bo = {
  ...ui,
  transform: (e) => Math.round(H0(e))
}, vn = {
  test: /* @__PURE__ */ qa("rgb", "red"),
  parse: /* @__PURE__ */ Yf("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Bo.transform(e) + ", " + Bo.transform(t) + ", " + Bo.transform(n) + ", " + ei(zi.transform(i)) + ")"
};
function G0(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Ls = {
  test: /* @__PURE__ */ qa("#"),
  parse: G0,
  transform: vn.transform
}, er = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Dt = /* @__PURE__ */ er("deg"), At = /* @__PURE__ */ er("%"), j = /* @__PURE__ */ er("px"), q0 = /* @__PURE__ */ er("vh"), K0 = /* @__PURE__ */ er("vw"), mc = {
  ...At,
  parse: (e) => At.parse(e) / 100,
  transform: (e) => At.transform(e * 100)
}, Kn = {
  test: /* @__PURE__ */ qa("hsl", "hue"),
  parse: /* @__PURE__ */ Yf("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + At.transform(ei(t)) + ", " + At.transform(ei(n)) + ", " + ei(zi.transform(i)) + ")"
}, Pe = {
  test: (e) => vn.test(e) || Ls.test(e) || Kn.test(e),
  parse: (e) => vn.test(e) ? vn.parse(e) : Kn.test(e) ? Kn.parse(e) : Ls.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? vn.transform(e) : Kn.transform(e),
  getAnimatableNone: (e) => {
    const t = Pe.parse(e);
    return t.alpha = 0, Pe.transform(t);
  }
}, Y0 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Xf = /* @__PURE__ */ new RegExp(Ga.source), Qf = /* @__PURE__ */ new RegExp(Y0.source, "i");
function X0(e) {
  return isNaN(e) && typeof e == "string" && (Xf.test(e) || Qf.test(e));
}
const Zf = "number", Jf = "color", Q0 = "var", Z0 = "var(", gc = "${}", J0 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function e1(e) {
  const t = e.toString();
  return Xf.test(t) || Qf.test(t);
}
function Bi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(J0, (l) => (Pe.test(l) ? (i.color.push(s), r.push(Jf), n.push(Pe.parse(l))) : l.startsWith(Z0) ? (i.var.push(s), r.push(Q0), n.push(l)) : (i.number.push(s), r.push(Zf), n.push(parseFloat(l))), ++s, gc)).split(gc);
  return { values: n, split: a, indexes: i, types: r };
}
function t1(e) {
  return Bi(e).values;
}
function eh({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Zf ? r += ei(i[s]) : o === Jf ? r += Pe.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function n1(e) {
  return eh(Bi(e));
}
const i1 = (e) => typeof e == "number" ? 0 : Pe.test(e) ? Pe.getAnimatableNone(e) : e, r1 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : i1(e);
function o1(e) {
  const t = Bi(e);
  return eh(t)(t.values.map((i, r) => r1(i, t.split[r])));
}
const st = {
  test: X0,
  parse: t1,
  createTransformer: n1,
  getAnimatableNone: o1
};
function $o(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function s1({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = $o(l, a, e + 1 / 3), s = $o(l, a, e), o = $o(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function Jr(e, t) {
  return (n) => n > 0 ? t : e;
}
const oe = (e, t, n) => e + (t - e) * n, jo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, a1 = [Ls, vn, Kn], l1 = (e) => a1.find((t) => t.test(e));
function yc(e) {
  const t = l1(e);
  if (!t)
    return Ln(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Kn && (n = s1(n)), n;
}
const xc = (e, t) => {
  const n = yc(e), i = yc(t);
  if (!n || !i)
    return Jr(e, t);
  const r = { ...n };
  return (s) => (r.red = jo(n.red, i.red, s), r.green = jo(n.green, i.green, s), r.blue = jo(n.blue, i.blue, s), r.alpha = oe(n.alpha, i.alpha, s), vn.transform(r));
}, Rs = /* @__PURE__ */ new Set(["none", "hidden"]);
function c1(e, t) {
  return Rs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function u1(e, t) {
  return (n) => oe(e, t, n);
}
function Ka(e) {
  return typeof e == "number" ? u1 : typeof e == "string" ? Ha(e) ? Jr : Pe.test(e) ? xc : h1 : Array.isArray(e) ? th : typeof e == "object" ? Pe.test(e) ? xc : d1 : Jr;
}
function th(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => Ka(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function d1(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ka(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function f1(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const h1 = (e, t) => {
  const n = st.createTransformer(t), i = Bi(e), r = Bi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Rs.has(e) && !r.values.length || Rs.has(t) && !i.values.length ? c1(e, t) : Zi(th(f1(i, r), r.values), n) : (Ln(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Jr(e, t));
}, bc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function p1(e, t) {
  const n = bc.exec(e);
  if (!n)
    return;
  const i = bc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => ei(oe(s, o, a)) + r;
}
function Ya(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return oe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = p1(e, t);
    if (r)
      return r;
  }
  return Ka(e)(e, t);
}
const m1 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ne.update(t, n),
    stop: () => zt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Ce.isProcessing ? Ce.timestamp : He.now()
  };
}, nh = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Xa = 2e4;
function Qa(e, t = 50, n = Xa, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function ih(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Qa(i), Xa);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ ot(r)
  };
}
const ge = {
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
function Vs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const g1 = 12;
function y1(e, t, n) {
  let i = n;
  for (let r = 1; r < g1; r++)
    i = i - e(i) / t(i);
  return i;
}
const Wo = 1e-3;
function x1({ duration: e = ge.duration, bounce: t = ge.bounce, velocity: n = ge.velocity, mass: i = ge.mass }) {
  let r, s;
  Ln(e <= /* @__PURE__ */ tt(ge.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = vt(ge.minDamping, ge.maxDamping, o), e = vt(ge.minDuration, ge.maxDuration, /* @__PURE__ */ ot(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, p = Vs(c, o), m = Math.exp(-d);
    return Wo - f / p * m;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, p = o * o * c * c * e, m = Math.exp(-d), g = Vs(c * c, o);
    return (-r(c) + Wo > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -Wo + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = y1(r, s, a);
  if (e = /* @__PURE__ */ tt(e), isNaN(l))
    return {
      stiffness: ge.stiffness,
      damping: ge.damping,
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
const rh = ["duration", "bounce"], oh = ["stiffness", "damping", "mass"];
function eo(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function b1(e) {
  let t = {
    velocity: ge.velocity,
    stiffness: ge.stiffness,
    damping: ge.damping,
    mass: ge.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!eo(e, oh) && eo(e, rh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * vt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ge.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = x1({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ge.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function $i(e = ge.visualDuration, t = ge.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = b1({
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
    g.restSpeed = n.restSpeed || (C ? ge.restSpeed.granular : ge.restSpeed.default), g.restDelta = n.restDelta || (C ? ge.restDelta.granular : ge.restDelta.default);
  };
  x();
  let b, w, v;
  if (f < 1) {
    const C = Vs(p, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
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
  const k = !eo(n, oh) && eo(n, rh), T = d && c || null, E = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ ot(N), n.restSpeed && n.restDelta || x(), E.calculatedDuration = T, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ tt(w(C)),
    next: (C) => {
      const N = b(C);
      if (d)
        s.done = C >= c;
      else {
        const S = /* @__PURE__ */ tt(w(C));
        s.done = Math.abs(S) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return s.value = s.done ? g.target : N, s;
    },
    toString: () => {
      const C = Math.min(Qa(E), Xa), N = nh((S) => E.next(C * S).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return E;
}
$i.applyToOptions = (e) => {
  const t = ih(e, 100, $i);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ tt(t.duration), e.type = "keyframes", e;
};
function Fs({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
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
    p(f.value) && (k = C, T = $i({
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
function w1(e, t, n) {
  const i = [], r = n || Ot.mix || Ya, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || bt : t;
      a = Zi(l, a);
    }
    i.push(a);
  }
  return i;
}
function sh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (at(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = w1(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ oi(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(vt(e[0], e[s - 1], u)) : c;
}
function ah(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ oi(0, t, i);
    e.push(oe(n, 1, r));
  }
}
function lh(e) {
  const t = [0];
  return ah(t, e.length - 1), t;
}
function v1(e, t) {
  return e.map((n) => n * t);
}
function k1(e, t) {
  return e.map(() => t || Wf).splice(0, e.length - 1);
}
function Yn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ _f(i) ? i.map(hc) : hc(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Ot.mix || Ya)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? vt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = v1(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : lh(t),
    e
  ), a = sh(o, t, {
    ease: Array.isArray(r) ? r : k1(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const M1 = 5;
function S1(e, t, n) {
  const i = Math.max(t - M1, 0);
  return /* @__PURE__ */ Vf(n - e(i), t - i);
}
function A1(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : S1((i) => e.next(i).value, t, e.next(t).value);
}
const T1 = (e) => e !== null;
function xo(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(T1), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const C1 = {
  decay: Fs,
  inertia: Fs,
  tween: Yn,
  keyframes: Yn,
  spring: $i
};
function ch(e) {
  typeof e.type == "string" && (e.type = C1[e.type]);
}
function uh(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: He.now(),
    frameTimestamp: Ce.timestamp,
    frameIsProcessing: Ce.isProcessing
  };
}
function dh(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...uh("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function P1(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...uh("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Za {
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
const N1 = (e) => e / 100;
class to extends Za {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== He.now() && this.tick(He.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), dh(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    ch(t);
    const { type: n = Yn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Yn;
    process.env.NODE_ENV !== "production" && l !== Yn && at(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Yn && typeof a[0] != "number" && (this.mixKeyframes = Zi(N1, Ya(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Qa(c));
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
      !A && N >= 1 && (A = 1), A === 1 && S--, S = Math.min(S, d + 1), S % 2 && (f === "reverse" ? (A = 1 - A, p && (A -= p / a)) : f === "mirror" && (k = o)), v = vt(0, 1, A) * a;
    }
    let T;
    w ? (this.delayState.value = u[0], T = this.delayState) : T = k.next(v), s && !w && (T.value = s(T.value));
    let { done: E } = T;
    !w && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== Fs && (T.value = xo(u, this.options, x, this.speed)), g && g(T.value), C && this.finish(), T;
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
    t = /* @__PURE__ */ tt(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return A1(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = m1, startTime: n } = this.options;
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
const E1 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function D1(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Ga) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = E1.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const L1 = /\b([a-z-]*)\(.*?\)/gu, Is = {
  ...st,
  getAnimatableNone: (e) => {
    const t = e.match(L1);
    return t ? t.map(D1).join(" ") : e;
  }
}, Os = {
  ...st,
  getAnimatableNone: (e) => {
    const t = st.parse(e);
    return st.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, wc = {
  ...ui,
  transform: Math.round
}, zs = {
  rotate: Dt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Dt,
  rotateX: Dt,
  rotateY: Dt,
  rotateZ: Dt,
  scale: xr,
  scaleX: xr,
  scaleY: xr,
  scaleZ: xr,
  skew: Dt,
  skewX: Dt,
  skewY: Dt,
  distance: j,
  translateX: j,
  translateY: j,
  translateZ: j,
  x: j,
  y: j,
  z: j,
  perspective: j,
  transformPerspective: j,
  opacity: zi,
  originX: mc,
  originY: mc,
  originZ: j
}, Tt = {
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
  ...zs,
  zIndex: wc,
  // SVG
  fillOpacity: zi,
  strokeOpacity: zi,
  numOctaves: wc
}, R1 = {
  ...Tt,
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
  filter: Is,
  WebkitFilter: Is,
  mask: Os,
  WebkitMask: Os
}, fh = (e) => R1[e], V1 = /* @__PURE__ */ new Set([Is, Os]);
function Ja(e, t) {
  let n = fh(e);
  return V1.has(n) || (n = st), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function F1(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const kn = (e) => e * 180 / Math.PI, Bs = (e) => {
  const t = kn(Math.atan2(e[1], e[0]));
  return $s(t);
}, I1 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Bs,
  rotateZ: Bs,
  skewX: (e) => kn(Math.atan(e[1])),
  skewY: (e) => kn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, $s = (e) => (e = e % 360, e < 0 && (e += 360), e), vc = Bs, kc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Mc = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), O1 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: kc,
  scaleY: Mc,
  scale: (e) => (kc(e) + Mc(e)) / 2,
  rotateX: (e) => $s(kn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => $s(kn(Math.atan2(-e[2], e[0]))),
  rotateZ: vc,
  rotate: vc,
  skewX: (e) => kn(Math.atan(e[4])),
  skewY: (e) => kn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function js(e) {
  return e.includes("scale") ? 1 : 0;
}
function Ws(e, t) {
  if (!e || e === "none")
    return js(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = O1, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = I1, r = a;
  }
  if (!r)
    return js(t);
  const s = i[t], o = r[1].split(",").map(z1);
  return typeof s == "function" ? s(o) : o[s];
}
const hh = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Ws(n, t);
};
function z1(e) {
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
], Wt = /* @__PURE__ */ new Set([...nn, "pathRotation"]), Sc = (e) => e === ui || e === j, B1 = /* @__PURE__ */ new Set(["x", "y", "z"]), $1 = nn.filter((e) => !B1.has(e));
function j1(e) {
  const t = [];
  return $1.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const W1 = /* @__PURE__ */ new Set(["bottom", "right"]);
function Ac(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Sn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Ac(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Ac(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Ws(e, "x"),
  y: ({ transform: e }) => Ws(e, "y")
};
Sn.translateX = Sn.x;
Sn.translateY = Sn.y;
const An = /* @__PURE__ */ new Set();
let _s = !1, Us = !1, Hs = !1;
function ph() {
  if (Us) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    An.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), W1.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = j1(r);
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
  Us = !1, _s = !1, An.forEach((e) => e.complete(Hs)), An.clear();
}
function mh() {
  An.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Us = !0);
  });
}
function _1() {
  Hs = !0, mh(), ph(), Hs = !1;
}
function U1(e, t, n) {
  if (typeof e == "string") {
    if (Ba(e) || ja(e))
      return parseFloat(e);
    if (!st.test(e) && st.test(n))
      return Ja(t, n);
  }
  return e ?? void 0;
}
class el {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (An.add(this), _s || (_s = !0, ne.read(mh), ne.resolveKeyframes(ph))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = U1(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    F1(t);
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
const tl = (e) => e.startsWith("--");
function gh(e, t, n) {
  tl(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const H1 = {};
function yh(e, t) {
  const n = /* @__PURE__ */ Rf(e);
  return () => H1[t] ?? n();
}
const G1 = /* @__PURE__ */ yh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), xh = /* @__PURE__ */ yh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Ai = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Tc = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Ai([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Ai([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Ai([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Ai([0.33, 1.53, 0.69, 0.99])
};
function bh(e, t) {
  if (e)
    return typeof e == "function" ? xh() ? nh(e, t) : "ease-out" : /* @__PURE__ */ Hf(e) ? Ai(e) : Array.isArray(e) ? e.map((n) => bh(n, t) || Tc.easeOut) : Tc[e];
}
function q1(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = bh(a, r);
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
function nl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function K1({ type: e, ...t }) {
  return nl(e) && xh() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class wh extends Za {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, at(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = K1(t);
    this.animation = q1(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = xo(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), gh(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, dh(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ tt(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && G1() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), bt) : r(this);
  }
}
const vh = {
  anticipate: Bf,
  backInOut: zf,
  circInOut: jf
};
function Y1(e) {
  return e in vh;
}
function X1(e) {
  typeof e.ease == "string" && Y1(e.ease) && (e.ease = vh[e.ease]);
}
const _o = 10;
class Q1 extends wh {
  constructor(t) {
    X1(t), ch(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new to({
      ...o,
      autoplay: !1
    }), l = Math.max(_o, He.now() - this.startTime), c = vt(0, _o, l - _o), u = a.sample(l).value, { name: d } = this.options;
    s && d && gh(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Cc = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(st.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Z1(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function J1(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Cc(r, t), a = Cc(s, t);
  return !o || !a ? (o !== a && Ln(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Z1(e) || (n === "spring" || nl(n)) && i;
}
function Gs(e) {
  e.duration = 0, e.type = "keyframes";
}
const qs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), ey = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function ty(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && ey.test(e[t]))
      return !0;
  return !1;
}
const Pc = /* @__PURE__ */ new Set([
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
]), ny = /* @__PURE__ */ Rf(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function iy(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(qs.has(n) || Pc.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return ny() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (qs.has(n) || Pc.has(n) && ty(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const ry = 40;
class oy extends Za {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = He.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || el;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = He.now();
    let d = !0;
    J1(t, s, o, a) || (d = !1, (Ot.instantAnimations || !l) && u?.(xo(t, i, n)), t[0] = t[t.length - 1], Gs(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > ry ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && iy(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Q1(i);
      } catch {
        g = new to(i);
      }
    } else
      g = new to(i);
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
    return this._animation || (this.keyframeResolver?.resume(), _1()), this._animation;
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
class sy {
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
    return Nc(this.animations, "duration");
  }
  get iterationDuration() {
    return Nc(this.animations, "iterationDuration");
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
function Nc(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class ay extends sy {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function kh(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Ec = 30, ly = (e) => !isNaN(parseFloat(e)), Ei = {
  current: void 0
};
class Di {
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
    this.current = t, this.updatedAt = He.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = ly(this.current));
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
    return process.env.NODE_ENV !== "production" && yo(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Zr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Zr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return Ei.current && Ei.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Ec)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Ec);
    return /* @__PURE__ */ Vf(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
  return new Di(e, t);
}
function Mh(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function il(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Mh(n, e) : n;
}
const cy = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, uy = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), dy = {
  type: "keyframes",
  duration: 0.8
}, fy = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, hy = (e, { keyframes: t }) => t.length > 2 ? dy : Wt.has(e) ? e.startsWith("scale") ? uy(t[1]) : cy : fy, py = /* @__PURE__ */ new Set([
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
function my(e) {
  for (const t in e)
    if (!py.has(t))
      return !0;
  return !1;
}
const bo = (e, t, n, i = {}, r, s) => (o) => {
  const a = il(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ tt(l);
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
  my(a) || Object.assign(u, hy(e, u)), u.duration && (u.duration = /* @__PURE__ */ tt(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ tt(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (Gs(u), u.delay === 0 && (d = !0)), (Ot.instantAnimations || Ot.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, Gs(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = xo(u.keyframes, a);
    if (f !== void 0) {
      ne.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new to(u) : new oy(u);
}, gy = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function yy(e) {
  const t = gy.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const xy = 4;
function Sh(e, t, n = 1) {
  at(n <= xy, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = yy(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return Ba(o) ? parseFloat(o) : o;
  }
  return Ha(r) ? Sh(r, t, n + 1) : r;
}
function Dc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function rl(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Dc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Dc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function Tn(e, t, n) {
  const i = e.getProps();
  return rl(i, t, n !== void 0 ? n : i.custom, e);
}
const ol = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...nn
]), Ks = (e) => Array.isArray(e);
function by(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Bt(n));
}
function wy(e) {
  return Ks(e) ? e[e.length - 1] || 0 : e;
}
function vy(e, t) {
  const n = Tn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = wy(s[o]);
    by(e, o, a);
  }
}
const Ne = (e) => !!(e && e.getVelocity);
function ky(e) {
  return !!(Ne(e) && e.add);
}
function Ys(e, t) {
  const n = e.getValue("willChange");
  if (ky(n))
    return n.add(t);
  if (!n && Ot.WillChange) {
    const i = new Ot.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function tr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const My = "framerAppearId", Ah = "data-" + tr(My);
function Th(e) {
  return e.props[Ah];
}
const Sy = typeof window < "u";
function Ay({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Ch(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Mh(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), x = a[m];
    if (x === void 0 || f && Ay(f, m))
      continue;
    const b = {
      delay: n,
      ...il(s || {}, m)
    };
    u && (b.skipAnimations = !0);
    const w = g.get();
    if (w !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === w && !b.velocity) {
      ne.update(() => g.set(x));
      continue;
    }
    let v = !1;
    if (Sy && window.MotionHandoffAnimation) {
      const E = Th(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, ne);
        C !== null && (b.startTime = C, v = !0);
      }
    }
    Ys(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(bo(m, g, x, k && ol.has(m) ? { type: !1 } : b, e, v));
    const T = g.animation;
    T && d.push(T);
  }
  if (o) {
    const m = () => ne.update(() => {
      o && vy(e, o);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function Xs(e, t, n = {}) {
  const i = Tn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Ch(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return Ty(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function Ty(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Xs(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + kh(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Cy(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Xs(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Xs(e, t, n);
  else {
    const r = typeof t == "function" ? Tn(e, t, n.custom) : t;
    i = Promise.all(Ch(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Py = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Ny = (e) => (t) => t.test(e), Ey = [ui, j, At, Dt, K0, q0, Py], Lc = (e) => Ey.find(Ny(e));
function Dy(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ja(e) : !0;
}
const Ly = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Ry(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !Ly.has(s) && e1(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Ja(n, r));
}
class Ph extends el {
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
      if (typeof d == "string" && (d = d.trim(), Ha(d))) {
        const f = Sh(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !ol.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Lc(r), a = Lc(s), l = pc(r), c = pc(s);
    if (l !== c && Sn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Sc(o) && Sc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Sn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Dy(t[r])) && i.push(r);
    i.length && Ry(t, i, n);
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
const sl = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], al = [];
function Vy(e) {
  at(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Nh(e), al.unshift(e);
}
function Nh(e) {
  Nn(al, e);
}
function Fy(e) {
  return al.find((t) => t.test(e));
}
function Eh(e, t, n = {}, i) {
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
    u.start(bo(l, u, c, o && ol.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Dh(e, t, n, i, r) {
  return Eh((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = Iy(l) ?? e.read(t, s, l), at(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Bt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function Iy(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function ti(e) {
  return $a(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function di(e) {
  return $a(e) && "ownerSVGElement" in e;
}
const $t = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function ll(e, t, n) {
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
class Oy {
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
function cl(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new Oy(t);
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
const zy = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Rc = {};
function By(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Rc[o] || (Rc[o] = (zy[o] || o) + "(")) + $t(a, zs[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + $t(r, zs.pathRotation) + ")"), t || "none";
}
const $y = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Uo = (e, t) => $t(e.get(t)?.get(), Tt[t]), ul = (e, t, n, i) => {
  let r, s;
  if (Wt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => nn.indexOf(a) - nn.indexOf(l)));
    }
    t.get("transform") || (!ti(e) && !t.get("transformBox") && ul(e, t, "transformBox", new Di("fill-box")), t.set("transform", new Di("none"), () => {
      e.style.transform = By(t);
    })), s = t.get("transform");
  } else $y.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Di(""), () => {
    const o = Uo(t, "originX") ?? "50%", a = Uo(t, "originY") ?? "50%", l = Uo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : tl(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = $t(i.get(), Tt[n]);
  };
  return t.set(n, i, r, s);
}, jy = (e) => ti(e) || di(e), Lh = (e, t) => {
  if (Wt.has(t))
    return hh(e, t);
  const n = getComputedStyle(e), i = tl(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Wy = /* @__PURE__ */ cl(ul, {
  test: jy,
  read: Lh
}), _y = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Uy = nn.length;
function Hy(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < Uy; o++) {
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
      const u = $t(l, Tt[a]);
      if (!c) {
        r = !1;
        const d = _y[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${$t(s, Tt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function dl(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Wt.has(l)) {
      o = !0;
      continue;
    } else if (Kf(l)) {
      r[l] = c;
      continue;
    } else {
      const u = $t(c, Tt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = Hy(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const Gy = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, qy = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Ky(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? Gy : qy;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const fl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Rh(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (dl(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of fl)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && Ky(d, r, s, o, !1);
}
function Yy(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Vc = (e, t, n, i, r = n) => {
  const s = Yy(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = tr(r));
  const o = Tt[n] || Tt[r], a = s ? () => {
    e[r] = $t(i.get(), Tt[n]);
  } : () => {
    const l = $t(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Xy(e, t, n, i) {
  return ne.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Di("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Qy = (e, t, n, i) => n.startsWith("path") ? Xy(e, t, n, i) : n.startsWith("attr") ? Vc(e, t, n, i, Vh(n)) : (n in e.style ? ul : Vc)(e, t, n, i), Zy = (e, t) => Wt.has(t) ? Tt[t]?.default || 0 : fl.includes(t) ? Lh(e, t) : (t = Vh(t), e.getAttribute(tr(t)) ?? e.getAttribute(t) ?? void 0), Jy = /* @__PURE__ */ cl(Qy, {
  test: di,
  read: Zy
});
function Vh(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Fh({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function ex({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function tx(e, t) {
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
function Ho(e) {
  return e === void 0 || e === 1;
}
function Qs({ scale: e, scaleX: t, scaleY: n }) {
  return !Ho(e) || !Ho(t) || !Ho(n);
}
function gn(e) {
  return Qs(e) || Ih(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Ih(e) {
  return Fc(e.x) || Fc(e.y);
}
function Fc(e) {
  return e && e !== "0%";
}
function no(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Ic(e, t, n, i, r) {
  return r !== void 0 && (e = no(e, r, i)), no(e, n, i) + t;
}
function Zs(e, t = 0, n = 1, i, r) {
  e.min = Ic(e.min, t, n, i, r), e.max = Ic(e.max, t, n, i, r);
}
function Oh(e, { x: t, y: n }) {
  Zs(e.x, t.translate, t.scale, t.originPoint), Zs(e.y, n.translate, n.scale, n.originPoint);
}
const Oc = 0.999999999999, zc = 1.0000000000001;
function nx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (St(e.x, -s.scroll.offset.x), St(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Oh(e, o)), i && gn(s.latestValues) && Ir(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < zc && t.x > Oc && (t.x = 1), t.y < zc && t.y > Oc && (t.y = 1);
}
function St(e, t) {
  e.min += t, e.max += t;
}
function Bc(e, t, n, i, r = 0.5) {
  const s = oe(e.min, e.max, r);
  Zs(e, t, n, s, i);
}
function $c(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Ir(e, t, n) {
  const i = n ?? e;
  Bc(e.x, $c(t.x, i.x), t.scaleX, t.scale, t.originX), Bc(e.y, $c(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function hl(e, t) {
  return Fh(tx(e.getBoundingClientRect(), t));
}
function ix(e, t, n) {
  const i = hl(e, n), { scroll: r } = t;
  return r && (St(i.x, r.offset.x), St(i.y, r.offset.y)), i;
}
const rx = {}, ox = (e) => di(e) ? Jy : Wy;
class sx {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Ph;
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
    return hl(this.current);
  }
  getProps() {
    return rx;
  }
}
function ax(e, t, n, i) {
  if (i)
    return Eh((s) => i.getValue(s, null), t, n, i);
  const r = ox(e);
  return Dh(r, e, t, n, new sx(r, e));
}
const lx = /* @__PURE__ */ cl((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => $a(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: pl } = /* @__PURE__ */ Gf(queueMicrotask, !1), gt = {
  x: !1,
  y: !1
};
function zh() {
  return gt.x || gt.y;
}
function cx(e) {
  return e === "x" || e === "y" ? gt[e] ? null : (gt[e] = !0, () => {
    gt[e] = !1;
  }) : gt.x || gt.y ? null : (gt.x = gt.y = !0, () => {
    gt.x = gt.y = !1;
  });
}
function Bh(e, t) {
  const n = ll(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function ux(e) {
  return !(e.pointerType === "touch" || zh());
}
function dx(e, t, n = {}) {
  const [i, r, s] = Bh(e, n);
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
      if (!ux(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const $h = (e, t) => t ? e === t ? !0 : $h(e, t.parentElement) : !1, ml = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, fx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function hx(e) {
  return fx.has(e.tagName) || e.isContentEditable === !0;
}
const px = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function mx(e) {
  return px.has(e.tagName) || e.isContentEditable === !0;
}
const Or = /* @__PURE__ */ new WeakSet();
function jc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Go(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const gx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = jc(() => {
    if (Or.has(n))
      return;
    Go(n, "down");
    const r = jc(() => {
      Go(n, "up");
    }), s = () => Go(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Wc(e) {
  return ml(e) && !zh();
}
const _c = /* @__PURE__ */ new WeakSet();
function yx(e, t, n = {}) {
  const [i, r, s] = Bh(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!Wc(a) || _c.has(a))
      return;
    Or.add(l), n.stopPropagation && _c.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), Or.has(l) && Or.delete(l), Wc(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || $h(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), ti(a) && (a.addEventListener("focus", (c) => gx(c, r)), !hx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const zr = /* @__PURE__ */ new WeakMap();
let Br;
const jh = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : di(i) && "getBBox" in i ? i.getBBox()[t] : i[n], xx = /* @__PURE__ */ jh("inline", "width", "offsetWidth"), bx = /* @__PURE__ */ jh("block", "height", "offsetHeight");
function wx({ target: e, borderBoxSize: t }) {
  zr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return xx(e, t);
      },
      get height() {
        return bx(e, t);
      }
    });
  });
}
function vx(e) {
  e.forEach(wx);
}
function kx() {
  typeof ResizeObserver > "u" || (Br = new ResizeObserver(vx));
}
function Mx(e, t) {
  Br || kx();
  const n = ll(e);
  return n.forEach((i) => {
    let r = zr.get(i);
    r || (r = /* @__PURE__ */ new Set(), zr.set(i, r)), r.add(t), Br?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = zr.get(i);
      r?.delete(t), r?.size || Br?.unobserve(i);
    });
  };
}
const $r = /* @__PURE__ */ new Set();
let Xn;
function Sx() {
  Xn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    $r.forEach((t) => t(e));
  }, window.addEventListener("resize", Xn);
}
function Ax(e) {
  return $r.add(e), Xn || Sx(), () => {
    $r.delete(e), !$r.size && typeof Xn == "function" && (window.removeEventListener("resize", Xn), Xn = void 0);
  };
}
function Uc(e, t) {
  return typeof e == "function" ? Ax(e) : Mx(e, t);
}
function Tx(e) {
  return di(e) && e.tagName === "svg";
}
function Cx(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = sh(r, s, o);
  return t ? a(i) : a;
}
const Hc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Qn = () => ({
  x: Hc(),
  y: Hc()
}), Gc = () => ({ min: 0, max: 0 }), Te = () => ({
  x: Gc(),
  y: Gc()
}), Wh = /* @__PURE__ */ new WeakMap();
function wo(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function ji(e) {
  return typeof e == "string" || Array.isArray(e);
}
const gl = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], io = ["initial", ...gl];
function vo(e) {
  if (wo(e.animate))
    return !0;
  for (let t = 0; t < io.length; t++)
    if (ji(e[io[t]]))
      return !0;
  return !1;
}
function _h(e) {
  return !!(vo(e) || e.variants);
}
function Px(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ne(r))
      e.addValue(i, r);
    else if (Ne(s))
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
const ro = { current: null }, yl = { current: !1 }, Nx = typeof window < "u";
function Uh() {
  if (yl.current = !0, !!Nx)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => ro.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      ro.current = !1;
}
const qc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let oo = {};
function Hh(e) {
  oo = e;
}
function Ex() {
  return oo;
}
class Dx {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = el, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = He.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ne.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = vo(n), this.isVariantNode = _h(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in f) {
      const m = f[p];
      c[p] !== void 0 && Ne(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Wh.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (yl.current || Uh(), this.shouldReduceMotion = ro.current), process.env.NODE_ENV !== "production" && yo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && qs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new wh({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ tt(u)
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
    for (t in oo) {
      const n = oo[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Te();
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
    for (let i = 0; i < qc.length; i++) {
      const r = qc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = Px(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i != null && (typeof i == "string" && (Ba(i) || ja(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !st.test(i) && st.test(n) && (i = Ja(t, n))
    ), this.setBaseTarget(t, Ne(i) ? i.get() : i)), Ne(i) ? i.get() : i;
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
      const s = rl(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ne(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Zr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    pl.render(this.render);
  }
}
class Gh extends Dx {
  constructor() {
    super(...arguments), this.KeyframeResolver = Ph;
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
    Ne(t) && (this.childSubscription = t.on("change", (n) => {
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
function qh(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Kc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const vi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (j.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Kc(e, t.target.x), i = Kc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Lx = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = st.parse(e);
    if (r.length > 5)
      return i;
    const s = st.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = oe(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Js = {
  borderRadius: {
    ...vi,
    applyTo: [...sl]
  },
  borderTopLeftRadius: vi,
  borderTopRightRadius: vi,
  borderBottomLeftRadius: vi,
  borderBottomRightRadius: vi,
  boxShadow: Lx
};
function Kh(e, { layout: t, layoutId: n }) {
  return Wt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Js[e] || e === "opacity");
}
function xl(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ne(i[o]) || r && Ne(r[o]) || Kh(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function Rx(e) {
  return window.getComputedStyle(e);
}
class Vx extends Gh {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = qh;
  }
  mount(t) {
    at(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Wt.has(n))
      return this.projection?.isProjecting ? js(n) : hh(t, n);
    {
      const i = Rx(t), r = (Kf(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return hl(t, n);
  }
  build(t, n, i) {
    dl(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return xl(t, n, i);
  }
}
const Yh = /* @__PURE__ */ new Set([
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
]), Xh = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Fx(e, t, n, i) {
  qh(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Yh.has(r) ? r : tr(r), t.attrs[r]);
}
function Qh(e, t, n) {
  const i = xl(e, t, n);
  for (const r in e)
    if (Ne(e[r]) || Ne(t[r])) {
      const s = nn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Ix extends Gh {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Te;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Wt.has(n)) {
      const i = fh(n);
      return i && i.default || 0;
    }
    if (fl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Yh.has(n) ? n : tr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Qh(t, n, i);
  }
  build(t, n, i) {
    Rh(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Fx(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Xh(t.tagName), super.mount(t);
  }
}
const Ox = io.length;
function Zh(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Zh(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Ox; n++) {
    const i = io[n], r = e.props[i];
    (ji(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Jh(e, t) {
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
const zx = [...gl].reverse(), Bx = gl.length;
function $x(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Cy(e, n, i)));
}
function jx(e) {
  let t = $x(e), n = Yc(), i = !0, r = !1;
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
    const { props: u } = e, d = Zh(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let b = 0; b < Bx; b++) {
      const w = zx[b], v = n[w], k = u[w] !== void 0 ? u[w] : d[w], T = ji(k), E = w === c ? v.isActive : null;
      E === !1 && (g = b);
      let C = k === d[w] && k !== u[w] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      wo(k) || typeof k == "boolean")
        continue;
      if (w === "exit" && v.isActive && E !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = Wx(v.prevProp, k);
      let S = N || // If we're making this variant active, we want to always make it active
      w === c && v.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      b > g && T, A = !1;
      const V = Array.isArray(k) ? k : [k];
      let z = V.reduce(s(w), {});
      E === !1 && (z = {});
      const { prevResolvedValues: W = {} } = v, he = {
        ...W,
        ...z
      }, se = (_) => {
        S = !0, p.has(_) && (A = !0, p.delete(_)), v.needsAnimating[_] = !0;
        const Z = e.getValue(_);
        Z && (Z.liveStyle = !1);
      };
      for (const _ in he) {
        const Z = z[_], ie = W[_];
        if (m.hasOwnProperty(_))
          continue;
        let ze = !1;
        Ks(Z) && Ks(ie) ? ze = !Jh(Z, ie) || N : ze = Z !== ie, ze ? Z != null ? se(_) : p.add(_) : Z !== void 0 && p.has(_) ? se(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = z, v.isActive && (m = { ...m, ...z }), (i || r) && e.blockInitialAnimation && (S = !1);
      const B = C && N;
      S && (!B || A) && f.push(...V.map((_) => {
        const Z = { type: w };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ie } = e, ze = Tn(ie, _);
          if (ie.enteringChildren && ze) {
            const { delayChildren: Re } = ze.transition || {};
            Z.delay = kh(ie.enteringChildren, e, Re);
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
      n = Yc(), r = !0;
    }
  };
}
function Wx(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Jh(t, e) : !1;
}
function fn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Yc() {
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
function ea(e, t) {
  e.min = t.min, e.max = t.max;
}
function mt(e, t) {
  ea(e.x, t.x), ea(e.y, t.y);
}
function Xc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const ep = 1e-4, _x = 1 - ep, Ux = 1 + ep, tp = 0.01, Hx = 0 - tp, Gx = 0 + tp;
function Ke(e) {
  return e.max - e.min;
}
function qx(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Qc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = oe(t.min, t.max, e.origin), e.scale = Ke(n) / Ke(t), e.translate = oe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= _x && e.scale <= Ux || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Hx && e.translate <= Gx || isNaN(e.translate)) && (e.translate = 0);
}
function Li(e, t, n, i) {
  Qc(e.x, t.x, n.x, i ? i.originX : void 0), Qc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Zc(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ke(t);
}
function Kx(e, t, n, i) {
  Zc(e.x, t.x, n.x, i?.x), Zc(e.y, t.y, n.y, i?.y);
}
function Jc(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ke(t);
}
function so(e, t, n, i) {
  Jc(e.x, t.x, n.x, i?.x), Jc(e.y, t.y, n.y, i?.y);
}
function eu(e, t, n, i, r) {
  return e -= t, e = no(e, 1 / n, i), r !== void 0 && (e = no(e, 1 / r, i)), e;
}
function Yx(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (At.test(t) && (t = parseFloat(t), t = oe(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = oe(s.min, s.max, i);
  e === s && (a -= t), e.min = eu(e.min, t, n, a, r), e.max = eu(e.max, t, n, a, r);
}
function tu(e, t, [n, i, r], s, o) {
  Yx(e, t[n], t[i], t[r], t.scale, s, o);
}
const Xx = ["x", "scaleX", "originX"], Qx = ["y", "scaleY", "originY"];
function nu(e, t, n, i) {
  tu(e.x, t, Xx, n ? n.x : void 0, i ? i.x : void 0), tu(e.y, t, Qx, n ? n.y : void 0, i ? i.y : void 0);
}
function iu(e) {
  return e.translate === 0 && e.scale === 1;
}
function np(e) {
  return iu(e.x) && iu(e.y);
}
function ru(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Zx(e, t) {
  return ru(e.x, t.x) && ru(e.y, t.y);
}
function ou(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function ip(e, t) {
  return ou(e.x, t.x) && ou(e.y, t.y);
}
function su(e) {
  return Ke(e.x) / Ke(e.y);
}
function au(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Mt(e) {
  return [e("x"), e("y")];
}
function Jx(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const eb = sl.length, lu = (e) => typeof e == "string" ? parseFloat(e) : e, cu = (e) => typeof e == "number" || j.test(e);
function tb(e, t, n, i, r, s) {
  r ? (e.opacity = oe(0, n.opacity ?? 1, nb(i)), e.opacityExit = oe(t.opacity ?? 1, 0, ib(i))) : s && (e.opacity = oe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < eb; o++) {
    const a = sl[o];
    let l = uu(t, a), c = uu(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || cu(l) === cu(c) ? (e[a] = Math.max(oe(lu(l), lu(c), i), 0), (At.test(c) || At.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = oe(t.rotate || 0, n.rotate || 0, i));
}
function uu(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const nb = /* @__PURE__ */ rp(0, 0.5, $f), ib = /* @__PURE__ */ rp(0.5, 0.95, bt);
function rp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ oi(e, t, i));
}
function op(e, t, n) {
  const i = Ne(e) ? e : Bt(e);
  return i.start(bo("", i, t, n)), i.animation;
}
function Wi(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const rb = (e, t) => e.depth - t.depth;
class ob {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    za(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Nn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(rb), this.isDirty = !1, this.children.forEach(t);
  }
}
function sb(e, t) {
  const n = He.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (zt(i), e(s - t));
  };
  return ne.setup(i, !0), () => zt(i);
}
function jr(e) {
  return Ne(e) ? e.get() : e;
}
class ab {
  constructor() {
    this.members = [];
  }
  add(t) {
    za(this.members, t);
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
const Wr = {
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
}, qo = ["", "X", "Y", "Z"], lb = 1e3;
let cb = 0;
function Ko(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function sp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Th(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ne, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && sp(i);
}
function ap({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = cb++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(fb), this.nodes.forEach(xb), this.nodes.forEach(bb), this.nodes.forEach(hb);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new ob());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Zr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = di(o) && !Tx(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ne.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = sb(f, 250), Wr.hasAnimatedSinceResize && (Wr.hasAnimatedSinceResize = !1, this.nodes.forEach(hu)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Sb, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !ip(this.targetLayout, p), w = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || w || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...il(m, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, w, v.path);
        } else
          d || hu(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(wb), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && sp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(mb), this.nodes.forEach(du);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(fu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(gb), this.nodes.forEach(yb), this.nodes.forEach(ub), this.nodes.forEach(db)) : this.nodes.forEach(fu), this.clearAllSnapshots();
      const a = He.now();
      Ce.delta = vt(0, 1e3 / 60, a - Ce.timestamp), Ce.timestamp = a, Ce.isProcessing = !0, zo.update.process(Ce), zo.preRender.process(Ce), zo.render.process(Ce), Ce.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, pl.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(pb), this.sharedNodes.forEach(vb);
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
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Te()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !np(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || gn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Ab(l), {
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
        return Te();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Tb))) {
        const { scroll: c } = this.root;
        c && (St(a.x, c.offset.x), St(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Te();
      if (mt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && mt(a, o), St(a.x, u.offset.x), St(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Te();
      mt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (St(c.x, -d.scroll.offset.x), St(c.y, -d.scroll.offset.y)), gn(d.latestValues) && Ir(c, d.latestValues, d.layout?.layoutBox);
      }
      return gn(this.latestValues) && Ir(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Te();
      mt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!gn(c.latestValues))
          continue;
        let u;
        c.instance && (Qs(c.latestValues) && c.updateSnapshot(), u = Te(), mt(u, c.measurePageBox())), nu(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return gn(this.latestValues) && nu(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Ce.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Ce.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Te(), this.targetWithTransforms = Te()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Kx(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : mt(this.target, this.layout.layoutBox), Oh(this.target, this.targetDelta)) : mt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Qs(this.parent.latestValues) || Ih(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Te(), this.relativeTargetOrigin = Te(), so(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), mt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Ce.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      mt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      nx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Te());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Xc(this.prevProjectionDelta.x, this.projectionDelta.x), Xc(this.prevProjectionDelta.y, this.projectionDelta.y)), Li(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !au(this.projectionDelta.x, this.prevProjectionDelta.x) || !au(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Qn(), this.projectionDelta = Qn(), this.projectionDeltaWithTransform = Qn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = Qn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Te(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = m !== g, b = this.getStack(), w = !b || b.members.length <= 1, v = !!(x && !w && this.options.crossfade === !0 && !this.path.some(Mb));
      this.animationProgress = 0;
      let k;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, N = T?.(C);
        N ? (f.x.translate = N.x, f.x.scale = oe(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = N.y, f.y.scale = oe(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (pu(f.x, o.x, C), pu(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (so(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), kb(this.relativeTarget, this.relativeTargetOrigin, p, C), k && Zx(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Te()), mt(k, this.relativeTarget)), x && (this.animationValues = d, tb(d, u, this.latestValues, C, v, w)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (zt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ne.update(() => {
        Wr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Bt(0)), this.motionValue.jump(0, !1), this.currentAnimation = op(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), P1(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(lb), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && lp(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Te();
          const d = Ke(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = Ke(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        mt(a, u), Ir(a, c), Li(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new ab()), this.sharedNodes.get(o).add(a);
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
      l.z && Ko("z", o, c, this.animationValues);
      for (let u = 0; u < qo.length; u++)
        Ko(`rotate${qo[u]}`, o, c, this.animationValues), Ko(`skew${qo[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = jr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = jr(a?.pointerEvents) || ""), this.hasProjected && !gn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Jx(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in Js) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: b } = Js[m], w = d === "none" ? u[m] : g(u[m], c);
        if (x) {
          const v = x.length;
          for (let k = 0; k < v; k++)
            o[x[k]] = w;
        } else
          b ? this.options.visualElement.renderState.vars[m] = w : o[m] = w;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? jr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(du), this.root.sharedNodes.clear();
    }
  };
}
function ub(e) {
  e.updateLayout();
}
function db(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Mt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = Ke(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      ea(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else lp(r, t.layoutBox, n) && Mt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = Ke(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = Qn();
    Li(o, n, t.layoutBox);
    const a = Qn();
    s ? Li(a, e.applyTransform(i, !0), t.measuredBox) : Li(a, n, t.layoutBox);
    const l = !np(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = Te();
          so(m, t.layoutBox, d.layoutBox, p);
          const g = Te();
          so(g, n, f.layoutBox, p), ip(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function fb(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function hb(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function pb(e) {
  e.clearSnapshot();
}
function du(e) {
  e.clearMeasurements();
}
function mb(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function fu(e) {
  e.isLayoutDirty = !1;
}
function gb(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function yb(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function hu(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function xb(e) {
  e.resolveTargetDelta();
}
function bb(e) {
  e.calcProjection();
}
function wb(e) {
  e.resetSkewAndRotation();
}
function vb(e) {
  e.removeLeadSnapshot();
}
function pu(e, t, n) {
  e.translate = oe(t.translate, 0, n), e.scale = oe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function mu(e, t, n, i) {
  e.min = oe(t.min, n.min, i), e.max = oe(t.max, n.max, i);
}
function kb(e, t, n, i) {
  mu(e.x, t.x, n.x, i), mu(e.y, t.y, n.y, i);
}
function Mb(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Sb = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, gu = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), yu = gu("applewebkit/") && !gu("chrome/") ? Math.round : bt;
function xu(e) {
  e.min = yu(e.min), e.max = yu(e.max);
}
function Ab(e) {
  xu(e.x), xu(e.y);
}
function lp(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !qx(su(t), su(n), 0.2);
}
function Tb(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Cb = ap({
  attachResizeListener: (e, t) => Wi(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Yo = {
  current: void 0
}, cp = ap({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Yo.current) {
      const e = new Cb({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Yo.current = e;
    }
    return Yo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), ko = jt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function bu(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Pb(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = bu(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : bu(e[r], null);
        }
      };
  };
}
function Nb(...e) {
  return go.useCallback(Pb(...e), e);
}
class Eb extends go.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (ti(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = ti(i) && i.offsetWidth || 0, s = ti(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Db({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = ht(), a = F(null), l = F({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ke(ko), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Nb(a, u);
  return Sa(() => {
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
  }, [t]), h(Eb, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : go.cloneElement(e, { ref: d }) });
}
const Lb = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Xi(Rb), d = ht(), f = F(n), p = F(i);
  Oi(() => {
    f.current = n, p.current = i;
  });
  let m = !0, g = wt(() => (m = !1, {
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
  return s && m && (g = { ...g }), wt(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), go.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Db, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(Qi.Provider, { value: g, children: e });
};
function Rb() {
  return /* @__PURE__ */ new Map();
}
function bl(e = !0) {
  const t = ke(Qi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = ht();
  O(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = ve(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function Vb() {
  return Fb(ke(Qi));
}
function Fb(e) {
  return e === null ? !0 : e.isPresent;
}
const br = (e) => e.key || "";
function wu(e) {
  const t = [];
  return Cg.forEach(e, (n) => {
    Pg(n) && t.push(n);
  }), t;
}
const Ye = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = bl(o), f = wt(() => wu(e), [e]), p = o && !u ? [] : f.map(br), m = F(!0), g = F(f), x = Xi(() => /* @__PURE__ */ new Map()), b = F(/* @__PURE__ */ new Set()), [w, v] = I(f), [k, T] = I(f);
  Oi(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), Oi(() => {
    m.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const S = br(k[N]);
      p.includes(S) ? (x.delete(S), b.current.delete(S)) : x.get(S) !== !0 && x.set(S, !1);
    }
  }, [k, p.length, p.join("-")]);
  const E = [];
  if (f !== w) {
    let N = [...f], S = 0;
    for (const A of k) {
      const V = p.indexOf(br(A));
      V === -1 ? (N.splice(S++, 0, A), E.push(A)) : S = V + E.length + 1;
    }
    return s === "wait" && E.length && (N = E), T(wu(N)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = ke(Oa);
  return h(q, { children: k.map((N) => {
    const S = br(N), A = o && !u ? !1 : f === k || p.includes(S), V = () => {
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
    return h(Lb, { isPresent: A, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: A ? void 0 : V, anchorX: a, anchorY: l, children: N }, S);
  }) });
}, up = jt({ strict: !1 }), vu = {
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
let ku = !1;
function Ib() {
  if (ku)
    return;
  const e = {};
  for (const t in vu)
    e[t] = {
      isEnabled: (n) => vu[t].some((i) => !!n[i])
    };
  Hh(e), ku = !0;
}
function dp() {
  return Ib(), Ex();
}
function Ob(e) {
  const t = dp();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Hh(t);
}
const Mo = /* @__PURE__ */ jt({});
function zb(e, t) {
  if (vo(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || ji(n) ? n : void 0,
      animate: ji(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Bb(e) {
  const { initial: t, animate: n } = zb(e, ke(Mo));
  return wt(() => ({ initial: t, animate: n }), [Mu(t), Mu(n)]);
}
function Mu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const wl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function fp(e, t, n) {
  for (const i in t)
    !Ne(t[i]) && !Kh(i, n) && (e[i] = t[i]);
}
function $b({ transformTemplate: e }, t) {
  return wt(() => {
    const n = wl();
    return dl(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function jb(e, t) {
  const n = e.style || {}, i = {};
  return fp(i, n, e), Object.assign(i, $b(e, t)), i;
}
function Wb(e, t) {
  const n = {}, i = jb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const hp = () => ({
  ...wl(),
  attrs: {}
});
function _b(e, t, n, i) {
  const r = wt(() => {
    const s = hp();
    return Rh(s, t, Xh(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    fp(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const Ub = /* @__PURE__ */ new Set([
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
function ao(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Ub.has(e);
}
function Hb(e, t) {
  return e.startsWith("on") ? !ao(e) : t?.(e) ?? !ao(e);
}
function Gb(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ne(e[s]) || (Hb(s, i) || n === !0 && ao(s) || !t && !ao(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const qb = [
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
function vl(e) {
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
      !!(qb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Kb(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? vl(e) ? _b : Wb)(t, i, r, e), u = Gb(t, typeof e == "string", s, a), d = e !== Aa ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = wt(() => Ne(f) ? f.get() : f, [f]);
  return Ng(e, {
    ...d,
    children: p
  });
}
function Yb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Xb(n, i, r, e),
    renderState: t()
  };
}
function Xb(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = jr(s[f]);
  let { initial: o, animate: a } = e;
  const l = vo(e), c = _h(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !wo(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = rl(e, f[p]);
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
const pp = (e) => (t, n) => {
  const i = ke(Mo), r = ke(Qi), s = () => Yb(e, t, i, r);
  return n ? s() : Xi(s);
}, Qb = /* @__PURE__ */ pp({
  scrapeMotionValuesFromProps: xl,
  createRenderState: wl
}), Zb = /* @__PURE__ */ pp({
  scrapeMotionValuesFromProps: Qh,
  createRenderState: hp
}), Jb = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function ew(e, t, n) {
  const i = F(n);
  Sa(() => {
    i.current = n;
  });
  const r = F(null);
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
const mp = jt({});
function Wn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function tw(e, t, n, i, r, s) {
  const { visualElement: o } = ke(Mo), a = ke(up), l = ke(Qi), c = ke(ko), u = c.reducedMotion, d = c.skipAnimations, f = F(null), p = F(!1);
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
  const m = f.current, g = ke(mp);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && nw(f.current, n, r, g);
  const x = F(!1);
  Sa(() => {
    m && x.current && m.update(n, l);
  });
  const b = n[Ah], w = F(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return Oi(() => {
    p.current = !0, m && (x.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), w.current && m.animationState && m.animationState.animateChanges());
  }), O(() => {
    m && (!w.current && m.animationState && m.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), w.current = !1), m.enteringChildren = void 0);
  }), m;
}
function nw(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : gp(e.parent)), e.projection.setOptions({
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
function gp(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : gp(e.parent);
}
function Xo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Ob(i);
  const s = n ? n === "svg" : vl(e), o = s ? Zb : Qb;
  function a(c, u) {
    let d;
    const f = {
      ...ke(ko),
      ...c,
      layoutId: iw(c)
    }, { isStatic: p, isValidProp: m } = f, g = Bb(c), x = o(c, p);
    if (!p && typeof window < "u") {
      rw(f, i);
      const b = ow(f);
      d = b.MeasureLayout, g.visualElement = tw(e, x, f, r, b.ProjectionNode, s);
    }
    return M(Mo.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, Kb(e, c, ew(x, g.visualElement, u), x, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ta(a);
  return l[Jb] = e, l;
}
function iw({ layoutId: e }) {
  const t = ke(Oa).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function rw(e, t) {
  const n = ke(up).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Ln(!1, i, "lazy-strict-mode") : at(!1, i, "lazy-strict-mode");
  }
}
function ow(e) {
  const t = dp(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function sw(e, t) {
  if (typeof Proxy > "u")
    return Xo;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Xo(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && yo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Xo(o, void 0, e, t)), n.get(o))
  });
}
const aw = (e, t) => t.isSVG ?? vl(e) ? new Ix(t) : new Vx(t, {
  allowProjection: e !== Aa
});
class lw extends rn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = jx(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    wo(t) && (this.unmountControls = t.subscribe(this.node));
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
let cw = 0;
class uw extends rn {
  constructor() {
    super(...arguments), this.id = cw++, this.isExitComplete = !1;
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
const dw = {
  animation: {
    Feature: lw
  },
  exit: {
    Feature: uw
  }
};
function nr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const fw = (e) => (t) => ml(t) && e(t, nr(t));
function Ri(e, t, n, i) {
  return Wi(e, t, fw(n), i);
}
const yp = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Su = (e, t) => Math.abs(e - t);
function hw(e, t) {
  const n = Su(e.x, t.x), i = Su(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Au = /* @__PURE__ */ new Set(["auto", "scroll"]);
class xp {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = wr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Qo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = hw(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = m, { timestamp: w } = Ce;
      this.history.push({ ...b, timestamp: w });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = wr(g, this.transformPagePoint), ne.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = Qo(m.type === "pointercancel" ? this.lastMoveEventInfo : wr(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(m, v), b && b(m, v);
    }, !ml(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = nr(t), c = wr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = Ce;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, Qo(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Zi(Ri(this.contextWindow, "pointermove", this.handlePointerMove, p), Ri(this.contextWindow, "pointerup", this.handlePointerUp, p), Ri(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Au.has(i.overflowX) || Au.has(i.overflowY)) && this.scrollPositions.set(n, {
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
function wr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Tu(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Qo({ point: e }, t) {
  return {
    point: e,
    delta: Tu(e, bp(t)),
    offset: Tu(e, pw(t)),
    velocity: mw(t, 0.1)
  };
}
function pw(e) {
  return e[0];
}
function bp(e) {
  return e[e.length - 1];
}
function mw(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = bp(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ tt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ tt(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ ot(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function gw(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? oe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? oe(n, e, i.max) : Math.min(e, n)), e;
}
function Cu(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function yw(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Cu(e.x, n, r),
    y: Cu(e.y, t, i)
  };
}
function Pu(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function xw(e, t) {
  return {
    x: Pu(e.x, t.x),
    y: Pu(e.y, t.y)
  };
}
function bw(e, t) {
  let n = 0.5;
  const i = Ke(e), r = Ke(t);
  return r > i ? n = /* @__PURE__ */ oi(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ oi(e.min, e.max - r, t.min)), vt(0, 1, n);
}
function ww(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const ta = 0.35;
function vw(e = ta) {
  return e === !1 ? e = 0 : e === !0 && (e = ta), {
    x: Nu(e, "left", "right"),
    y: Nu(e, "top", "bottom")
  };
}
function Nu(e, t, n) {
  return {
    min: Eu(e, t),
    max: Eu(e, n)
  };
}
function Eu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const kw = /* @__PURE__ */ new WeakMap();
class Mw {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Te(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(nr(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = cx(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Mt((b) => {
        let w = this.getAxisMotionValue(b).get() || 0;
        if (At.test(w)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[b];
            k && (w = Ke(k) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[b] = w;
      }), g && ne.update(() => g(d, f), !1, !0), Ys(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = Aw(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, b), this.updateAxis("y", f.point, b), this.visualElement.render(), x && ne.update(() => x(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new xp(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: yp(this.visualElement),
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
    if (!i || !vr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = gw(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Wn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = yw(i.layoutBox, t) : this.constraints = !1, this.elastic = vw(n), r !== this.constraints && !Wn(t) && i && this.constraints && !this.hasMutatedConstraints && Mt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = ww(i.layoutBox[s], this.constraints[s]));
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
    const s = ix(i, r.root, this.visualElement.getTransformPagePoint());
    let o = xw(r.layout.layoutBox, s);
    if (n) {
      const a = n(ex(o));
      this.hasMutatedConstraints = !!a, a && (o = Fh(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Mt((u) => {
      if (!vr(u, n, this.currentDirection))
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
    return Ys(this.visualElement, t), i.start(bo(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Mt((t) => this.getAxisMotionValue(t).stop());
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
    Mt((n) => {
      const { drag: i } = this.getProps();
      if (!vr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - oe(o, a, 0.5) + l);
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
    Mt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = bw({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Mt((o) => {
      if (!vr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(oe(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    kw.set(this.visualElement, this);
    const t = this.visualElement.current, n = Ri(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && mx(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Wn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Sw(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ne.read(r);
    const a = Wi(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (Mt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = ta, dragMomentum: a = !0 } = t;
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
function Du(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Sw(e, t, n) {
  const i = Uc(e, Du(n)), r = Uc(t, Du(n));
  return () => {
    i(), r();
  };
}
function vr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Aw(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Tw extends rn {
  constructor(t) {
    super(t), this.removeGroupControls = bt, this.removeListeners = bt, this.controls = new Mw(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || bt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Zo = (e) => (t, n) => {
  e && ne.update(() => e(t, n), !1, !0);
};
class Cw extends rn {
  constructor() {
    super(...arguments), this.removePointerDownListener = bt;
  }
  onPointerDown(t) {
    this.session = new xp(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: yp(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Zo(t),
      onStart: Zo(n),
      onMove: Zo(i),
      onEnd: (s, o) => {
        delete this.session, r && ne.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Ri(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Jo = !1;
class Pw extends Eg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Jo && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Wr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Jo = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ne.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), pl.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Jo = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function wp(e) {
  const [t, n] = bl(), i = ke(Oa);
  return h(Pw, { ...e, layoutGroup: i, switchLayoutGroup: ke(mp), isPresent: t, safeToRemove: n });
}
const Nw = {
  pan: {
    Feature: Cw
  },
  drag: {
    Feature: Tw,
    ProjectionNode: cp,
    MeasureLayout: wp
  }
};
function Lu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ne.postRender(() => s(t, nr(t)));
}
class Ew extends rn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = dx(t, (n, i) => (Lu(this.node, i, "Start"), (r) => Lu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Dw extends rn {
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
    this.unmount = Zi(Wi(this.node.current, "focus", () => this.onFocus()), Wi(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ru(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ne.postRender(() => s(t, nr(t)));
}
class Lw extends rn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = yx(t, (r, s) => (Ru(this.node, s, "Start"), (o, { success: a }) => Ru(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const na = /* @__PURE__ */ new WeakMap(), es = /* @__PURE__ */ new WeakMap(), Rw = (e) => {
  const t = na.get(e.target);
  t && t(e);
}, Vw = (e) => {
  e.forEach(Rw);
};
function Fw({ root: e, ...t }) {
  const n = e || document;
  es.has(n) || es.set(n, {});
  const i = es.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Vw, { root: e, ...t })), i[r];
}
function Iw(e, t, n) {
  const i = Fw(t);
  return na.set(e, n), i.observe(e), () => {
    na.delete(e), i.unobserve(e);
  };
}
const Ow = {
  some: 0,
  all: 1
};
class zw extends rn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Ow[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = Iw(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Bw(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Bw({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const $w = {
  inView: {
    Feature: zw
  },
  tap: {
    Feature: Lw
  },
  focus: {
    Feature: Dw
  },
  hover: {
    Feature: Ew
  }
}, jw = {
  layout: {
    ProjectionNode: cp,
    MeasureLayout: wp
  }
}, Ww = {
  ...dw,
  ...$w,
  ...Nw,
  ...jw
}, _w = /* @__PURE__ */ sw(Ww, aw);
function lo(e) {
  const t = Xi(() => Bt(e)), { isStatic: n } = ke(ko);
  if (n) {
    const [, i] = I(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function vp(e, t) {
  const n = lo(t()), i = () => n.set(t());
  return i(), Oi(() => {
    const r = () => ne.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), zt(i);
    };
  }), n;
}
function Uw(e) {
  Ei.current = [], e();
  const t = vp(Ei.current, e);
  return Ei.current = void 0, t;
}
function _r(e, t, n, i) {
  if (typeof e == "function")
    return Uw(e);
  const s = typeof t == "function" ? t : Cx(t, n, i), o = Array.isArray(e) ? Vu(e, s) : Vu([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Vu(e, t) {
  const n = Xi(() => []);
  return vp(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function be() {
  !yl.current && Uh();
  const [e] = I(ro.current);
  return process.env.NODE_ENV !== "production" && yo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function kl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function kp(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && kl(t) ? ll(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Hw(e, t, n) {
  return e * (t + 1) + n * t;
}
function Fu(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Gw(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Nn(e, r), i--);
  }
}
function qw(e, t, n, i, r, s) {
  Gw(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: oe(r, s, i[o]),
      easing: /* @__PURE__ */ Uf(n, o)
    });
}
function Kw(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Yw(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Xw = "easeInOut", ts = 20;
function Qw(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Fu(d, m.at, u, c));
      continue;
    }
    let [g, x, b = {}] = m;
    b.at !== void 0 && (d = Fu(d, b.at, u, c));
    let w = 0;
    const v = (k, T, E, C = 0, N = 0) => {
      const S = Zw(k), { delay: A = 0, times: V = lh(S), type: z = t.type || "keyframes", repeat: W, repeatType: he, repeatDelay: se = 0, ...B } = T;
      let { ease: H = t.ease || "easeOut", duration: _ } = T;
      const Z = typeof A == "function" ? A(C, N) : A, ie = S.length, ze = nl(z) ? z : r?.[z || "keyframes"];
      if (ie <= 2 && ze) {
        let Et = 100;
        if (ie === 2 && t2(S)) {
          const Ht = S[1] - S[0];
          Et = Math.abs(Ht);
        }
        const kt = {
          ...t,
          ...B
        };
        _ !== void 0 && (kt.duration = /* @__PURE__ */ tt(_));
        const on = ih(kt, Et, ze);
        H = on.ease, _ = on.duration;
      }
      _ ?? (_ = s);
      const Re = d + Z;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const Ut = V.length - S.length;
      if (Ut > 0 && ah(V, Ut), S.length === 1 && S.unshift(null), W && Ln(W < ts, `Sequence segments can't repeat ${W} times — ignoring repeat option. Use a value below ${ts} or apply repeat at the sequence level instead.`), W && W < ts) {
        const Et = _ > 0 ? se / _ : 0;
        _ = Hw(_, W, se);
        const kt = [...S], on = [...V];
        H = Array.isArray(H) ? [...H] : [H];
        const Ht = [...H], sn = he === "reverse" || he === "mirror";
        let cr = kt, ur = Ht;
        sn && (cr = [...kt].reverse(), he === "reverse" && (ur = [...Ht].reverse().map((pt) => typeof pt == "function" ? /* @__PURE__ */ Wa(pt) : pt)));
        for (let pt = 0; pt < W; pt++) {
          const Vn = sn && pt % 2 === 0, Fn = Vn ? cr : kt, dr = Vn ? ur : Ht, fr = (pt + 1) * (1 + Et);
          Et > 0 && (S.push(S[S.length - 1]), V.push(fr), H.push("linear")), S.push(...Fn);
          for (let Gt = 0; Gt < Fn.length; Gt++)
            V.push(on[Gt] + fr), H.push(Gt === 0 ? "linear" : /* @__PURE__ */ Uf(dr, Gt - 1));
        }
        Kw(V, W, Et);
      }
      const mi = Re + _;
      qw(E, S, H, V, Re, mi), w = Math.max(Z + _, w), f = Math.max(mi, f);
    };
    if (Ne(g)) {
      const k = Iu(g, a);
      v(x, b, Ou("default", k));
    } else {
      const k = kp(g, x, i, l), T = k.length;
      for (let E = 0; E < T; E++) {
        x = x, b = b;
        const C = k[E], N = Iu(C, a);
        for (const S in x)
          v(x[S], Jw(b, S), Ou(S, N), E, T);
      }
    }
    u = d, d += w;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const x = p[g];
      x.sort(Yw);
      const b = [], w = [], v = [];
      for (let C = 0; C < x.length; C++) {
        const { at: N, value: S, easing: A } = x[C];
        b.push(S), w.push(/* @__PURE__ */ oi(0, f, N)), v.push(A || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), b.unshift(b[0]), v.unshift(Xw)), w[w.length - 1] !== 1 && (w.push(1), b.push(null)), o.has(m) || o.set(m, {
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
function Iu(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Ou(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Zw(e) {
  return Array.isArray(e) ? e : [e];
}
function Jw(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const e2 = (e) => typeof e == "number", t2 = (e) => e.every(e2);
function n2(e, t) {
  return Ne(e) || typeof e == "number" || typeof e == "string" && !kl(t);
}
function Mp(e, t, n, i) {
  const r = [];
  if (n2(e, t))
    r.push(op(e, kl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = kp(e, t, i), o = s.length;
    at(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...ax(l, t, c, Wh.get(l))) : r.push(...Dh(Fy(l) ?? lx, l, t, c));
    }
  }
  return r;
}
function i2(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Bt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Qw(r, t, n, { spring: $i }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Mp(l, o, a));
  }), i;
}
function r2(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function o2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), r2(s)) {
      const { onComplete: f, ...p } = o || {};
      typeof f == "function" && (c = f), l = i2(s, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = Mp(s, o, { ...u, ...p }, t);
    }
    const d = new ay(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      Nn(t.animations, d);
    })), d;
  }
  return r;
}
const ni = Object.assign(o2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Vy,
  removeEffect: Nh
}), K = _w;
function Ml(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
<<<<<<< HEAD
function kS(e, t) {
=======
function vS(e, t) {
>>>>>>> origin/main
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Sp(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function fi(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Sp(t);
}
function Ap(e, t = Date.now()) {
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
function So(e, t = !1) {
  if (e < 0) return `-${So(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function s2(e, t, n = 1) {
  return t === "in" ? `${So(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function Tp(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => So(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
<<<<<<< HEAD
function MS(e) {
=======
function kS(e) {
>>>>>>> origin/main
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function it(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const a2 = typeof window > "u" ? O : Ge, l2 = le.out;
function Sl(e) {
  const t = F(null), [n, i] = I(0), [r, s] = I(!1), [o, a] = I(e), l = F(e);
  l.current !== e && (l.current = e, o && a(!1)), a2(() => {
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
    transition: { duration: c ? 0 : Q.settle, ease: l2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const c2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function co(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function u2({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  O(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: fi(r) });
}
function Cp({ open: e }) {
  const t = be() === !0;
  return /* @__PURE__ */ h(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: le.out },
      children: /* @__PURE__ */ h(J, { name: "chevron-down" })
    }
  );
}
function Pp({ open: e, id: t, className: n, children: i }) {
  const r = Sl(e);
  return /* @__PURE__ */ h(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function d2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(co(e, Date.now()))} seconds`;
  const n = co(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Np({ step: e, defaultOpen: t }) {
  const [n, i] = I(t ?? e.status === "failed");
  O(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = ht(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(J, { name: c2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(u2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: fi(co(e, Date.now())) }),
          c ? /* @__PURE__ */ h(Cp, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: d2(e) })
        ]
      }
    ),
    /* @__PURE__ */ M(Pp, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function f2(e) {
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
function h2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = I(!t), r = ht();
  O(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + co(a, Date.now()), 0);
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
            fi(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(Cp, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(Pp, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(Np, { step: o }, o.id)) })
  ] });
}
function p2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: f2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(h2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(Np, { step: n.step }, n.step.id)
  ) });
}
function m2({ findings: e, passed: t }) {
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
function g2({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: fi(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
<<<<<<< HEAD
function SS({ build: e, collapsed: t }) {
=======
function MS({ build: e, collapsed: t }) {
>>>>>>> origin/main
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Ml(e.revision) : null,
    n ? /* @__PURE__ */ h(g2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Sp(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ h(p2, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(m2, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function zu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const _i = To(/[A-Za-z]/), Al = To(/[\dA-Za-z]/);
function y2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Zn(e) {
  return e !== null && e < -2;
}
function nt(e) {
  return e !== null && (e < 0 || e === 32);
}
function Lt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Ao = To(new RegExp("\\p{P}|\\p{S}", "u")), En = To(/\s/);
function To(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function x2(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Co = (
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
      return k2;
    if (typeof e == "function")
      return Po(e);
    if (typeof e == "object")
      return Array.isArray(e) ? b2(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        w2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return v2(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function b2(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Co(e[n]);
  return Po(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function w2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Po(n);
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
function v2(e) {
  return Po(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Po(e) {
  return t;
  function t(n, i, r) {
    return !!(M2(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function k2() {
  return !0;
}
function M2(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Ep = [], S2 = !0, Vi = !1, ia = "skip";
function Dp(e, t, n, i) {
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
  const c = Co(s), u = r ? 1 : -1;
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
      let w = Ep;
      if (a && b && (w = Bu(a(f, m, p)), w[0] === Vi))
        return w;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && w[0] !== ia) {
          let k = (r ? -1 : v.children.length) + u;
          const T = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const E = v.children[k], C = d(E, k, T)();
            if (C[0] === Vi)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && b) {
        const v = Bu(l(f, m, p));
        if (v[0] === ia)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Vi || typeof v[1] == "number")
          return v;
      }
      return w;
    }
  }
}
function Bu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [S2, e] : e == null ? Ep : [e];
}
function A2(e, t, n) {
  const r = Co((n || {}).ignore || []), s = T2(t);
  let o = -1;
  for (; ++o < s.length; )
    Dp(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return ia;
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
function T2(e) {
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
    t.push([C2(r[0]), P2(r[1])]);
  }
  return t;
}
function C2(e) {
  return typeof e == "string" ? new RegExp(x2(e), "g") : e;
}
function P2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const ns = "phrasing", is = ["autolink", "link", "image", "label"];
function N2() {
  return {
    transforms: [I2],
    enter: {
      literalAutolink: D2,
      literalAutolinkEmail: rs,
      literalAutolinkHttp: rs,
      literalAutolinkWww: rs
    },
    exit: {
      literalAutolink: F2,
      literalAutolinkEmail: V2,
      literalAutolinkHttp: L2,
      literalAutolinkWww: R2
    }
  };
}
function E2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: ns,
        notInConstruct: is
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: ns,
        notInConstruct: is
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: ns,
        notInConstruct: is
      }
    ]
  };
}
function D2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function rs(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function L2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function R2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function V2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function F2(e) {
  this.exit(e);
}
function I2(e) {
  A2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, O2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, z2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function O2(e, t, n, i, r) {
  let s = "";
  if (!Lp(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !B2(n)))
    return !1;
  const o = $2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function z2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Lp(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function B2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function $2(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = zu(e, "(");
  let s = zu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Lp(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || En(n) || Ao(n)) && (!t || n !== 47);
}
function ir(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Rp.peek = Y2;
function j2() {
  this.buffer();
}
function W2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function _2() {
  this.buffer();
}
function U2(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function H2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ir(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function G2(e) {
  this.exit(e);
}
function q2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ir(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function K2(e) {
  this.exit(e);
}
function Y2() {
  return "[";
}
function Rp(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function X2() {
  return {
    enter: {
      gfmFootnoteCallString: j2,
      gfmFootnoteCall: W2,
      gfmFootnoteDefinitionLabelString: _2,
      gfmFootnoteDefinition: U2
    },
    exit: {
      gfmFootnoteCallString: H2,
      gfmFootnoteCall: G2,
      gfmFootnoteDefinitionLabelString: q2,
      gfmFootnoteDefinition: K2
    }
  };
}
function Q2(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Rp },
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
        t ? Vp : Z2
      )
    )), c(), l;
  }
}
function Z2(e, t, n) {
  return t === 0 ? e : Vp(e, t, n);
}
function Vp(e, t, n) {
  return (n ? "" : "    ") + e;
}
const J2 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Tl.attention = rv;
Tl.peek = ov;
function ev() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: nv },
    exit: { strikethrough: iv }
  };
}
function tv() {
  return {
    handlers: { delete: Tl },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: J2
      }
    ]
  };
}
function nv(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function iv(e) {
  this.exit(e);
}
function Tl(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function rv() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function ov() {
  return "~";
}
function sv(e) {
  return e.length;
}
function av(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || sv, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const w = lv(e[u][b]);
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
      s[d] = $u(i[d]);
  else {
    const g = $u(i);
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
function lv(e) {
  return e == null ? "" : String(e);
}
function $u(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function cv(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    uv
  );
  return r(), o;
}
function uv(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function dv(e, t) {
  return ju(e, t.inConstruct, !0) && !ju(e, t.notInConstruct, !1);
}
function ju(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Wu(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && dv(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function fv(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function hv(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function pv(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function mv(e, t, n, i) {
  const r = pv(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (hv(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, gv);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(fv(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function gv(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Cl(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function yv(e, t, n, i) {
  const r = Cl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function xv(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Ui(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function uo(e) {
  if (e === null || nt(e) || En(e))
    return 1;
  if (Ao(e))
    return 2;
}
function fo(e, t, n) {
  const i = uo(e), r = uo(t);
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
Fp.peek = bv;
function Fp(e, t, n, i) {
  const r = xv(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = fo(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Ui(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = fo(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Ui(d));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function bv(e, t, n) {
  return n.options.emphasis || "*";
}
function Ip(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Dp(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const wv = {};
function Pl(e, t) {
  const n = wv, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Op(e, i, r);
}
function Op(e, t, n) {
  if (vv(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return _u(e.children, t, n);
  }
  return Array.isArray(e) ? _u(e, t, n) : "";
}
function _u(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Op(e[r], t, n);
  return i.join("");
}
function vv(e) {
  return !!(e && typeof e == "object");
}
function kv(e, t) {
  let n = !1;
  return Ip(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Vi;
  }), !!((!e.depth || e.depth < 3) && Pl(e) && (t.options.setext || n));
}
function Mv(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (kv(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Ui(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
zp.peek = Sv;
function zp(e) {
  return e.value || "";
}
function Sv() {
  return "<";
}
Bp.peek = Av;
function Bp(e, t, n, i) {
  const r = Cl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function Av() {
  return "!";
}
$p.peek = Tv;
function $p(e, t, n, i) {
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
function Tv() {
  return "!";
}
jp.peek = Cv;
function jp(e, t, n) {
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
function Cv() {
  return "`";
}
function Wp(e, t) {
  const n = Pl(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
_p.peek = Pv;
function _p(e, t, n, i) {
  const r = Cl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Wp(e, n)) {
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
function Pv(e, t, n) {
  return Wp(e, n) ? "<" : "[";
}
Up.peek = Nv;
function Up(e, t, n, i) {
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
function Nv() {
  return "[";
}
function Nl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Ev(e) {
  const t = Nl(e), n = e.options.bulletOther;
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
function Dv(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Hp(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Lv(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? Dv(n) : Nl(n);
  const a = e.ordered ? o === "." ? ")" : "." : Ev(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Hp(n) === o && u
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
function Rv(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Vv(e, t, n, i) {
  const r = Rv(n);
  let s = n.bulletCurrent || Nl(n);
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
function Fv(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const Iv = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Co([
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
function Ov(e, t, n, i) {
  return (e.children.some(function(o) {
    return Iv(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function zv(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Gp.peek = Bv;
function Gp(e, t, n, i) {
  const r = zv(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = fo(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Ui(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = fo(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Ui(d));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function Bv(e, t, n) {
  return n.options.strong || "*";
}
function $v(e, t, n, i) {
  return n.safe(e.value, i);
}
function jv(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Wv(e, t, n) {
  const i = (Hp(n) + (n.options.ruleSpaces ? " " : "")).repeat(jv(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const ra = {
  blockquote: cv,
  break: Wu,
  code: mv,
  definition: yv,
  emphasis: Fp,
  hardBreak: Wu,
  heading: Mv,
  html: zp,
  image: Bp,
  imageReference: $p,
  inlineCode: jp,
  link: _p,
  linkReference: Up,
  list: Lv,
  listItem: Vv,
  paragraph: Fv,
  root: Ov,
  strong: Gp,
  text: $v,
  thematicBreak: Wv
};
function _v() {
  return {
    enter: {
      table: Uv,
      tableData: Uu,
      tableHeader: Uu,
      tableRow: Gv
    },
    exit: {
      codeText: qv,
      table: Hv,
      tableData: os,
      tableHeader: os,
      tableRow: os
    }
  };
}
function Uv(e) {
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
function Hv(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Gv(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function os(e) {
  this.exit(e);
}
function Uu(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function qv(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Kv));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Kv(e, t) {
  return t === "|" ? t : e;
}
function Yv(e) {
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
    join: [Xv],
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
    return av(p, {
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
    const x = ra.inlineCode(p, m, g);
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
function Xv(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Qv(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Qv(e, t) {
  let n = !1;
  return Ip(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Vi;
  }), !!((!e.depth || e.depth < 3) && Pl(e) && (t.options.setext || n));
}
function Zv() {
  return {
    exit: {
      taskListCheckValueChecked: Hu,
      taskListCheckValueUnchecked: Hu,
      paragraph: e5
    }
  };
}
function Jv() {
  return {
    handlers: { paragraph: t5 },
    join: [n5]
  };
}
function Hu(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function e5(e) {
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
function t5(e, t, n, i) {
  if (!t || t.type !== "listItem" || qp(t) !== e)
    return ra.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = ra.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function n5(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = qp(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function qp(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function i5() {
  return [
    N2(),
    X2(),
    ev(),
    _v(),
    Zv()
  ];
}
function r5(e) {
  return {
    extensions: [
      E2(),
      Q2(e),
      tv(),
      Yv(e),
      Jv()
    ]
  };
}
function Ur(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Gu = {}.hasOwnProperty;
function o5(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    s5(t, e[n]);
  return t;
}
function s5(e, t) {
  let n;
  for (n in t) {
    const r = (Gu.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Gu.call(r, o) || (r[o] = []);
        const a = s[o];
        a5(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function a5(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Ur(e, 0, 0, i);
}
const l5 = {
  tokenize: p5,
  partial: !0
}, Kp = {
  tokenize: m5,
  partial: !0
}, Yp = {
  tokenize: g5,
  partial: !0
}, Xp = {
  tokenize: y5,
  partial: !0
}, c5 = {
  tokenize: x5,
  partial: !0
}, Qp = {
  name: "wwwAutolink",
  tokenize: f5,
  previous: Jp
}, Zp = {
  name: "protocolAutolink",
  tokenize: h5,
  previous: em
}, _t = {
  name: "emailAutolink",
  tokenize: d5,
  previous: tm
}, Nt = {};
function u5() {
  return {
    text: Nt
  };
}
let hn = 48;
for (; hn < 123; )
  Nt[hn] = _t, hn++, hn === 58 ? hn = 65 : hn === 91 && (hn = 97);
Nt[43] = _t;
Nt[45] = _t;
Nt[46] = _t;
Nt[95] = _t;
Nt[72] = [_t, Zp];
Nt[104] = [_t, Zp];
Nt[87] = [_t, Qp];
Nt[119] = [_t, Qp];
function d5(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !oa(d) || !tm.call(i, i.previous) || El(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return oa(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(c5, u, c)(d) : d === 45 || d === 95 || Al(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && _i(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function f5(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Jp.call(i, i.previous) || El(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(l5, e.attempt(Kp, e.attempt(Yp, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function h5(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && em.call(i, i.previous) && !El(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (_i(d) && r.length < 5)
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
    return d === null || y2(d) || nt(d) || En(d) || Ao(d) ? n(d) : e.attempt(Kp, e.attempt(Yp, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function p5(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function m5(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(Xp, l, a)(c) : c === null || nt(c) || En(c) || c !== 45 && Ao(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function g5(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Xp, t, s)(o) : o === null || nt(o) || En(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function y5(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || nt(a) || En(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || nt(a) || En(a) ? t(a) : i(a);
  }
  function s(a) {
    return _i(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : _i(a) ? (e.consume(a), o) : n(a);
  }
}
function x5(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Al(s) ? n(s) : t(s);
  }
}
function Jp(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || nt(e);
}
function em(e) {
  return !_i(e);
}
function tm(e) {
  return !(e === 47 || oa(e));
}
function oa(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Al(e);
}
function El(e) {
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
function b5(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Rt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Lt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Lt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const w5 = {
  partial: !0,
  tokenize: v5
};
function v5(e, t, n) {
  return i;
  function i(s) {
    return Lt(s) ? Rt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Zn(s) ? t(s) : n(s);
  }
}
const k5 = {
  tokenize: E5,
  partial: !0
};
function M5() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: C5,
        continuation: {
          tokenize: P5
        },
        exit: N5
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: T5
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: S5,
        resolveTo: A5
      }
    }
  };
}
function S5(e, t, n) {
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
    const c = ir(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function A5(e, t) {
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
function T5(e, t, n) {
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
      d === null || d === 91 || nt(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(ir(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return nt(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function C5(e, t, n) {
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
      m === null || m === 91 || nt(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = ir(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return nt(m) || (a = !0), o++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Rt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function P5(e, t, n) {
  return e.check(w5, t, e.attempt(k5, t, n));
}
function N5(e) {
  e.exit("gfmFootnoteDefinition");
}
function E5(e, t, n) {
  const i = this;
  return Rt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function D5(e) {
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
            p && Ur(f, f.length, 0, b5(p, o.slice(c + 1, l), a)), Ur(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Ur(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
      const g = uo(c);
      if (m === 126)
        return d > 1 ? l(m) : (o.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const x = o.exit("strikethroughSequenceTemporary"), b = uo(m);
      return x._open = !b || b === 2 && !!g, x._close = !g || g === 2 && !!b, a(m);
    }
  }
}
class L5 {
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
    R5(this, t, n, i);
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
function R5(e, t, n, i) {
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
function V5(e, t) {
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
function F5() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: I5,
        resolveAll: O5
      }
    }
  };
}
function I5(e, t, n) {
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
    return A === null ? n(A) : Zn(A) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(A), e.exit("lineEnding"), p) : n(A) : Lt(A) ? Rt(e, u, "whitespace")(A) : (s += 1, o && (o = !1, r += 1), A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(A)));
  }
  function d(A) {
    return A === null || A === 124 || nt(A) ? (e.exit("data"), u(A)) : (e.consume(A), A === 92 ? f : d);
  }
  function f(A) {
    return A === 92 || A === 124 ? (e.consume(A), d) : d(A);
  }
  function p(A) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(A) : (e.enter("tableDelimiterRow"), o = !1, Lt(A) ? Rt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(A) : m(A));
  }
  function m(A) {
    return A === 45 || A === 58 ? x(A) : A === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), g) : T(A);
  }
  function g(A) {
    return Lt(A) ? Rt(e, x, "whitespace")(A) : x(A);
  }
  function x(A) {
    return A === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), b) : A === 45 ? (s += 1, b(A)) : A === null || Zn(A) ? k(A) : T(A);
  }
  function b(A) {
    return A === 45 ? (e.enter("tableDelimiterFiller"), w(A)) : T(A);
  }
  function w(A) {
    return A === 45 ? (e.consume(A), w) : A === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(A));
  }
  function v(A) {
    return Lt(A) ? Rt(e, k, "whitespace")(A) : k(A);
  }
  function k(A) {
    return A === 124 ? m(A) : A === null || Zn(A) ? !o || r !== s ? T(A) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(A)) : T(A);
  }
  function T(A) {
    return n(A);
  }
  function E(A) {
    return e.enter("tableRow"), C(A);
  }
  function C(A) {
    return A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), C) : A === null || Zn(A) ? (e.exit("tableRow"), t(A)) : Lt(A) ? Rt(e, C, "whitespace")(A) : (e.enter("data"), N(A));
  }
  function N(A) {
    return A === null || A === 124 || nt(A) ? (e.exit("data"), C(A)) : (e.consume(A), A === 92 ? S : N);
  }
  function S(A) {
    return A === 92 || A === 124 ? (e.consume(A), N) : N(A);
  }
}
function O5(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new L5();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (qu(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = kr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = kr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = kr(f, t, s, r, n, d)) : o[1] !== 0 && (d = kr(f, t, o, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && qu(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = V5(t.events, n));
  }
  return e;
}
function kr(e, t, n, i, r, s) {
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
function qu(e, t, n, i, r) {
  const s = [], o = _n(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function _n(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const z5 = {
  name: "tasklistCheck",
  tokenize: $5
};
function B5() {
  return {
    text: {
      91: z5
    }
  };
}
function $5(e, t, n) {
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
    return nt(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Zn(l) ? t(l) : Lt(l) ? e.check({
      tokenize: j5
    }, t, n)(l) : n(l);
  }
}
function j5(e, t, n) {
  return Rt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function W5(e) {
  return o5([
    u5(),
    M5(),
    D5(e),
    F5(),
    B5()
  ]);
}
const _5 = {};
function U5(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || _5, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(W5(n)), s.push(i5()), o.push(r5(n));
}
const H5 = ["img"], G5 = jt(() => {
});
function q5({ number: e, children: t }) {
  const n = ke(G5)(e);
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
const sa = "#message-", K5 = (e) => e?.startsWith(sa) ? Number(e.slice(sa.length)) : void 0;
function Y5() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: sa + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const X5 = {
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
    const n = K5(t.href);
    return n ? /* @__PURE__ */ h(q5, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
<<<<<<< HEAD
}, Q5 = [U5, Y5];
function AS({ content: e, streaming: t = !1 }) {
=======
}, X5 = [_5, K5];
function SS({ content: e, streaming: t = !1 }) {
>>>>>>> origin/main
  const n = wt(
    () => /* @__PURE__ */ h(
      Dg,
      {
        skipHtml: !0,
        remarkPlugins: Q5,
        disallowedElements: H5,
        components: X5,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: G(t && "md-streaming"), children: n });
}
const Z5 = jt(void 0), J5 = () => ke(Z5);
function No() {
  const e = J5();
  return (t, n = 3) => s2(t, e, n);
}
const ek = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function tk(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function nk({ children: e }) {
  return /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
<<<<<<< HEAD
function TS({ spec: e }) {
=======
function AS({ spec: e }) {
>>>>>>> origin/main
  const t = No();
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
            it(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ M("details", { className: "group", children: [
            /* @__PURE__ */ M("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: it(n.name) }),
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
                it(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = tk(n);
        return /* @__PURE__ */ M(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: it(n.name) }),
              /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: ek[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(nk, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function ik(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
<<<<<<< HEAD
function CS({
=======
function TS({
>>>>>>> origin/main
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = ik(e), c = No(), u = e.provisional && n;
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
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: it(e.name) }),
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
<<<<<<< HEAD
function PS(e) {
=======
function CS(e) {
>>>>>>> origin/main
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
<<<<<<< HEAD
function NS({ designs: e, onChoose: t }) {
=======
function PS({ designs: e, onChoose: t }) {
>>>>>>> origin/main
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
const rk = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, ok = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Se = Ta(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ M(
    "button",
    {
      ref: c,
      type: a,
      className: G(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        rk[t],
        t !== "accent" && "disabled:opacity-50",
        ok[n],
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
function Eo({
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
const sk = le.out;
function aa({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = ht(), l = be(), c = F([]), [u, d] = I(null), f = e.findIndex((b) => b.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (b) => {
    const w = (b + e.length) % e.length;
    c.current[w]?.focus();
  }, x = (b) => {
    b !== n && (ri("toggle"), i(b));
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
                transition: { duration: l ? 0 : Q.settle, ease: sk },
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
const ak = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], lk = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
<<<<<<< HEAD
function ES(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function DS({
=======
function NS(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function ES({
>>>>>>> origin/main
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = No(), [s, o] = I(""), [a, l] = I(null), [c, u] = I(""), [d, f] = I(null), [p, m] = I(null), g = e.filter((C) => C.state !== "open"), x = e.find((C) => C.state === "open"), [b, w] = I(x?.id);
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
  return /* @__PURE__ */ M("section", { "aria-label": `Size needed: ${it(x.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ M("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: it(C.name) }),
      /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ M("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: it(x.name) }),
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
              "aria-label": `Skip ${it(x.name)}`,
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
          x.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${it(x.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ M(q, { children: [
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ M("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${it(x.name)} in ${v === "in" ? "inches" : "millimeters"}`,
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
              /* @__PURE__ */ h(aa, { label: "Unit", options: ak, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(aa, { label: "Measured with", options: lk, value: c, onValueChange: u }),
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Se, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ M("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ M(Se, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                r(x.guess_mm)
              ] }),
              n ? /* @__PURE__ */ h(Se, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
<<<<<<< HEAD
const LS = "3D printer";
function RS(e) {
=======
const DS = "3D printer";
function LS(e) {
>>>>>>> origin/main
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const bn = 16732720, nm = 7306123, la = 14015200, Ku = 0.3, ss = 0.01;
function ck(e, t) {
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
function uk(e) {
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
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= ss * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? la : bn));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - ss)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * Ku ? a.filter((u) => u.surface < s * Ku) : a.filter((u) => u.surface <= l * (1 + ss)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? nm : c.includes(u) ? bn : la);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const as = 120, dk = 0.35, fk = 0.25, hk = 0.1, pk = 0.5;
function Yu(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const Xu = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function Qu(e, t, n) {
  const i = Yu(e, n), r = Yu(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = Xu(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < as; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / as * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = s[u], m = (w) => i[p + w] + d * (i[p + 3 + w] - i[p + w]) + f * (i[p + 6 + w] - i[p + w]), [g, x, b] = [m(0), m(1), m(2) + pk];
    for (let w = 0; w < r.length; w += 9) {
      const v = Xu(r, w);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[w], T = x - r[w + 1], E = (k * (r[w + 7] - r[w + 1]) - (r[w + 6] - r[w]) * T) / v, C = ((r[w + 3] - r[w]) * T - k * (r[w + 4] - r[w + 1])) / v;
      if (!(E < 0 || C < 0 || E + C > 1) && !(r[w + 2] + E * (r[w + 5] - r[w + 2]) + C * (r[w + 8] - r[w + 2]) <= b)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / as;
}
function mk(e, t, n) {
  const i = Qu(e, t, n);
  if (i >= dk) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => Qu(e, t, u))], c = Math.max(...l);
  return c < i + fk ? n : a[l.findIndex((u) => u >= c - hk)];
}
const ls = 1e4, Zu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Ju = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function im(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Ae.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = Zu(n.count);
  for (let T = 0; T < n.count; T++) {
    const E = a[T] = Math.round(n.getX(T) * ls), C = l[T] = Math.round(n.getY(T) * ls), N = c[T] = Math.round(n.getZ(T) * ls);
    let S = Ju(E, C, N) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const A = u[S];
      if (a[A] === E && l[A] === C && c[A] === N) break;
    }
    u[S] < 0 && (u[S] = T), o[T] = u[S];
  }
  const d = Zu(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let x = 0;
  const b = (T, E) => {
    let C = Ju(o[T], o[E], 0) & d.length - 1;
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
    let [se, B, H] = [A * he - V * W, V * z - S * he, S * W - A * z];
    const _ = Math.sqrt(se * se + B * B + H * H);
    _ > 0 && ([se, B, H] = [se / _, B / _, H / _]);
    for (let Z = 0; Z < 3; Z++) {
      const [ie, ze] = [k[Z], k[(Z + 1) % 3]], Re = d[b(ze, ie)];
      if (Re >= 0 && g[Re]) {
        se * m[Re * 3] + B * m[Re * 3 + 1] + H * m[Re * 3 + 2] <= s && v(ie, ze), g[Re] = 0;
        continue;
      }
      const Ut = b(ie, ze);
      d[Ut] >= 0 || (d[Ut] = x, f[x] = ie, p[x] = ze, m.set([se, B, H], x * 3), g[x++] = 1);
    }
  }
  for (let T = 0; T < x; T++) g[T] && v(f[T], p[T]);
  return new Float32Array(w);
}
const Hi = 256, gk = Hi * 8, ed = /* @__PURE__ */ new WeakMap();
function yk(e) {
  const t = ed.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Hi * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Hi * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return ed.set(e, r), r;
}
function td(e, t, { origin: n, direction: i }) {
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
function xk(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < gk * 3) return re.prototype.raycast.call(this, e, t);
  const r = yk(n), s = new Lg().copy(e.ray).applyMatrix4(new et().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!td(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && td(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Hi * 3, count: (l / 6 + 1 - c) * Hi * 3 }, re.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Oe = {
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
}, si = () => Ct() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Oe.stage, gridMinor: Oe.gridMinor, gridMajor: Oe.gridMajor, gridBorder: Oe.gridBorder }, bk = { fail: 0.4, warn: 0.38 }, wk = 0.62, vk = 25, rm = (e, t) => e === "fail" ? t.fail : t.warn, Ti = (e, t) => {
  const n = new Ft();
  return n.setAttribute("position", new rt(new Float32Array(e), 3)), new Ii(n, t);
};
function kk([e, t], n = 10) {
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
  ], d = si(), f = new fe();
  return f.add(
    Ti(a, new Vt({ color: d.gridMinor, toneMapped: !1 })),
    Ti(l, new Vt({ color: d.gridMajor, toneMapped: !1 })),
    Ti(u, new Vt({ color: d.gridBorder, toneMapped: !1 })),
    Ti(c, new Vt({ color: Oe.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function Mk(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = si(), a = new fe(), l = [new De(o.gridMinor), new De(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const x = [g * s, (g + 1) * s], b = x.map((w) => Ae.clamp((i - Math.hypot(m, w)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        f.push(m, x[0], 0, m, x[1], 0, x[0], m, 0, x[1], m, 0);
        for (const w of [...b, ...b]) p.push(d.r, d.g, d.b, w);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = Ti(u, new Vt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new rt(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function Sk(e) {
  const t = new fe(), n = new Me({ color: si().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new re(new Yi(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function Ak([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new re(new Ca(n - e, i - t, s), new Me({ color: si().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const Mr = 1.2;
function Tk(e) {
  const t = new re(
    new Ca(1, Mr, Mr),
    new Me({ color: Oe.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Mr * 2, Mr / 2), t;
}
const om = (e) => {
  const t = e.getSize(new L());
  return Math.max(t.x, t.y, t.z) || 10;
}, nd = [0.8, 0.64], sm = new L(0.7, -0.75, 0.6), am = new L(-0.375, -0.927, 0.364), Ck = [0.84, 0.78];
function lm(e, t, n, i, r = am, s = Ck) {
  rr(e, t, i, r), e.updateMatrixWorld();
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
function rr(e, t, n, i = sm) {
  const r = n.getCenter(new L()), s = om(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new L().setFromMatrixColumn(e.matrixWorld, 0), l = new L().setFromMatrixColumn(e.matrixWorld, 1), c = new L().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new L();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (o * e.aspect * nd[0]),
      p + Math.abs(d.dot(l)) / (o * nd[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function Pk(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function cm(e, t, n) {
  const i = om(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function um(e, t) {
  return e.updateMatrixWorld(), new Ig().setFromProjectionMatrix(
    new et().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Nk = /^color-([0-9a-f]{6})-/, Ek = /^piece-\d+-1$/, Dk = /^hardware-(brass|steel|rubber|bulb)$/, or = (e) => Dk.test(e), ut = (e) => e === "context" || or(e);
function Lk(e) {
  const t = Nk.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const ca = (e) => e.userData.color, Rk = 1.15, Vk = (e) => new tn().setPositions(im(e, vk)), Dl = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Na).l < 0.2, Fk = 0.42;
function Hr(e, t = Fk) {
  const n = new De(e);
  return Dl(n) ? n.lerp(new De(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Ik(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: ck(l.geometry, l.userData.placed) };
  }), s = uk(r), o = new fe(), a = /* @__PURE__ */ new Map();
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
    const m = new re(f, p);
    m.raycast = xk;
    for (const x of [].concat(c.material)) x.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (x) => {
      a.has(f) || a.set(f, Vk(f)), m.add(new ft(a.get(f), new It({ color: x, linewidth: Rk, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (or(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      p.color.setHex(b), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(Hr(b));
      const w = new re(
        f,
        new Me({ color: b, transparent: !0, opacity: 0.35, depthFunc: kf, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      w.renderOrder = 2, m.add(w);
    } else if (u === "context") {
      const x = Cn(c);
      x?.color ? p.color.set(x.color) : p.color.setHex(n.context), x && (m.userData.look = x), !x || x.clear ? (p.transparent = !0, p.opacity = x ? rd : zk) : m.castShadow = m.receiveShadow = !0, x?.clear && od(m), x && !c.userData.sculpted && g(Hr(p.color.getHex(), x.clear ? Bk : $k)), p.side = Pt;
    } else {
      const x = s[l], b = Lk(u) ?? (u === "text" ? n.text : Ek.test(u) ? n.pieceAlt : x ?? n.part);
      m.userData.color = b, p.color.setHex(b), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(Hr(b)), Cn(c)?.clear && (m.userData.look = Cn(c), p.transparent = !0, p.opacity = rd, od(m));
    }
  }
  return o;
}
const Cn = (e) => e.userData.look, Ok = (e) => e.children.some((t) => t.name === "context" && !!Cn(t));
function id(e, t) {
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
  return new L(...mk(r(n.filter((s) => s.name !== "context" && !Cn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const zk = 0.9, rd = 0.4, Bk = 0.3, $k = 0.25;
function od(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const jk = 0.16;
function cs(e, t) {
  for (const n of ar(e)) {
    const { material: i } = n;
    i.transparent === t || Cn(n)?.clear || (i.transparent = t, i.opacity = t ? jk : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const sr = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !ut(t.name));
function Wk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of sr(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function _k(e, t) {
  for (const n of sr(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Gi = (e, t) => sr(e).filter((n) => n.visible && n.userData.piece.index === t), Uk = 0.06, Hk = 0.25, Sr = 1e-3;
function Gk(e, t) {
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
const qk = (e, t) => e.lo[0] < t.hi[0] - Sr && t.lo[0] < e.hi[0] - Sr && e.lo[1] < t.hi[1] - Sr && t.lo[1] < e.hi[1] - Sr, sd = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function dm(e, t, n = [0, 0, 1]) {
  const i = sr(e), r = new L(...n).normalize(), s = new L().crossVectors(r, Math.abs(r.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), o = [s, new L().crossVectors(r, s), r], a = Gk(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), d = Uk * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, x], [b, w]) => x.lo[2] - w.lo[2] || sd(w) - sd(x) || g - b
  ), p = /* @__PURE__ */ new Map();
  for (const [g, x] of f) {
    let b = 0;
    for (const [w, v] of p) {
      const k = a.get(w);
      qk(x, k) && (b = Math.max(b, k.hi[2] + v + d - x.lo[2]));
    }
    p.set(g, b);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), w = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - m[v]) * Hk);
    g.position.copy(o[0]).multiplyScalar(w[0]).addScaledVector(o[1], w[1]).addScaledVector(r, p.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function ad(e, t, n, i) {
  const s = t.intersectObjects(ar(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const Kk = 5592405, Yk = 0.75;
function Xk(e, t) {
  for (const n of sr(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Kk : 0);
    for (const r of n.children) r instanceof ft && r.material.color.copy(Hr(ca(n), i ? Yk : void 0));
  }
}
const ar = (e) => e.children.filter((t) => t.isMesh && !ut(t.name) && t.name !== "target");
function Qk(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Le();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Le();
  for (const a of ar(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new L()), s = new L(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new xt()) : new xt();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function ho(e, t = !1) {
  const n = new Le(), i = new L();
  for (const r of ar(e)) {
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
const ld = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Vg
};
function Zk(e, t) {
  const n = new Me({
    ...ld,
    clippingPlanes: [t],
    side: Rg,
    stencilFail: Vo,
    stencilZFail: Vo,
    stencilZPass: Vo
  }), i = new Me({
    ...ld,
    clippingPlanes: [t],
    side: Fg,
    stencilFail: Fo,
    stencilZFail: Fo,
    stencilZPass: Fo
  });
  return [n, i].map((r) => new re(e.geometry, r));
}
function Jk(e, t, n, i) {
  const r = new Ft();
  r.setAttribute("position", new rt(new Float32Array(e), 3));
  const s = new Me({
    color: rm(t, i),
    transparent: !0,
    opacity: bk[t],
    side: Pt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new re(r, s);
}
function e3(e, t, n) {
  const i = new Ft();
  i.setAttribute("position", new rt(new Float32Array(e), 3));
  const r = new Ii(
    new Pa(i, 1),
    new Vt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function t3(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new Ft();
  o.setAttribute("position", new rt(new Float32Array(s), 3));
  const a = new fe(), l = new Ii(o, new Vt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Ii(
    o,
    new Vt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new re(new ci(1, 12, 8), new Me({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const us = { color: Oe.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function n3(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new re(new ci(1, 12, 8), new Me({ ...us, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new ft(new tn().setPositions(l), new It({ ...us, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Ft();
  o.setAttribute("position", new rt(e.slice(), 3));
  const a = new re(o, new Me({ ...us, opacity: s, side: Pt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function i3(e, t, n) {
  const i = new fe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new ft(new tn().setPositions(a), new It({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Ct() ? 10135221 : 4871523, 1.75, 1), r(o, Oe.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Ll(e[a].toArray(), "fail", n, Oe));
  return i;
}
function r3(e, t, n, i) {
  const r = new fe();
  if (e.length === 0) return r;
  const s = new ci(1, 12, 8), o = new Me({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new re(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Ft();
    c.setAttribute("position", new rt(new Float32Array([...a, ...l]), 3));
    const u = new Ii(
      c,
      new Vt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Ll(e, t, n, i) {
  const r = new Me({ color: rm(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new re(new ci(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const o3 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function ye(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), o3(n.material));
  });
}
function ua(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function fm(e, t, n, i = new et()) {
  if ("axis" in e) {
    const r = new L(...e.origin);
    return i.makeRotationAxis(new L(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function s3(e, t) {
  const n = new et();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? ua(t.track, i) : -1;
    t && r >= 0 ? fm(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Do(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function a3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Do) ? "mm" : "°";
}
function l3(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Do(a)) {
    const l = a[0], c = a[a.length - 1], u = new L(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new dt((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new dt(Math.min(260, s * 0.45), 0);
}
function c3(e, t) {
  const n = cd(e, t.children.filter((i) => !ut(i.name)));
  return n.path.length ? n : cd(e, t.children);
}
function cd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((p) => "axis" in e ? ua(e, p) >= 0 : ua(e, p) === o), l = a.flatMap((p) => {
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
      Do(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((x) => x.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(fm(e, m, o))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function u3(e, t, n, i) {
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
const d3 = (e) => "matrices" in e && e.matrices.every(Do);
function f3({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = F({ handle: null, tag: null }), o = F(null), a = F(!1), [l, c] = I(!1), u = () => {
    o.current = null, c(!1);
  }, d = (b) => (w) => {
    s.current[b] = w, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = d3(t), p = No(), m = a3(t), g = t.positions[n] !== t.at, x = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
          const k = u3(i(), w.frame, b.clientX - v.left + w.dx, b.clientY - v.top + w.dy);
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
const Rl = 5e3, ds = 1e4, fs = /* @__PURE__ */ new WeakMap();
function hi(e) {
  if (fs.has(e)) return fs.get(e);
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
  return fs.set(e, n), n;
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
const qe = (e, t) => new L(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function hm(e) {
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
function h3(e) {
  const t = e.length / 9;
  if (t > Rl) return null;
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
  const p = hm(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, T]) => Math.round(Math.atan2(T - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, T) => k - T);
  if (m.length < 4) return null;
  const g = m.map((k, T) => (m[(T + 1) % m.length] - k + 360) % 360 || 360).sort((k, T) => T - k), x = g[0] < 60 && g[0] < g[1] * 1.8, b = qe(e, 0).add(qe(e, 1)).add(qe(e, 2)).divideScalar(3), w = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = b.sub(w);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: w, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: x ? 360 : 360 - g[0], step: x ? g[0] : g[1] };
}
function li(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Rl ? null : h3(ai(e, t.faces[n]))), t.round.get(n);
}
const pm = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Je = (e) => [e.x, e.y, e.z], yt = (e) => `${Math.round(e.x * ds)},${Math.round(e.y * ds)},${Math.round(e.z * ds)}`;
function mm(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [qe(e, n * 3), qe(e, n * 3 + 1), qe(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(yt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function da([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function p3(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(yt(p), [...n.get(yt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(yt(f)) ?? []).filter((b) => b !== p);
    if (m.length !== 1) return null;
    const [g, x] = m[0];
    return yt(g) === yt(f) ? [g, x] : [x, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), s = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, o = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && s(f, p) > 0.3 && s(f, p) < 25 && o(p) < o(f) * 3 && o(f) < o(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let x = 0; x < e.length; x++) {
      const b = (n.get(yt(g[1])) ?? []).filter((k) => k !== m), w = i(g[1], m);
      if (!w || b[0] === t) break;
      const v = s(g, w);
      if (l ? v > 25 || o(w) > o(g) * 3 : v > 0.5) break;
      p.push(w[1]), m = b[0], g = w;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && yt(u[u.length - 1]) === yt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Un = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Je(e[n]), ...Je(t), ...Je(t)]) : [0, 1, 2].flatMap(() => Je(e[0]))), ud = (e) => e[0].distanceTo(e[e.length - 1]);
function qi(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Je(n.clone().applyMatrix4(e.matrix)), normal: Je(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Je(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Un([n]) }), f = hi(o);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > Rl) return d();
  const m = ai(o, f.faces[p]);
  if (r > 0) {
    let b = null;
    f.border.has(p) || f.border.set(p, mm(m));
    const w = f.border.get(p);
    for (const v of w) {
      const k = da(v, n).distanceTo(n);
      k <= r && (!b || k < b.far) && (b = { line: v, far: k });
    }
    if (b) {
      const { points: v, curved: k } = p3(w, b.line), T = [v[0], v[v.length - 1]].find((H) => H.distanceTo(n) <= r), E = yt(v[0]) === yt(v[v.length - 1]);
      if (T && !E && ud(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(T) }, mesh: e, shape: Un([T]) };
      if (!k) return { feature: { ...c, kind: "edge", length: ud(v) }, mesh: e, shape: Un(v) };
      const [C, N, S] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], A = N.clone().sub(C).cross(S.clone().sub(C)).normalize(), V = N.clone().sub(C).normalize(), z = new L().crossVectors(A, V), W = A.lengthSq() ? hm(v.map((H) => [H.dot(V), H.dot(z)])) : null, he = v.every((H) => Math.abs(H.clone().sub(C).dot(A)) < 0.01), se = Math.max(...v.slice(1).map((H, _) => H.distanceTo(v[_]))), B = v.slice(1).reduce((H, _, Z) => H + _.distanceTo(v[Z]), 0);
      if (W && he && W.off < 5e-3 + W.r * 5e-4) {
        const H = V.clone().multiplyScalar(W.x).addScaledVector(z, W.y).addScaledVector(A, C.dot(A)), _ = W.r - Math.sqrt(Math.max(0, W.r ** 2 - (se / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: W.r * 2, axis: Je(A.transformDirection(e.matrix)), center: u(H), slack: _ },
          mesh: e,
          shape: Un(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: se / 8 }, mesh: e, shape: Un(v) };
    }
  }
  const g = li(o, f, p);
  if (g) {
    const b = f.faces.flatMap((E, C) => {
      const N = li(o, f, C);
      return N && pm(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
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
      shape: b.length > 1 ? ai(o, b.flatMap((E) => f.faces[E.i])) : m
    };
  }
  let x = !0;
  for (let b = 0; x && b < m.length / 3; b++) x = Math.abs(qe(m, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: m };
}
function m3({ feature: e, mesh: t }) {
  const n = new L(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Un([n]) };
}
function g3(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = hi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = li(o.geometry, l, u);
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
  const r = e.at(i.far, new L()).applyMatrix4(i.mesh.matrix.clone().invert()), s = qi(i.mesh, i.triangle, r, new L(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Je(e.direction.clone().negate()) } }, far: i.far } : null;
}
function y3(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = hi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : li(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = ai(o.geometry, c.slice(0, 1)), p = qe(f, 0).add(qe(f, 1)).add(qe(f, 2)).divideScalar(3), m = qi(o, c[0], p, new L(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const w = li(o.geometry, a, b);
        w && pm(d, w) && w.lo < d.hi - 0.01 && w.hi > d.lo + 0.01 && l.add(b);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const x3 = new L(), b3 = new L();
function w3(e, t, n, i) {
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
function dd(e, t, n) {
  const i = n.getNormal(new L());
  if (!i.lengthSq()) return null;
  const [r, s] = [x3.copy(e).sub(n.a).dot(i), b3.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function v3(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...w3(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [dd(i[l], i[(l + 1) % 3], t), dd(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new L()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new L()), l);
  return s;
}
function fd(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => qe(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Mf(r, s, o), lo: Je(a), hi: Je(l) };
  });
}
const hd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function k3(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [fd(e.shape, e.mesh.matrix), fd(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: hd(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      hd(a, c) >= o.far ** 2 || (o = v3(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Je(o.from), to: Je(o.to) };
}
function M3(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new L(...i.at).distanceTo(new L(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : k3(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new L(...i.axis);
    if (Math.abs(c.dot(new L(...r.axis))) > 0.9999) {
      const u = new L(...r.center).sub(new L(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const S3 = 20, A3 = 40, pd = 1.8, T3 = 60, hs = (e) => [e.x, e.y, e.z];
function md(e, t, n, i) {
  const r = hi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = li(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = ai(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new L().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function C3(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new L(), new L(), new L()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? hi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((w, v) => w.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((w) => !o(w, r) && !o(w, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = md(t, n, i, m), x = md(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(x.normal)))) * 180 / Math.PI >= (g.sure && x.sure ? S3 : A3) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function P3(e, t, n, i, r, s) {
  const o = hi(t.geometry);
  if (!o) return null;
  const a = (m, g, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: m, at: hs(g), normal: hs(r), shown: hs(g.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = qi(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [x, b] = [0, 3].map((k) => new L().fromArray(l.shape, g + k)), w = da([x, b], i), v = w.distanceTo(i);
      (!m || v < m.far) && (m = { at: w, a: x, b, far: v });
    }
    if (m && C3(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = qi(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = mm(ai(t.geometry, u)), f = (m) => d.reduce((g, x) => Math.min(g, da(x, m).distanceTo(m)), 1 / 0);
  if (f(i) >= pd) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / T3);
  for (let m = 0; m < u.length; m += p) {
    const [g, x, b] = [0, 3, 6].map((w) => new L().fromArray(c.shape, m * 9 + w));
    if (f(g.add(x).add(b).divideScalar(3)) >= pd) return a("hole", i.clone(), c, !0);
  }
  return null;
}
<<<<<<< HEAD
function VS(e, t, n) {
=======
function RS(e, t, n) {
>>>>>>> origin/main
  const i = new Ts().setFromQuaternion(new xt().setFromUnitVectors(new L(0, 0, 1), new L(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const N3 = 2;
function E3(e, t) {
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
  if (D3(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new L(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function D3(e, t) {
  if (!e.length) return !0;
  const n = new L().crossVectors(t, Math.abs(t.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), i = new L().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new L(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < N3) return !0;
  }
  return !1;
}
function gd(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function L3(e, t, n) {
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
    const b = gd(g, x);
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
    const m = gd(p[0], p[1]);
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
class R3 extends o0 {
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
const yd = 0.9, xd = 2.4, V3 = 1.6, F3 = 1.5, bd = 300, I3 = 1e3, Hn = [], O3 = [0, 0, 0, 0, 0, 0], gm = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ze = null, Vl = -1 / 0, wd = 0, ym = -1 / 0;
const Fl = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Hn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, Il = () => performance.now() - ym < I3 || !!document.querySelector("dialog[open], [aria-modal='true']");
function vd(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (ym = performance.now());
}
<<<<<<< HEAD
function FS({ axes: e, buttons: t }, n = 1) {
  const i = t & ~wd;
  wd = t, e.some((s) => s) && (Vl = performance.now());
  const r = Fl();
  if (!r || Il()) {
=======
function VS({ axes: e, buttons: t }, n = 1) {
  const i = t & ~bd;
  bd = t, e.some((s) => s) && (Rl = performance.now());
  const r = Vl();
  if (!r || Fl()) {
>>>>>>> origin/main
    Ze = null;
    return;
  }
  Ze = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** F3 * n), steps: gm, at: performance.now() } : null, Ze && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
<<<<<<< HEAD
function IS(e, t = 1) {
  Vl = performance.now();
  const n = Fl();
  if (!n || Il()) return;
=======
function FS(e, t = 1) {
  Rl = performance.now();
  const n = Vl();
  if (!n || Fl()) return;
>>>>>>> origin/main
  const i = (s) => (Ze?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ze = { axes: O3, steps: r, at: performance.now() }, n.wake();
}
function z3(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Hn.length || window.addEventListener("keydown", vd, !0), Hn.push(i);
  const s = (o) => {
    performance.now() - Vl > bd || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ze && !r) return !1;
      const o = performance.now();
      if (Ze && (o - Ze.at > bd || Il()) && (Ze = null), !Ze || !t.enabled || Fl() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: p } = Ze;
      Ze = { ...Ze, steps: gm };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * yd * a + p.right) * m,
        (u * yd * a + p.sink) * m,
        -(f * xd * a + p.twist),
        d * xd * a + p.tip,
        Math.exp(c * V3 * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Hn.splice(Hn.indexOf(i), 1), !Hn.length && (window.removeEventListener("keydown", vd, !0), Ze = null);
    }
  };
}
const Qt = 8;
function B3(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (p) => Math.max(Qt, Math.min(p, n.width - Qt - t.width)), a = e.top - s - Qt, l = n.height - e.bottom - s - Qt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(Qt, n.height - e.top + s) } : { top: Math.max(Qt, e.bottom + s) },
    maxWidth: n.width - 2 * Qt,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * Qt))
  };
}
function xm(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Ge(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), m = B3(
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
const $3 = le.out;
function Ol({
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
  const [m, g] = I(!1), [x, b] = I(""), w = F(null), v = F(null), k = F(null), T = ht(), E = F(f);
  E.current = f, O(() => {
    E.current?.(m), m || b("");
  }, [m]);
  const C = x.trim().toLowerCase(), N = C ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(C)) : t;
  return xm(v, k, m, { align: n, above: i, gap: r }), Ge(() => {
    const S = v.current, A = m && p ? S?.querySelector("[aria-checked=true]") : null;
    S && A && A.offsetTop + 3 * A.offsetHeight > S.clientHeight && (S.scrollTop = A.offsetTop - (S.clientHeight - A.offsetHeight) / 2);
  }, [m]), O(() => {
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
            const A = kd(v.current)[0];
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
    vm(
      /* @__PURE__ */ h(Ye, { children: m ? /* @__PURE__ */ M(
        wm,
        {
          id: T,
          ref: v,
          onKeyDown: (S) => {
            const A = kd(v.current);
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
                  ref: j3,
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
              fa,
              {
                items: N,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              fa,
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
function bm() {
  const [e, t] = I(null), [n, i] = I(), r = F(null), s = ht();
  Ge(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), O(() => {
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
  }, a = vm(
    /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(
      wm,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          fa,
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
function fa({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(q, { children: e.map((i, r) => /* @__PURE__ */ M(Aa, { children: [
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
function wm({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = Vb();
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
      transition: { duration: Q.tick, ease: $3 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function j3(e) {
  e?.focus({ preventScroll: !0 });
}
const kd = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function vm(e) {
  return typeof document < "u" ? Da(e, document.body) : e;
}
const Ue = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, km = Object.keys(Ue);
function $n(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Ue[e].map((d, f) => d + a * n[f] + l * i[f]), u = km.filter((d) => Ue[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const W3 = [
  $n("Front", "rotateY(0deg)", Ue.Right, Ue.Top),
  $n("Right", "rotateY(90deg)", Ue.Back, Ue.Top),
  $n("Back", "rotateY(180deg)", Ue.Left, Ue.Top),
  $n("Left", "rotateY(-90deg)", Ue.Front, Ue.Top),
  $n("Top", "rotateX(90deg)", Ue.Right, Ue.Back),
  $n("Bottom", "rotateX(-90deg)", Ue.Right, Ue.Front)
];
function _3(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function U3({ onSave: e, onClose: t }) {
  const [n, i] = I(""), [r, s] = I(!1), [o, a] = I(null);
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
            ref: H3,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ M("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Se, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Se, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const H3 = (e) => e?.focus({ preventScroll: !0 });
function G3({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = I(""), [c, u] = I(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ M(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: W3.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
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
            Ol,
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
                ...km.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(Ue[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(U3, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const q3 = (e, t) => Math.min(e / 5, t / 110);
function K3(e, t, n) {
  const i = e.diameter / 2, r = q3(i, n);
  return [-1, 1].map((s) => {
    const o = new L().setComponent(e.axis, s), a = new re(
      new Og(i - r / 2, i + r / 2, 96),
      new Me({
        toneMapped: !1,
        color: 1517367,
        side: Pt,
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
const Y3 = 5088255, ha = () => Ct() ? 7189503 : 2847945, pa = 9226495, Md = 1.5, pn = Math.PI / 180, X3 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function Q3({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new ci(t / 2, 24, 16);
  if (e === "cylinder") return new zg(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new dt(c, u));
    return new Bg(l, 40).rotateX(Math.PI / 2);
  }
  return new Ca(t, n, i);
}
function Mm(e) {
  let t = [new L()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new L(...i), o)));
  return t;
}
function ma(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new fe(), r = new fe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Me({ color: Y3, opacity: n, ...s }), a = new It({ color: t ? pa : ha(), linewidth: Md, ...s }), l = new It({ color: t ? pa : ha(), linewidth: Md, ...s, opacity: 0.4 }), { motion: c } = e, u = new fe();
  if (c?.kind === "hinge") {
    const d = new xt().setFromAxisAngle(new L(...X3[c.axis]), c.angle * pn), f = new L(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new et().makeRotationFromEuler(new Ts(d.rotate[0] * pn, d.rotate[1] * pn, d.rotate[2] * pn, "XYZ")).multiply(new et().makeRotationFromEuler(new Ts(f[0] * pn, f[1] * pn, f[2] * pn))).setPosition(...d.at), m = Q3(d).applyMatrix4(p), g = new tn().fromEdgesGeometry(new Pa(m, 25));
    for (const x of Mm(d)) {
      const b = new re(m, o), w = new ft(g, a);
      if (b.position.copy(x), w.position.copy(x), b.renderOrder = 3, w.renderOrder = 4, r.add(b, w), c?.moves.includes(d.label)) {
        const v = new ft(g, l);
        v.position.copy(x), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function po(e) {
  return e.updateWorldMatrix(!0, !0), new Le().setFromObject(e.children[0]);
}
function Z3(e) {
  e.traverse((t) => {
    t instanceof ft && t.material.color.getHex() !== pa && t.material.color.setHex(ha());
  });
}
function J3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Mm(o).map((a) => a.add(new L(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new L()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const eM = ["x", "y", "z"], tM = 0.25;
function Sm(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new L());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function nM(e, t) {
  const n = [], i = new Mf(), r = new L();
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
  return n.length ? new Ft().setAttribute("position", new rt(new Float32Array(n), 3)) : null;
}
function iM(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Sm(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new L()).toArray(),
      at: l.getCenter(new L()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: eM[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new fe().add(
    ma({ shapes: i, motion: null }, !1, tM),
    ma({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = nM(t, l);
    if (!u) continue;
    const d = new re(u, new Me({ color: 5088255, opacity: 0.45, side: Pt, ...a })), f = new ft(
      new tn().fromEdgesGeometry(new Pa(u)),
      new It({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const rM = 5813488;
function oM(e, t, n) {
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
function sM(e, { piece: t, from: n }) {
  const i = Gi(e, t), r = new Le();
  for (const o of Gi(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new L()));
      a.setAttribute("along", new rt(oM(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new De(rM) }, u.vertexShader = `attribute float along;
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
const Sd = 0.6, aM = 0.8, Ad = 0.88, ps = 2;
function lM(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * ps;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(ps, ps), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function cM(e, t, [n, i]) {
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
    if (Math.abs(x - n) > Sd || Math.abs(b - i) > Sd || g < 0.7 * x * b) continue;
    const w = new L(-f.y, f.x, 0).normalize(), v = new L().crossVectors(f, w), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(w, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: b };
  }
  return null;
}
function uM(e, { piece: t, size: n, dots: i }) {
  const r = Gi(e, t).flatMap((u) => {
    const d = cM(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? lM(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new $g(s);
  a.colorSpace = Na;
  const l = new re(new Yi(o.high * Ad, o.high * Ad), new Me({ map: a, toneMapped: !1 })), c = new L(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new et().makeBasis(c, new L().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, aM))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const Td = 2.25;
class dM {
  constructor() {
    this.mask = new jg(1, 1, { samples: 4 }), this.flat = new Me({ color: 16777215 }), this.pieces = new Xr(), this.screen = new Xr(), this.eye = new Wg(-1, 1, 1, -1, 0, 1), this.ink = new Sf({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new dt() }, color: { value: new De() } },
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
    }), this.screen.add(new re(new Yi(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new dt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Td * t.getPixelRatio() / s.x, Td * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const fM = 5857901, Cd = 0.03, hM = 0.2, Am = (e) => new Tf(e.map(([t, n]) => new dt(t, n)));
function Pd(e, t, [n, i, r, s]) {
  const o = new Af(Am(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new qg(l, 2)), o;
}
function pM(e, t) {
  const n = new fe();
  n.applyMatrix4(new et().fromArray(e.matrix));
  const i = new Pn({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new re(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(Pd(e.board, Cd, e.picture), i);
  for (const s of e.blocks) {
    const o = new Gg(Am(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new Pn({ color: s.side, metalness: 0, roughness: 0.6, side: Pt })), r(Pd(s.outline, s.high + Cd, e.picture), i);
  }
  return n;
}
function mM(e, t, n) {
  const i = new fe(), r = new _g();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = Na, o.anisotropy = 8, i.add(pM(s, o));
  }
  for (const s of e.cables) {
    const o = new Ug(s.points.map((l) => new L(...l)), !1, "centripetal"), a = new re(new Hg(o, s.points.length * 10, s.r, 12), new Pn({ color: Ct() && Dl(new De(s.color)) ? fM : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const Tm = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, gM = (e, t) => e.children.filter((n) => n.name !== "context" && !or(n.name) && Tm(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), yM = 0.15, xM = 0.75;
function bM(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = Tm(i), s = r.map(
      ({ place: l, name: c }) => or(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...wM(i, t.faces.find((m) => m.piece === d))], p.visible = s[f] !== "gone", s[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = Pt), p;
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
      l === "case" && (a[c].opacity = 1 + (yM - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (xM - 1) * n;
    }
  }
}
function wM(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new L(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new Ea().setFromNormalAndCoplanarPoint(i, new L(n[12], n[13], n[14]).addScaledVector(i, hM)).applyMatrix4(e.matrixWorld)];
}
function vM(e) {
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
const Nd = 22;
function kM(e, t, n, [i, r], s, o, a, l) {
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
    const [T, E] = [x.offsetWidth, x.offsetHeight], C = (b[0] + w[0]) / 2, S = (Math.abs(C - f) < 12 ? u.some(([z]) => z < f) : C > f) ? Math.max(b[0], w[0]) + Nd : Math.min(b[0], w[0]) - Nd - T, A = Math.max(s.left + 8, Math.min(S, s.left + s.width - T - 8));
    let V = (b[1] + w[1]) / 2 - E / 2;
    for (const [z, W, he, se] of [...u].sort((B, H) => B[1] - H[1])) A < he + 8 && z < A + T + 8 && V < se + 8 && W < V + E + 8 && (V = se + 8);
    V = Math.max(s.top + 8, Math.min(V, s.top + s.height - E - 8)), u.push([A, V, A + T, V + E]), x.style.transform = `translate(${Math.round(A)}px, ${Math.round(V)}px)`;
  });
}
const MM = 0.42, SM = 1.75, AM = new L(0.4, -0.9, 2.9).normalize();
class Cm {
  constructor(t) {
    this.scene = t, this.lamp = new Kg(16777215, SM), this.ground = new re(
      new Yi(1, 1),
      new Yg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = MM, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Xg, t.shadowMap.enabled = !0, t.shadowMap.type = Qg, t.shadowMap.autoUpdate = !1;
    const n = new Zg(t), i = new s0();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new L()), r = n.getSize(new L()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(AM, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Ct() ? 0 : 2046556), this.ground.material.opacity = Ct() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let mo = null;
function Pm() {
  const e = mo;
  if (mo = null, e && !e.getContext().isContextLost()) return e;
  e && Em(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Jg({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Nm(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), mo ? Em(e) : mo = e;
}
function Em(e) {
  e.forceContextLoss(), e.dispose();
}
const Ed = { x: new L(1, 0, 0), y: new L(0, 1, 0), z: new L(0, 0, 1) }, TM = 0.07, CM = 0.32, Dd = 2e-3;
function PM(e, t, n) {
  const i = new De(e), r = Dl(i), s = new re(
    new Yi(1, 1),
    new Sf({
      side: Pt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new De(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: e0,
      stencilFail: Io,
      stencilZFail: Io,
      stencilZPass: Io
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class NM {
  constructor(t) {
    this.plane = t, this.group = new fe(), this.on = !1, this.away = new Ea(), this.caps = [], this.drawn = [], this.frame = new ft(new tn(), new It({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(ca(o), [...n.get(ca(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of Zk(c, this.plane)) this.follow(d, c, r);
        this.follow(new re(c.geometry, new Me({ color: o, opacity: TM, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof ft);
        u && this.follow(new ft(u.geometry, new It({ color: u.material.color, linewidth: 1, opacity: CM, ...i })), c, 3);
      }
      const l = PM(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Dd, Math.max(Dd, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Ed[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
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
    const l = s(a.p.clone().addScaledVector(Ed[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function EM({ ref: e, section: t, onSection: n, spot: i }) {
  const r = F(null), s = () => {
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
const Dm = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function DM(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Dm(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Lm(e, t, n) {
  const i = new L(...e.at), r = new L(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Dm(n))), target: t.localToWorld(i) };
}
const Rm = 1e6, Ld = 10, LM = 42, RM = 4e3, VM = Math.PI / 12, FM = [0.8, 0.83], Rd = 1.8, IM = 2, Vd = 0.9, OM = 320, Rn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function lr(e, t) {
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
const Fd = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Id = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function zM(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? Fd(t) : [], a = e ? Fd(e) : [];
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
    d = !1, Id(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), Id(o));
  };
}
const BM = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), $M = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function zl(e, t, n) {
  if (!e.controls) return !1;
  const i = new L().fromArray(t.position), r = new L().fromArray(t.target);
  if (!cm(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new L()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), um(e.camera, n);
}
function Vm(e, t) {
  return !e.controls || !cm(e.camera.position, e.controls.target, t) ? !1 : um(e.camera, t);
}
function mn(e, t) {
  e.plate && (e.scene.remove(e.plate), ye(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? WM(e) : null, i = e.floorGrid && n === null ? t ?? _M(e) : null;
  e.plateSize = i, n !== null && (e.plate = Mk(n, e.pitch), e.plate.position.z = e.part ? jM(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = kk(i, e.pitch), e.keptClear && e.plate.add(Sk(e.keptClear)), e.tower && e.plate.add(Ak(e.tower)), e.scene.add(e.plate));
}
function jM(e) {
  const t = new Le();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function WM(e) {
  const { min: t, max: n } = e.part ? new Le().setFromObject(e.part) : po(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function _M(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Le().setFromObject(e.part) : po(e.sketch)).getSize(new L()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function ms(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && dm(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, pi(e), ga(e);
}
function gs(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? ho(e.part, e.previewing) : null;
  s3(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  pi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = ho(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    xn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Gr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (ye(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = Bl(e, i);
  o.length && e.trail.add(i3(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(Ll(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Oe));
  }
  e.render(!0);
}
function Bl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, c3(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Fm(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), Bl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Dn = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Od(e, t) {
  !e.controls || !e.part || (e.leaving = Dn(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Dn(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function zd(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Dn(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Lm(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new L(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), ii(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const $l = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new fe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(n3(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Im(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (ye(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add($l(e, i));
      const n = t?.gap;
      n && e.ruler.add(r3([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Oe));
    }
    e.render(!0);
  }
}
function Om(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (ye(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add($l(e, n));
    }
    e.render(!0);
  }
}
function yn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, ye(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add($l(e, t, !0))), e.render(!0));
}
function Bd(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Im(e, null), Om(e, null), yn(e, null), Gr(e, void 0, !1);
}
const UM = 1.1;
function Fi(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new L(), added: 0 };
}
function ga(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Fi(e), e.explode) {
    const t = ho(e.part), n = t.getCenter(new L()).sub(e.box.getCenter(new L())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new i0()).radius / Math.sin(r) * UM, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const jl = (e) => !!(e.keptClear || e.tower);
function Wl(e) {
  e.controls && (jl(e) && e.plateSize ? Pk(e.camera, e.controls, e.plateSize) : zm(e));
}
function zm(e) {
  e.controls && (e.part && Ok(e.part) ? lm(e.camera, e.controls, e.part.children, e.box, id(e.part, am)) : rr(e.camera, e.controls, e.box, e.part ? id(e.part, sm) : void 0));
}
function $d(e, t) {
  if (!e.part) return;
  Fi(e), e.explode && dm(e.part, 0), e.box = Qk(e.part, jl(e)), e.size = e.box.getSize(new L()).length(), e.quiet = !0, (e.framed ? Vm(e, e.box) : t && zl(e, t, e.box)) || Wl(e), e.quiet = !1, e.framed = !0;
}
function jd(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, rr(e.camera, e.controls, new Le(new L(-50, -50, 0), new L(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function HM(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), pi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = po(e.sketch), i = n.getCenter(new L());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = po(e.sketch), e.size = e.box.getSize(new L()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Vm(e, e.box) : t ? zl(e, t, e.box) : !1;
  o || rr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && ii(e, r);
}
function ys(e, t, n) {
  e.sketch = t ? ma(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), HM(e, n);
}
function ki(e, t) {
  e.change && (e.root.remove(e.change), ye(e.change)), e.change = t && e.part ? iM(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Sm(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), pi(e));
}
function Wd(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  Ci(e), qr(e);
  const r = !e.outside;
  e.outside ??= Dn(e);
  const s = mM(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || Rn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    bM(n, t, lr(d, le.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = Dn(e), u = new Le(new L(...t.box[0]), new L(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, lm(e.camera, i, gM(n, t), u, new L(...t.from), FM), e.quiet = !1, ii(e, c);
}
function qr(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), ye(e.inside.group), e.inside = null, e.part && vM(e.part));
}
function GM(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function qM(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, GM(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Wl(e), e.quiet = !1), e.render();
  };
  if (i || Rn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Q.settle * 1e3));
    s(lr(l, le.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const _d = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function ii(e, t, n) {
  const i = e.controls;
  if (!i || Rn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = _d(t.position, t.target), o = _d(r.position, r.target), a = Ae.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = lr(u, le.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, p = Ae.lerp(s.tilt, o.tilt, d), m = new L(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Ae.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function xs(e, t, n, i) {
  if (i || Rn()) {
    if (!t) return;
    e.root.remove(t), ye(t);
    return;
  }
  const r = t ?? new fe();
  e.fading = {
    group: r,
    cancel: zM(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), ye(r), e.render();
      }
    })
  };
}
function Ci(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), ye(t.group));
}
function KM(e) {
  const t = e.controls;
  if (!t || Rn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new L(0, 0, 1), s = performance.now(), o = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, VM * lr(l, le.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function ya(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), ye(e.purge), e.purge = null);
}
function YM(e) {
  if (!e.plate || !e.plateSize || Rn()) return !1;
  const [t, n] = e.plateSize, i = Tk(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * lr(a / Rd, le.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Rd - IM;
    if (r.opacity = c <= 0 ? Vd : Vd * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    ya(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Ud(e, t, n) {
  !t || n.current || (n.current = YM(e));
}
function XM(e, t, n, i) {
  return (e.localToWorld(new L().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function xn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(ar(e.part)));
    const n = ho(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: XM(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Rm);
  e.render();
}
function bs(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (ye(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...K3(r, e.plane, e.size));
    }
    e.render();
  }
}
function Mi(e, t, n, i) {
  for (const o of e.marks.children) ye(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = Jk(o.face, o.severity, e.plane, Oe);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = wk, c.add(e3(o.face, e.plane, Oe))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Ll(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Oe
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = t3(o.line, o.at, s, e.plane, Oe);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Hd(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function ws(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function pi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) or(n.name) && (n.visible = t);
}
function vs(e, t, n) {
  _k(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, pi(e);
}
function QM(e) {
  const t = new Le();
  for (const n of e.children) {
    if (!n.isMesh || ut(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const ZM = 10;
function Ki(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function JM(e, t, n, i, r, s) {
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
      }, he = u(W(l)), se = u(W(c)), B = u(W(l.map((_, Z) => (_ + c[Z]) / 2)));
      if (B.z > 1) continue;
      const H = n === "z" ? B.x : z === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || H > f.score) && (f = { a: he, b: se, mid: B, score: H, ends: [W(l), W(c)] });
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
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(w).sort((V, z) => z.right - V.right)[0], T = Math.sign(b[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * e4 / Math.max(k.away, 0.5), E = f.ends.map((V) => V.map((z, W) => W === k.k ? z + T : z)), C = [f.ends[0], E[0], E[1], f.ends[1]].map(u).map((V) => [V.x, V.y]);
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
const e4 = 40, Ar = 14, Bm = 800;
function Gd(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new L();
  for (const m of Gi(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let x = 0; x < g.count; x += Math.ceil(g.count / Bm))
      m.localToWorld(a.fromBufferAttribute(g, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, x) => Math.max(g, Math.min(m, x)), u = l.left + l.width - n.offsetWidth, d = r + Ar <= u ? r + Ar : i - Ar - n.offsetWidth >= l.left ? i - Ar - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = Ki(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function t4(e) {
  const t = new Le();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function n4(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Ki(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const i4 = 4;
function r4(e, t, n, i) {
  const r = [], s = new L(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / Bm);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += o)
      d.localToWorld(s.fromBufferAttribute(f, p)).project(e.camera), r.push(new dt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new n0().setFromPoints(r).getCenter(new dt()), l = new dt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + i4));
}
function o4(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Fm(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const A of [l.handle, l.tag]) A && (A.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: x } = e.free, b = (A, V, z, W) => Ki(e.covers, Math.max(p, Math.min(A, p + g - z)), Math.max(m, Math.min(V, m + x - W)), z, W), w = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? w, k = r4(e, Bl(e, c).meshes, f, v);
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
const ks = ({ scenery: e = !0, explode: t }) => e && !t;
<<<<<<< HEAD
function OS(e) {
=======
function IS(e) {
>>>>>>> origin/main
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = ks(e), [x, b] = I(!1), w = x || !!e.gridfinity, v = F(null), k = F(null), T = F(null), E = F(null), C = F(null), N = F(null), S = F(e);
  S.current = e;
  const A = F(!1), V = F([]), z = F([]), W = F(/* @__PURE__ */ new WeakSet()), he = F([]), se = F(null), B = F(null), H = F(null), _ = F([]), [Z, ie] = I(0), [ze, Re] = I(null), Ut = F([]), mi = F([]), Et = F([]), kt = wt(() => J3(e.sketch), [e.sketch?.id]), on = F(kt);
  on.current = kt;
  const Ht = e.anchors ?? [], sn = e.sizes ?? [];
  O(() => {
    for (const { current: y } of e.covers ?? [])
      !y || W.current.has(y) || !T.current?.watch || (W.current.add(y), T.current.watch(y));
  });
  const cr = [...Ht.map((y) => `${y.key}@${y.point.join(",")}`), ...sn.map((y) => `${y.key}@${y.axis}`)].join("|");
  Ge(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), O(() => {
    T.current?.render();
  }, [cr]), O(() => {
    const y = k.current;
    if (!y) return;
    const D = new Xr();
    D.background = new De(si().stage);
    const R = new Cf(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const U = new fe(), Y = new fe(), [$, X, te, ae] = [new fe(), new fe(), new fe(), new fe()];
    U.add(Y, $, X, te, ae), D.add(U);
    const ce = new Ea(new L(0, 0, -1), Rm), Be = new NM(ce);
    D.add(Be.group);
    const ue = new Cm(D), P = {
      renderer: null,
      scene: D,
      camera: R,
      controls: null,
      plane: ce,
      studio: ue,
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
      trail: ae,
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
      pitch: Ld,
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
      P.renderer = Pm();
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Xe = P.renderer?.domElement ?? null;
    let Kt, Yt;
    const yi = () => {
      ue.furnish(P.renderer), P.render();
    };
    if (P.renderer && Xe) {
      P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, Xe.className = "block h-full w-full";
      const { renderer: pe } = P;
      ue.furnish(pe), Xe.addEventListener("webglcontextrestored", yi), y.appendChild(Xe), P.controls = new R3(R, Xe), Kt = L3(Xe, P.controls, () => {
        E.current = C.current = null;
      }), Yt = z3(y, P.controls, { wake: () => P.render(!0), whole: yg });
    }
    const Ee = () => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      const pe = Yt.push(), me = P.controls.update() || pe;
      me || P.controls.stopMotion(), P.shade && (P.shade = !1, ue.cast(P.renderer, t4(P))), P.renderer.render(D, R);
      const je = S.current.piece;
      je && P.part && P.loaded === P.generation && (P.outline ??= new dM(), P.outline.draw(P.renderer, R, Gi(P.part, je.index), Ct() ? 15593974 : 1185825)), v.current && _3(v.current, R), P.place(), me && P.render(!0);
    };
    P.place = () => {
      const pe = y.getBoundingClientRect();
      P.covers = (S.current.covers ?? []).flatMap(({ current: Qe }) => {
        const Fe = Qe?.getBoundingClientRect();
        return Fe?.width ? [[Fe.left - pe.left, Fe.top - pe.top, Fe.bottom - pe.top]] : [];
      });
      const me = P.part?.children.find((Qe) => Qe.isMesh && !ut(Qe.name));
      let je = null;
      for (const [Qe, Fe] of (S.current.anchors ?? []).entries()) {
        const ee = V.current[Qe];
        if (!ee) continue;
        const We = Fe.asShown ? P.part : me, we = We ? We.localToWorld(new L(...Fe.point)).project(R) : null;
        if (!we || we.z > 1 || !Fe.asShown && (P.explode || P.previewing) || P.loaded !== P.generation) {
          ee.style.visibility = "hidden";
          continue;
        }
        const lt = (we.x + 1) / 2 * P.lastW, ct = P.free.left + P.free.width, Ie = lt > ct - OM;
        ee.toggleAttribute("data-flip", Ie), ee.style.visibility = "visible";
        const _e = (1 - we.y) / 2 * P.lastH;
        if (Fe.asShown && (je = [lt, _e]), Fe.keepVisible) {
          const Xt = lt - (Ie ? ee.offsetWidth : 0), un = Math.max(P.free.left + 10, Math.min(Xt, ct - ee.offsetWidth - 10)), In = P.free.top + P.free.height, On = _e + ee.offsetHeight + 24 < In, pr = Xt === un ? 0 : On ? 20 : -ee.offsetHeight - 10, mr = Math.max(P.free.top + 12, Math.min(_e + pr, In - ee.offsetHeight - 10));
          ee.style.setProperty("--pin-x", `${Xt - un}px`), ee.style.setProperty("--pin-y", `${_e - mr}px`), ee.style.transform = `translate(${un}px, ${mr}px)`;
        } else
          ee.style.transform = `translate(${lt}px, ${_e}px)${Ie ? " translateX(-100%)" : ""}`;
      }
      for (const [Qe, Fe] of (S.current.sizes ?? []).entries()) {
        const ee = z.current[Qe], We = he.current[Qe];
        if (We && (We.style.visibility = "hidden"), !ee) continue;
        const we = !me || !P.localBox || P.explode ? null : JM(me, P.changeBox ?? P.localBox, Fe.axis, R, P.lastW, P.lastH);
        if (!we || we.edge[0] < 0 || we.edge[0] > P.lastW || we.edge[1] < 0 || we.edge[1] > P.lastH) {
          ee.style.visibility = "hidden";
          continue;
        }
        ee.style.visibility = "visible", ee.dataset.dx = String(we.dir[0]), ee.dataset.dy = String(we.dir[1]), ee.dataset.pxMm = String(we.pxPerMm);
        const [lt, ct] = we.out, Ie = ee.offsetWidth / 2, _e = ee.offsetHeight / 2;
        if (Fe.line && We) {
          const [bg, zn, Bn, wg] = we.line, [vg, kg, Mg] = We.querySelectorAll("line");
          for (const [dn, wi, ac] of [[vg, bg, zn], [kg, zn, Bn], [Mg, Bn, wg]])
            dn.setAttribute("x1", String(wi[0])), dn.setAttribute("y1", String(wi[1])), dn.setAttribute("x2", String(ac[0])), dn.setAttribute("y2", String(ac[1]));
          We.querySelectorAll("circle").forEach((dn, wi) => {
            dn.setAttribute("cx", String([zn, Bn][wi][0])), dn.setAttribute("cy", String([zn, Bn][wi][1]));
          }), We.style.visibility = "visible";
          const { left: rc, top: oc, width: Sg, height: Ag } = P.free, sc = Ki(P.covers, Math.max(rc + 4, Math.min((zn[0] + Bn[0]) / 2 - Ie, rc + Sg - 2 * Ie - 4)), Math.max(oc + 4, Math.min((zn[1] + Bn[1]) / 2 - _e, oc + Ag - 2 * _e - 4)), 2 * Ie, 2 * _e);
          ee.style.transform = `translate(${sc[0]}px, ${sc[1]}px)`;
          continue;
        }
        const Xt = ZM + Math.min(lt ? Ie / Math.abs(lt) : 1 / 0, ct ? _e / Math.abs(ct) : 1 / 0), un = we.edge[0] + lt * Xt - Ie, In = we.edge[1] + ct * Xt - _e, { left: On, top: pr, width: mr, height: xg } = P.free, ic = Ki(P.covers, Math.max(On + 4, Math.min(un, On + mr - 2 * Ie - 4)), Math.max(pr + 4, Math.min(In, pr + xg - 2 * _e - 4)), 2 * Ie, 2 * _e);
        ee.style.transform = `translate(${ic[0]}px, ${ic[1]}px)`;
      }
      kM(S.current.rulers ?? [], P.inside ? P.part : null, R, [P.lastW, P.lastH], P.free, typeof S.current.inside == "object" ? S.current.inside?.box ?? null : null, mi.current, Et.current), Gd(P, S.current.piece?.index, B.current), n4(P, H.current), o4(P, S.current.playback, _.current, H.current, je);
      const Ve = [];
      for (const [Qe, Fe] of on.current.entries()) {
        const ee = Ut.current[Qe];
        if (!ee) continue;
        const We = P.sketch?.visible ? P.sketch.localToWorld(Fe.point.clone()).project(R) : null, [we, lt] = [ee.offsetWidth, ee.offsetHeight], ct = We ? (We.x + 1) / 2 * P.lastW - we / 2 : 0, Ie = We ? (1 - We.y) / 2 * P.lastH - lt / 2 : 0, _e = !!We && We.z <= 1 && Ve.every(([Xt, un, In, On]) => ct > In || ct + we < Xt || Ie > On || Ie + lt < un);
        ee.style.visibility = _e ? "visible" : "hidden", _e && (ee.style.transform = `translate(${ct}px, ${Ie}px)`, Ve.push([ct - 4, Ie - 4, ct + we + 4, Ie + lt + 4]));
      }
    }, P.render = (pe) => {
      pe || (P.shade = !0), !(!P.renderer || P.raf) && (P.raf = requestAnimationFrame(Ee));
    };
    const xi = (pe, me) => {
      const je = Math.floor(pe), Ve = Math.floor(me);
      !je || !Ve || je === P.lastW && Ve === P.lastH || (P.lastW = je, P.lastH = Ve, P.renderer?.setSize(je, Ve, !1), bi(!0));
    }, bi = (pe) => {
      const me = S.current.free?.current?.getBoundingClientRect(), je = y.getBoundingClientRect(), Ve = me?.width && me.height ? { left: me.left - je.left, top: me.top - je.top, width: me.width, height: me.height } : { left: 0, top: 0, width: P.lastW, height: P.lastH }, Qe = (S.current.covers ?? []).flatMap(({ current: Fe }) => {
        const ee = Fe?.getBoundingClientRect();
        return ee?.width && ee.height > Ve.height * (P.beside ? 0.28 : 0.34) ? [ee.left - je.left - 16 - Ve.left] : [];
      });
      P.beside = Qe.length > 0, me && (Ve.width = Math.max(Ve.width / 2, Math.min(Ve.width, ...Qe))), me && (y.style.setProperty("--free-left", `${Ve.left}px`), y.style.setProperty("--free-bottom", `${P.lastH - Ve.top - Ve.height}px`)), qM(P, Ve, !!S.current.camera || P.touched || !!P.nudgeRaf || !!P.before, pe || !P.free.width);
    }, ln = new ResizeObserver((pe) => {
      const me = pe[pe.length - 1].contentRect;
      xi(me.width, me.height);
    });
    ln.observe(y), xi(y.clientWidth, y.clientHeight);
    const $e = S.current.free?.current, cn = $e ? new ResizeObserver(() => {
      y.clientWidth === P.lastW && y.clientHeight === P.lastH && bi(!1);
    }) : null;
    $e && cn?.observe($e), P.watch = (pe) => cn?.observe(pe);
    const Zl = P.report = () => {
      P.camTimer = null, P.controls && S.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray()
      });
    }, Ro = () => {
      P.before && (P.before = null, S.current.onTurned?.());
    }, Jl = () => {
      P.render(!0), !(P.quiet || !P.part && !P.sketch) && (P.touched = !0, Re(null), Ro(), P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(Zl, 250));
    };
    P.controls?.addEventListener("change", Jl);
    function yg(pe) {
      if (!P.controls || !(P.part || P.sketch)) return;
      const me = Dn(P), je = me.position.clone().sub(me.target);
      P.controls.stopMotion(), P.quiet = !0, Fi(P), pe && !jl(P) ? rr(P.camera, P.controls, P.box, je) : Wl(P), ga(P), P.quiet = !1, P.touched = !0, Re(null), Ro(), ii(P, me, P.report);
    }
    const ec = () => {
      P.hand = !0, P.nudgeRaf && (cancelAnimationFrame(P.nudgeRaf), P.nudgeRaf = 0, P.quiet = !1, Ro());
    }, tc = () => {
      P.hand = !!P.controls?.hasPointer() || !!Yt?.holds();
    };
    P.controls?.addEventListener("start", ec), P.controls?.addEventListener("end", tc);
    const nc = new MutationObserver(() => {
      D.background = new De(si().stage), P.plate && mn(P, P.plateSize), P.sketch && Z3(P.sketch), Gr(P, P.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), ue.tint(), P.render();
    });
    return nc.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      nc.disconnect(), ln.disconnect(), cn?.disconnect(), P.freeRaf && cancelAnimationFrame(P.freeRaf), P.outline?.dispose(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), Zl()), P.generation++, P.targetGeneration++;
      for (const pe of [P.rims, P.ruler, P.picks, P.hover, P.trail]) ye(pe);
      P.controls?.removeEventListener("change", Jl), P.controls?.removeEventListener("start", ec), P.controls?.removeEventListener("end", tc), Kt?.(), Yt?.leave(), P.controls?.dispose(), Be.dispose(), ue.dispose(), ya(P);
      for (const pe of Y.children) ye(pe);
      Ci(P), qr(P), P.part && ye(P.part), P.sketch && ye(P.sketch), P.change && ye(P.change), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && ye(P.plate), Xe?.removeEventListener("webglcontextrestored", yi), P.renderer && Nm(P.renderer), delete y.__nurbViewer, T.current = null;
    };
  }, []), O(() => {
    const y = T.current;
    if (!y || !y.controls) return;
    const D = ++y.generation;
    Ci(y);
    const R = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), ye(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      Bd(y), R(), ki(y, null), qt(y, null), y.pieces = 0, S.current.onPieces?.([]), mn(y, S.current.bed), jd(y), y.cut.detach(), Mi(y, [], null, null), xn(y, S.current.section);
      return;
    }
    const U = new lc();
    (e.comparison ? U.parseAsync(Uint8Array.from(atob(e.comparison.glb), ($) => $.charCodeAt(0)).buffer, "") : U.loadAsync(t)).then(($) => {
      if (D !== y.generation) {
        ye($.scene);
        return;
      }
      const X = Ik($.scene, y.plane, Oe);
      if (y.loaded = D, y.loadedUrl = t ?? void 0, !X.children.length) {
        R(), ye(X), y.cut.detach(), Mi(y, [], null, null), xn(y, S.current.section);
        return;
      }
      Bd(y);
      const te = y.part;
      te && y.ghost && te.remove(y.ghost), y.ghost && X.add(y.ghost), ws(X, ks(S.current)), S.current.comparison && Hd(X, S.current.comparison.layer), y.hardware = S.current.hardware ?? !0, S.current.seeThrough && cs(X, !0), y.root.add(X, y.rims), y.part = X, y.localBox = QM(X), ki(y, null), qt(y, null);
      const ae = Wk(X);
      y.pieces = ae.length, vs(y, X, S.current.hiddenPieces ?? []), $d(y, S.current.camera), ms(y, S.current.explode ?? 0, S.current.up), y.posed = "", gs(y, S.current.playback, { ...S.current, section: null }), Gr(y, S.current.playback, S.current.trail), S.current.onPieces?.(ae), ie((P) => P + 1), mn(y, S.current.bed), Ud(y, S.current.purge, A), N.current = S.current.camera ?? null, ki(y, S.current.change), y.cut.detach(), xn(y, S.current.section), bs(y, S.current), Mi(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const ce = y.sketch;
      ys(y, S.current.sketch, null);
      const Be = te && ce ? new fe().add(te, ce) : te ?? ce;
      Be && (y.root.add(Be), xs(y, Be, X, !!S.current.instantSwap));
      const { inside: ue } = S.current;
      ue && ue !== "soon" ? Wd(y, ue) : qr(y), S.current.follow && (Od(y, !0), zd(y, S.current.follow, S.current.onTurned)), y.render();
    }).catch(($) => {
      if (D !== y.generation) return;
      ki(y, S.current.change), S.current.comparison?.failed();
      const X = y.sketch;
      ys(y, S.current.sketch, null), xs(y, X, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, $);
    });
  }, [t, e.comparison?.glb]), O(() => {
    const y = T.current;
    !y || !e.comparison || (Hd(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), O(() => {
    const y = T.current;
    if (!y) return;
    const { sketch: D } = S.current;
    if (t && y.loaded !== y.generation || !D && !y.sketch) return;
    Ci(y);
    const R = y.sketch;
    ys(y, D, S.current.camera), y.part || mn(y, S.current.bed), xs(y, R, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const ur = JSON.stringify(e.change ?? null);
  O(() => {
    const y = T.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (ki(y, e.change), y.render());
  }, [ur]);
  const pt = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const y = T.current;
    if (!y || !y.controls) return;
    const D = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new lc().loadAsync(n).then((R) => {
      if (D !== y.targetGeneration) {
        ye(R.scene);
        return;
      }
      const U = $M(R.scene);
      if (!U) return;
      U.attributes.normal || U.computeVertexNormals();
      const Y = new re(
        U,
        new Pn({
          color: Oe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Pt,
          clippingPlanes: [y.plane]
        })
      );
      Y.name = "target";
      const $ = pt.split(",").map(Number);
      Y.position.set($[0], $[1], $[2]), y.ghost = Y, y.part?.add(Y), y.render();
    }).catch(() => {
    });
  }, [n, pt]), Ge(() => {
    const y = T.current;
    y && bs(y, S.current);
  }, [t, e.holes, e.activeSize]), Ge(() => {
    E.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Vn = e.follow?.id;
  Ge(() => {
    const y = T.current;
    y && Od(y, !!Vn);
  }, [Vn]);
  const Fn = F(e.posedBy);
  Ge(() => {
    const y = T.current;
    if (!y) return;
    const D = y.loadedUrl === t ? e.playback : void 0, R = Fn.current !== e.posedBy;
    R && !Fn.current && (y.recut = y.cut.keep()), R && !e.posedBy && (y.recut?.(), y.recut = null), Fn.current = e.posedBy, gs(y, D, R ? { ...S.current, section: null } : S.current), Gr(y, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Ge(() => {
    const y = T.current;
    y && Im(y, e.measurement);
  }, [e.measurement]), Ge(() => {
    const y = T.current;
    y && Om(y, e.selected);
  }, [e.selected]), O(() => {
    const y = T.current;
    y && !e.measuring && yn(y, null);
  }, [e.measuring]), O(() => {
    const y = T.current;
    !y || y.loaded !== y.generation || Mi(y, r ?? [], s, o);
  }, [r, s, o]), O(() => {
    const y = T.current;
    y && (ws(y.part, g), y.render());
  }, [g]), O(() => T.current?.render(!0), [e.motionHandles]), O(() => {
    const y = T.current;
    y && (y.hardware = e.hardware ?? !0, pi(y), y.render());
  }, [e.hardware]), O(() => {
    const y = T.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.openFloor = !!e.openFloor, y.keptClear = e.keptClear, y.tower = e.tower, y.floorGrid || ya(y), mn(y, a), jd(y), y.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const dr = !!e.seeThrough;
  O(() => {
    const y = T.current;
    y?.part && (Ci(y), cs(y.part, dr), y.render());
  }, [dr]);
  const fr = typeof e.inside == "string" ? e.inside : e.inside?.id;
  O(() => {
    const y = T.current;
    if (!y || t && y.loaded !== y.generation) return;
    const { inside: D } = S.current;
    if (D && D !== "soon") return Wd(y, D);
    if (!(!y.controls || !y.inside && !y.outside)) {
      if (qr(y), y.part && (cs(y.part, !!S.current.seeThrough), vs(y, y.part, S.current.hiddenPieces ?? []), ws(y.part, ks(S.current))), y.outside && !D) {
        const R = Dn(y);
        y.quiet = !0, y.camera.position.copy(y.outside.position), y.controls.target.copy(y.outside.target), y.controls.update(), y.quiet = !1, y.outside = null, ii(y, R);
      }
      y.render();
    }
  }, [fr]);
  const Gt = F(d);
  O(() => {
    const y = T.current, D = Gt.current;
    Gt.current = d, !(!y || d === void 0 || d === D || y.before) && KM(y);
  }, [d]), O(() => {
    const y = T.current;
    y && Ud(y, f, A);
  }, [f, a?.[0], a?.[1]]), O(() => {
    let y = null;
    const D = () => {
      b(!0), y && clearTimeout(y), y = setTimeout(() => b(!1), RM);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), y && clearTimeout(y);
    };
  }, []), O(() => {
    const y = T.current;
    y && (y.pitch = w ? LM : Ld, mn(y, S.current.bed), y.render());
  }, [w]);
  const Gl = (l ?? [0, 0, 1]).join(",");
  O(() => {
    const y = T.current;
    if (!y) return;
    const D = new L(...Gl.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(D, new L(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && ($d(y, S.current.camera), ms(y, y.explode, S.current.up), mn(y, S.current.bed), xn(y, S.current.section), bs(y, S.current), Mi(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), y.render();
  }, [Gl]), O(() => {
    const y = T.current;
    if (y) {
      y.measured.length && y.explode !== (p ?? 0) && S.current.onMeasure?.(null), ms(y, p ?? 0, S.current.up), !p && y.loadedUrl === t && gs(y, S.current.playback, { ...S.current, section: null });
      for (const D of y.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), O(() => {
    const y = T.current;
    y && xn(y, c);
  }, [c]);
  const Lo = e.screen ? JSON.stringify(e.screen) : null;
  O(() => {
    const y = T.current, D = Lo && y?.part ? uM(y.part, JSON.parse(Lo)) : null;
    if (!(!y || !D))
      return y.render(!0), () => {
        D(), T.current === y && y.render(!0);
      };
  }, [Lo, Z]);
  const an = e.flow ?? null;
  O(() => {
    const y = T.current, D = an && y?.part ? sM(y.part, an) : null;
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
  const hg = (e.hiddenPieces ?? []).join(",");
  O(() => {
    const y = T.current;
    y?.part && (vs(y, y.part, S.current.hiddenPieces ?? []), xn(y, S.current.section));
  }, [hg]), O(() => {
    const y = T.current;
    y && zd(y, S.current.follow, S.current.onTurned);
  }, [Vn]), Ge(() => {
    const y = T.current;
    y && (Gd(y, e.piece?.index, B.current), y.render());
  }, [e.piece]);
  const ql = !!e.onPick || !!e.measuring;
  O(() => {
    const y = T.current;
    y && ql && qt(y, null);
  }, [ql]), O(() => {
    const y = T.current;
    if (!y || !(y.part || y.sketch) || !u || BM(u, N.current) || (N.current = u, y.before)) return;
    y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const D = zl(y, u, y.box);
    y.quiet = !1, D && y.render();
  }, [u]);
  function pg(y) {
    const D = T.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Fi(D), y === "home")
        zm(D);
      else {
        const R = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(R).add(D.controls.target), D.controls.update();
      }
      ga(D);
    }
  }
  function mg(y) {
    const D = T.current;
    if (!D?.controls || !D.part) return;
    const R = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Fi(D);
    const { position: U, target: Y } = Lm(y, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(U), D.controls.target.copy(Y), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, S.current.onTurned?.()), ii(D, R, () => {
      Re(y.name), D.report();
    }), D.render(!0);
  }
  function Kl() {
    const y = T.current;
    y?.before && (y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !1, y.before = null, S.current.onTurned?.());
  }
  const gi = (y, D) => {
    const R = k.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const U = new t0();
    return U.setFromCamera(
      new dt((y.clientX - R.left) / R.width * 2 - 1, -((y.clientY - R.top) / R.height) * 2 + 1),
      D.camera
    ), U;
  };
  function hr(y, D, R, U = !1, Y = R) {
    const $ = (y.part?.children ?? []).filter((P) => P.isMesh && P.visible), X = (P) => !y.cut.on || y.plane.distanceToPoint(P.point) >= 0, te = D.intersectObjects($.filter((P) => !ut(P.name)), !1).find(X), ae = Y ? D.intersectObjects($.filter((P) => P.name === "context"), !1).find(X) : void 0, ce = ae && (!te || ae.distance < te.distance) ? ae : te, Be = (P) => 2 * Math.tan(Ae.degToRad(y.camera.fov / 2)) * P / (y.free.height || y.lastH || 1);
    if (y.part && !y.cut.on) {
      const P = g3(D.ray.clone().applyMatrix4(y.part.matrixWorld.clone().invert()), $.filter((Kt) => !ut(Kt.name)));
      if (P && (!ce || ce.distance > P.far && P.found.feature.across < Be(P.far) * 40)) return P.found;
    }
    if (!ce?.face || ce.faceIndex == null) return null;
    const ue = Be(y.camera.position.distanceTo(ce.point));
    return qi(ce.object, ce.faceIndex, ce.object.worldToLocal(ce.point.clone()), ce.face.normal, R ? ue * (U ? 14 : 7) : 0, ce === te ? "part" : "object");
  }
  function Yl(y, D, R) {
    const U = R ?? hr(y, D, !1, !1, !0);
    if (!U) return null;
    const Y = U.feature.on === "object" || ["spot", "curved"].includes(U.feature.kind), $ = Y ? m3(U) : U, X = Y ? [$] : y3($, y.part.children.filter((ae) => ae.isMesh && !ut(ae.name))), te = `${$.mesh.uuid}:${$.shape.slice(0, 9).join()}`;
    return y.chosen = { id: te, found: X }, { ...$.feature, id: te, count: X.length };
  }
  function gg(y, D, R) {
    if (hr(y, D, !1)?.feature.kind === "hole") return null;
    const U = (y.part?.children ?? []).filter((te) => te.isMesh && te.visible && !ut(te.name)), Y = (y.part?.children ?? []).filter((te) => te.isMesh && te.visible && te.name === "context"), $ = D.intersectObjects([...U, ...Y], !1).find((te) => !y.cut.on || y.plane.distanceToPoint(te.point) >= 0);
    if (!$?.face || $.faceIndex == null || $.object.name === "context") return null;
    const X = 2 * Math.tan(Ae.degToRad(y.camera.fov / 2)) * y.camera.position.distanceTo($.point) / (y.free.height || y.lastH || 1);
    return P3(U, $.object, $.faceIndex, $.object.worldToLocal($.point.clone()), $.face.normal, X * (R ? 14 : 7));
  }
  function Xl(y, D) {
    const R = (y.part?.children ?? []).filter(($) => $.isMesh && $.visible && !ut($.name)), U = D.intersectObjects(R, !1)[0];
    if (!U?.face) return;
    const Y = U.object.userData.piece?.index;
    return E3(R.filter(($) => $.userData.piece?.index === Y), {
      mesh: U.object,
      point: U.object.worldToLocal(U.point.clone()),
      normal: U.face.normal
    });
  }
  function Ql(y, D) {
    const R = S.current.playback;
    if (!R || !D || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const U = D.intersectObjects(y.part.children.filter((X) => X.visible && X.isMesh), !1).find((X) => !y.cut.on || y.plane.distanceToPoint(X.point) >= 0), Y = U?.object.userData.piece;
    if (!U || !Y) return;
    const $ = R.tracks.findIndex((X) => X.pieces.includes(Y.index));
    if ($ >= 0) return { index: $, piece: Y, point: U.point };
  }
  const qt = (y, D, R, U = "") => {
    const Y = se.current, $ = k.current?.getBoundingClientRect();
    if (Y && $ && D && R) {
      Y.textContent = it(D) + U;
      const X = Math.min(R.clientX - $.left + 14, $.width - Y.offsetWidth - 8), te = Math.min(R.clientY - $.top + 14, $.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${X}px, ${te}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = D ? "pointer" : ""), !(D === y.lit || !y.part) && (y.lit = D, Xk(y.part, D), y.render(!0));
  };
  return /* @__PURE__ */ M(
    "div",
    {
      ref: k,
      className: G("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (y) => {
        const D = T.current, R = S.current.playback;
        if (E.current = null, C.current = y.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !C.current || !R || !D?.part || y.target !== D.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const U = Ql(D, gi(y, D));
        if (!U) return;
        D.controls?.stopMotion();
        const Y = R.tracks[U.index], { width: $, height: X } = y.currentTarget.getBoundingClientRect();
        E.current = {
          id: y.pointerId,
          origin: new dt(y.clientX, y.clientY),
          index: U.index,
          active: !1,
          start: Y === R.track ? R.frame : Y.positions.indexOf(Y.at),
          path: l3(Y, U.piece.index, U.point, D.part, D.camera, $, X)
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
          const ae = new dt(y.clientX, y.clientY).sub(R.origin);
          if (!R.active) {
            if (ae.length() <= 5) return y.stopPropagation();
            if (C.current = null, D && qt(D, null), Math.abs(ae.cross(R.path)) > Math.abs(ae.dot(R.path))) {
              E.current = null;
              return;
            }
            R.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const ce = $.tracks[R.index], Be = ce.positions.length - 1, ue = Math.round(ae.dot(R.path) / R.path.lengthSq() * Be);
          Kl(), $.seek(ce, Math.max(0, Math.min(Be, R.start + ue)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!D?.part || y.buttons || y.target !== D.renderer?.domElement) return;
          const ae = gi(y, D);
          return yn(D, ae && Xl(D, ae) || null);
        }
        if (S.current.measuring) {
          if (!D?.part || y.buttons || y.target !== D.renderer?.domElement) return;
          const ae = gi(y, D);
          return yn(D, ae && hr(D, ae, !0));
        }
        if (!D?.part || !D.pieces || !U && !$ || Y || y.buttons) return;
        const X = gi(y, D), te = Ql(D, X);
        te ? (qt(D, te.piece.part || null, y, " · Drag to move"), y.currentTarget.style.cursor = "grab") : qt(D, X && U && ad(D.part, X, D.plane, D.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = T.current;
        y && (qt(y, null), yn(y, null));
      },
      onPointerUp: (y) => {
        E.current && (y.currentTarget.style.cursor = ""), E.current = null;
        const D = C.current;
        C.current = null;
        const R = T.current, { onHighlight: U, onPick: Y, onPiece: $, measuring: X, onMeasure: te, onSelect: ae, onSide: ce, onHand: Be } = S.current;
        if (!D || !R || !U && !Y && !$ && !X && !ae && !ce || Math.hypot(y.clientX - D[0], y.clientY - D[1]) > 5) return;
        const ue = gi(y, R);
        if (!ue) return;
        if (ce) {
          if (y.button !== 0 || R.loaded !== R.generation) return;
          const Ee = Xl(R, ue);
          return Ee === void 0 ? void 0 : (yn(R, null), ce(Ee && { normal: Ee.feature.normal, piece: Ee.feature.piece }));
        }
        if (X) {
          if (y.button !== 0 || R.loaded !== R.generation) return;
          const Ee = hr(R, ue, !0, y.pointerType === "touch");
          if (!Ee) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], Ee] : [Ee], yn(R, null), te?.(M3(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (Y) {
          if (y.button !== 0 || R.loaded !== R.generation) return;
          const Ee = (R.part?.children ?? []).filter(($e) => $e.isMesh && $e.visible), xi = ($e) => !R.cut.on || R.plane.distanceToPoint($e.point) >= 0, bi = ue.intersectObjects(Ee.filter(($e) => !ut($e.name)), !1).find(xi), ln = bi ?? ue.intersectObjects(Ee.filter(($e) => $e.name === "context"), !1).find(xi);
          if (ln?.face) {
            const $e = ln.object.worldToLocal(ln.point.clone()), cn = ln.face.normal;
            Y({ point: [$e.x, $e.y, $e.z], normal: [cn.x, cn.y, cn.z], on: bi ? "part" : "object" });
          }
          return;
        }
        const P = R.marks.visible ? ue.intersectObjects(R.glows, !1).find((Ee) => !R.cut.on || R.plane.distanceToPoint(Ee.point) >= 0) : void 0, Xe = y.shiftKey;
        if (P && !Xe) {
          U?.(P.object.userData.finding);
          return;
        }
        const Kt = $ && R.part ? ad(R.part, ue, R.plane, R.cut.on) : null, Yt = Be && y.button === 0 && R.loaded === R.generation ? gg(R, ue, y.pointerType === "touch") : null;
        Be?.(!Xe && Yt?.spot || null, Kt);
        const yi = Yt?.spot.kind === "round" ? Yt.found : void 0;
        if (Kt && $ && !Xe) {
          qt(R, null), $(Kt, R.loaded === R.generation ? Yl(R, ue, yi) : null);
          return;
        }
        if ($?.(null), ae && y.button === 0 && R.loaded === R.generation) {
          const Ee = Yl(R, ue, yi);
          (Ee || !Xe) && ae(Ee, Xe);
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
          mi.current[D] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, y.key)) }) : null,
        e.rulers?.map((y, D) => /* @__PURE__ */ h("div", { ref: (R) => {
          Et.current[D] = R;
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
        kt.map(({ text: y }, D) => /* @__PURE__ */ h(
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
          f3,
          {
            ref: (R) => {
              _.current[D] = R;
            },
            track: y,
            frame: y === e.playback.track ? e.playback.frame : y.positions.indexOf(y.at),
            path: () => T.current ? Fm(T.current, y) : [],
            onSeek: (R) => {
              Kl(), S.current.playback?.seek(y, R, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          EM,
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
            ref: se,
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
                G3,
                {
                  cube: v,
                  snap: pg,
                  views: e.views,
                  at: ze,
                  onView: mg,
                  onSave: e.onSaveView && t ? async (y) => {
                    const D = T.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(DM(y, D.part, D.camera, D.controls.target)), Re(y));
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
const xe = (e) => new L(e[0], e[1], e[2]);
function $m(e, t, n, i) {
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
const Mn = $m(0.65, 0, 0.35, 1), Pi = $m(0.23, 1, 0.32, 1), Ms = (e) => e, de = (e, t, n) => Ae.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class qd {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = xe(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: xe(o), turn: a ? new xt().setFromAxisAngle(xe(a).normalize(), a[3]) : new xt(), give: l ?? 0 }));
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
    const [o, a] = [n[Math.max(s - 1, 0)], n[s]], l = s ? de(t, i[s - 1], i[s]) : 1, c = o.off.clone().lerp(a.off, l), u = o.turn.clone().slerp(a.turn, l);
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Ae.lerp(o.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. */
  plan(t) {
    const n = [];
    let i = 0;
    const r = (f, p, m, g = Mn) => {
      n.push({ t0: i, t1: i += m, from: f, to: p, ease: g });
    }, s = (f) => Ae.clamp(0.55 + 0.9 * f / t, 0.55, 1.35), { kind: o, held: a, threaded: l } = this.part, { rows: c, at: u, stops: d } = this;
    for (let f = 1; f < d.length; f++) {
      const [p, m] = [d[f - 1], d[f]];
      f > 1 && (i += 0.14);
      const g = Math.max(p, m - Math.max(a ?? 0, 0.03 * t));
      if (f < d.length - 1) r(p, m, s(m - p));
      else if (o === "screw")
        r(p, g, 0.4), i += 0.04, r(g, m, 1.3, Ms);
      else if (o === "thread") {
        const x = Math.max(p, m - (l ?? 0));
        r(p, x, 0.7), i += 0.08, r(x, m, 1.6);
      } else if (o === "heat")
        r(p, g, 0.5), i += 0.2, r(g, m, 1.3, Ms);
      else if (o === "snap" && c.some((x) => x.give)) {
        const x = c.flatMap((v, k) => v.give ? [k] : []), [b, w] = [Math.max(p, u[Math.max(x[0] - 1, 0)]), u[Math.min(x[x.length - 1] + 1, u.length - 1)]];
        r(p, b, s(b - p)), i += 0.1, r(b, w, 0.75, Ms), r(w, m, 0.16, Pi);
      } else o === "press" ? (r(p, g, s(g - p)), i += 0.14, r(g, m, 0.45)) : r(p, m, s(m - p));
    }
    return { legs: n, seconds: i || (o === "there" ? 0.9 : 0.5) };
  }
}
function s4(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Ae.lerp(r.from, r.to, r.ease(de(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const a4 = (e) => {
  const [t, n] = [xe(e.along), xe(e.out)];
  return { ...e, at: xe(e.at), along: t, out: n, side: new L().crossVectors(t, n) };
};
function l4(e, t, n) {
  const i = new L();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [s, o] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -o);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, s * Ae.clamp(1 - o / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(o) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (o >= r.long * 1.5) continue;
      {
        const u = Ae.clamp(o / r.long, 0, 1);
        c = u * u * (3 - u) / 2 + 1.5 * Math.max(o / r.long - 1, 0);
      }
    }
    e.addScaledVector(r.out, -c * s);
  }
  return e;
}
function c4(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: s }) => xe(s[0]).add(xe(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(xe(s[0]).distanceTo(xe(s[1])) / 2, 1e-6), r = Math.acos(Ae.clamp(xe(e.toward).normalize().dot(xe(t.toward).normalize()), -1, 1));
  return Ae.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
<<<<<<< HEAD
const u4 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), d4 = 4, xa = ["screw", "heat"];
=======
const c4 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), u4 = 4, d4 = ["screw", "heat"];
>>>>>>> origin/main
function f4(e, t) {
  const n = e.looks.flatMap((u, d) => {
    const f = e.parts.filter(({ part: p }) => p.group === d).map((p) => ({ ...p, box: u.box }));
    return f.length ? [{ look: u, items: f }] : [];
<<<<<<< HEAD
  }), i = ({ look: u }) => xe(u.toward).normalize(), r = (u, d) => u.items[0].part.kind === d.items[0].part.kind && u.items[0].part.name === d.items[0].part.name && u.look.over === d.look.over, s = (u) => {
=======
  }), i = ({ look: u }) => Me(u.toward).normalize(), r = (u, d) => u.items[0].part.kind === d.items[0].part.kind && u.items[0].part.name === d.items[0].part.name && u.look.over === d.look.over, s = (u) => {
>>>>>>> origin/main
    const d = u.map((m) => u.filter((g) => i(m).dot(i(g)) > 0.9).length), { look: f } = u[d.indexOf(Math.max(...d))], p = (m, g) => [0, 1, 2].map((x) => g(...u.map((b) => b.look.box[m][x])));
    return { look: { ...f, box: [p(0, Math.min), p(1, Math.max)], pale: [...new Set(u.flatMap((m) => m.look.pale ?? []))] }, items: u.flatMap(({ items: m }) => m) };
  }, o = [];
  for (let u = 0; u < n.length; ) {
    let d = u + 1;
    for (; d < n.length && r(n[u], n[d]); ) d++;
<<<<<<< HEAD
    if (d - u <= d4) for (d = u + 1; d < n.length && r(n[u], n[d]) && i(n[u]).dot(i(n[d])) > 0.9; ) d++;
    o.push(d - u > 1 ? s(n.slice(u, d)) : n[u]), u = d;
  }
  if (!t) return o;
  const a = o.filter(({ items: u }) => u.every(({ part: d }) => xa.includes(d.kind))), l = o[o.indexOf(a[0]) - 1];
=======
    if (d - u <= u4) for (d = u + 1; d < n.length && r(n[u], n[d]) && i(n[u]).dot(i(n[d])) > 0.9; ) d++;
    o.push(d - u > 1 ? s(n.slice(u, d)) : n[u]), u = d;
  }
  if (!t) return o;
  const a = o.filter(({ items: u }) => u.every(({ part: d }) => d4.includes(d.kind))), l = o[o.indexOf(a[0]) - 1];
>>>>>>> origin/main
  if (!a.length || a.length < 2 && (!l || l.look.over === a[0].look.over)) return o;
  const c = a.filter((u) => !l || u.look.over === l.look.over).sort((u, d) => d.items.length - u.items.length)[0];
  return c ? o.flatMap((u) => u === c ? [{ look: u.look, items: [...u.items, ...a.filter((d) => d !== c).flatMap(({ items: d }) => d)] }] : a.includes(u) ? [] : [u]) : o.flatMap((u) => u === l ? [{ look: u.look, items: [...u.items, ...a.flatMap(({ items: d }) => d.map((f) => ({ ...f, later: !0 })))] }] : a.includes(u) ? [] : [u]);
}
<<<<<<< HEAD
const ba = 0.7, jm = 0.3;
=======
const xa = 0.7, $m = 0.3;
>>>>>>> origin/main
function h4(e, t, n, i, r = !1) {
  let s = 0;
  const o = [];
  return f4(e, r).forEach(({ look: a, items: l }, c) => {
<<<<<<< HEAD
    const u = s, d = c4(n, a);
=======
    const u = s, d = l4(n, a);
>>>>>>> origin/main
    n = a;
    const f = l.some(({ part: k }) => k.glue?.length) ? [u + d * 0.8, u + d * 0.8 + 0.6] : null, p = f ? f[1] + (i ? 0.2 : 1.2) : u + d + (i ? 0.2 : 0.5), m = new Set(l.filter(({ later: k }) => !k).map(({ part: k }) => k.group)).size > 1, x = m || l.length > 1 && ["screw", "heat", "press"].includes(l[0].part.kind) && !(e.first && c === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / l.length) : 0, b = [];
    let w = 0;
    const v = l.map(({ part: k, way: T, box: E, later: C }, N) => {
<<<<<<< HEAD
      const { legs: S, seconds: A } = T.plan(t), V = Math.max(p + N * (C ? 0.04 : x), C ? w + 0.1 : 0, ...b.filter((z) => z.group !== k.group && !u4(z.box, E)).map(({ end: z }) => z));
      return b.push({ box: E, group: k.group, end: V + A }), C || (w = Math.max(w, V + A)), { part: k, way: T, legs: S, shown: Math.max(u + d * (e.first && c === 0 ? 0.4 : 0.7) + N * Math.min(x, 0.06), m || C ? V - 0.4 : 0), start: V, end: V + A };
    });
    s = Math.max(...v.map(({ end: k }) => k)) + (i ? 0.1 : 0.3), o.push({ look: a, from: u, until: s, travel: d, items: v, glue: f });
  }), { phases: o, seconds: s + (i ? 0.1 : ba + jm) };
}
const Tr = Math.tan(Ae.degToRad(12)), p4 = Math.tan(Ae.degToRad(0.75)), Kd = 0.3, Yd = 0.45, Xd = 2.2, m4 = 0.5, [wa, va, g4] = [1.1, 4.2, 39], y4 = 1.6, x4 = [0.589, -0.631, 0.505], { lerp: Gn, clamp: Ni } = Ae;
=======
      const { legs: S, seconds: A } = T.plan(t), V = Math.max(p + N * (C ? 0.04 : x), C ? w + 0.1 : 0, ...b.filter((z) => z.group !== k.group && !c4(z.box, E)).map(({ end: z }) => z));
      return b.push({ box: E, group: k.group, end: V + A }), C || (w = Math.max(w, V + A)), { part: k, way: T, legs: S, shown: Math.max(u + d * (e.first && c === 0 ? 0.4 : 0.7) + N * Math.min(x, 0.06), m || C ? V - 0.4 : 0), start: V, end: V + A };
    });
    s = Math.max(...v.map(({ end: k }) => k)) + (i ? 0.1 : 0.3), o.push({ look: a, from: u, until: s, travel: d, items: v, glue: f });
  }), { phases: o, seconds: s + (i ? 0.1 : xa + $m) };
}
const Tr = Math.tan(Ae.degToRad(12)), p4 = Math.tan(Ae.degToRad(0.75)), qd = 0.3, Kd = 0.45, Yd = 2.2, m4 = 0.5, [ba, wa, g4] = [1.1, 4.2, 39], y4 = 1.6, x4 = [0.589, -0.631, 0.505], { lerp: Hn, clamp: Ni } = Ae;
>>>>>>> origin/main
function Cr(e, t, n, i = 0) {
  const r = new xt().slerpQuaternions(new xt(), new xt().setFromUnitVectors(e.dir, t.dir), n), s = (c) => Gn(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = Ni(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: Gn(e.over, t.over, n),
    low: Gn(e.low, t.low, n),
    lens: Gn(e.lens, t.lens, n),
    scale: Math.exp(Gn(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function b4(e) {
<<<<<<< HEAD
  const t = () => e.film.map((a) => e.timeline(a, !0).seconds), n = (a) => a.reduce((l, c) => l + c, 0) / (g4 - wa - va);
  n(t()) > y4 && e.shorten();
  const i = t(), r = Math.max(1.15, n(i));
  let s = wa;
=======
  const t = () => e.film.map((a) => e.timeline(a, !0).seconds), n = (a) => a.reduce((l, c) => l + c, 0) / (g4 - ba - wa);
  n(t()) > y4 && e.shorten();
  const i = t(), r = Math.max(1.15, n(i));
  let s = ba;
>>>>>>> origin/main
  const o = i.map((a) => {
    const l = s;
    return s += a / r, l;
  });
<<<<<<< HEAD
  return { rate: r, marks: o, end: s, seconds: s + va };
}
class zS {
=======
  return { rate: r, marks: o, end: s, seconds: s + wa };
}
class OS {
>>>>>>> origin/main
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new Xr(), this.lens = new Cf(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.onLost = () => this.heard.lost(), this.frame = (a) => {
      this.raf = 0;
      const l = this.last ? Math.min((a - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = a, this.advance(l)) {
        const f = performance.now();
        this.draw(), this.spent.push(performance.now() - f), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: c, paused: u, mode: d } = this.state;
      d !== "off" && !this.raf && (c && !u || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
<<<<<<< HEAD
    }, this.film = b4(i), this.renderer = Pm(), this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), this.renderer.setClearColor(0, 0);
=======
    }, this.film = b4(i), this.renderer = Cm(), this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), this.renderer.setClearColor(0, 0);
>>>>>>> origin/main
    const s = this.renderer.domElement;
    s.className = "block h-full w-full", s.addEventListener("webglcontextlost", this.onLost), t.appendChild(s), t.__nurbSteps = this, this.studio = new Cm(this.scene), this.studio.furnish(this.renderer), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const o = i.told.whole;
    this.studio.cast(this.renderer, new Le(new L(-o / 2, -o / 2, 0), new L(o / 2, o / 2, o * 0.8))), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
      this.studio.tint(), this.wake(!0);
    }), this.theme.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.setClearColor(0, 1), Nm(this.renderer);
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
    this.at = Ni(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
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
    const o = Ni(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? Kd : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < Yd ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
<<<<<<< HEAD
    return this.t += t * (o === "step" && a > 1 ? m4 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : Xd) && this.say({ playing: !1, seen: a + 1 }), !0;
=======
    return this.t += t * (o === "step" && a > 1 ? m4 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : Yd) && this.say({ playing: !1, seen: a + 1 }), !0;
>>>>>>> origin/main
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
    const s = this.live(), o = Array.from({ length: 8 }, (g, x) => this.onTable(new L(n[x & 1][0], n[x >> 1 & 1][1], n[x >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, x) => g.add(x), new L()).multiplyScalar(1 / 8), l = xe(t).normalize(), c = new L(-l.y, l.x, 0).normalize(), u = new L().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [Tr * s.width / d, Tr * s.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of o)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * Tr / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: x4, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: xe(t.toward).normalize(), at: this.onTable(xe(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = Mn(de(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(c.look, this.thing.stood(t, a, c));
      s = u < 1 ? Cr(o, d, u, l) : d, o = d;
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
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Cr(this.from, n.to, Mn(de(n.t, 0, Yd)));
    const s = (o) => ({ all: new Set(t.after(o)), fresh: new Set(o.parts.flatMap(({ part: a }) => a.objects)) });
    if (i.mode === "film") {
      const { marks: o, rate: a, end: l } = this.film, c = this.beatAt(this.at), u = t.film, d = (p, m) => ({ ...p, dir: p.dir.clone().applyAxisAngle(new L(0, 0, 1), m) });
      if (c < 0 || c >= u.length) {
        const p = c < 0 ? 99 : this.at - l;
        return r && t.finish(p), this.there = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), own: !0 }, c < 0 ? d(this.whole(), (1 - this.at / wa) * -0.25) : d(Cr(this.lastOf(u[c - 1]), this.whole(), Mn(de(p, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(p / va, 1) * Math.PI)));
      }
      const f = (this.at - o[c]) * a;
      return r && t.pose(u[c], f, !0, 0, c ? s(u[c - 1]) : { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), own: !0 }), this.there = s(u[c]), this.through(u[c], f, !0, c ? this.lastOf(u[c - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / Kd : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? Xd : this.t), this.there = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), own: !0 }, this.from ? Cr(this.from, this.whole(), Mn(de(this.t, 0, 1.1))) : this.whole());
  }
  draw() {
    const { renderer: t, lens: n, hand: i, host: r, thing: s } = this, [o, a] = [r.clientWidth, r.clientHeight];
    if (!o || !a) return;
    (this.size.w !== o || this.size.h !== a) && (this.size = { w: o, h: a }, t.setSize(o, a, !1));
    const l = this.eye = this.set(), c = Math.sin(l.over * Math.PI) * s.told.whole * 0.22, { middle: u } = s;
    s.root.matrix.makeTranslation(-u.x, -u.y, -u.z), s.root.matrix.premultiply(new et().makeRotationX(l.over * Math.PI)).premultiply(new et().makeTranslation(0, 0, u.z - l.low + c)), s.root.matrixWorldNeedsUpdate = !0;
    const d = Math.asin(Ni(l.dir.z, -1, 1)), f = i.pitch ? Ni(d + i.pitch, -1.5, 1.5) : d;
    i.pitch && (i.pitch = f - d);
<<<<<<< HEAD
    const p = Math.atan2(l.dir.y, l.dir.x) + i.yaw, m = new L(Math.cos(f) * Math.cos(p), Math.cos(f) * Math.sin(p), Math.sin(f)), g = Gn(p4, Tr, l.lens), x = l.scale * a / (2 * g), b = s.told.whole;
=======
    const p = Math.atan2(l.dir.y, l.dir.x) + i.yaw, m = new L(Math.cos(f) * Math.cos(p), Math.cos(f) * Math.sin(p), Math.sin(f)), g = Hn(p4, Tr, l.lens), x = l.scale * a / (2 * g), b = s.told.whole;
>>>>>>> origin/main
    n.fov = Ae.radToDeg(Math.atan(g) * 2), n.aspect = o / a, n.zoom = i.zoom, n.near = Math.max(x - b * 3, x * 0.02), n.far = x + b * 6, n.position.copy(l.at).addScaledVector(m, x), n.lookAt(l.at);
    const { room: w } = l;
    n.setViewOffset(o, a, o / 2 - (w.left + w.width / 2 + i.x), a / 2 - (w.top + w.height / 2 + i.y), o, a), n.updateProjectionMatrix(), t.render(this.scene, n);
  }
}
const w4 = Math.cos(0.5);
<<<<<<< HEAD
function Qd(e, t) {
=======
function Xd(e, t) {
>>>>>>> origin/main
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
      o[b] * o[C] + o[b + 1] * o[C + 1] + o[b + 2] * o[C + 2] < w4 && b !== C || (w += o[C], v += o[C + 1], k += o[C + 2]);
    }
    const T = Math.hypot(w, v, k) || 1;
    u.set(i.subarray(x * 3, x * 3 + 3), g * 3), d[g * 3] = w / T, d[g * 3 + 1] = v / T, d[g * 3 + 2] = k / T;
  }
  const f = new Ft();
  f.setAttribute("position", new rt(u, 3)), f.setAttribute("normal", new rt(d, 3));
  const p = new Ft();
  p.setAttribute("position", new rt(i, 3)), p.setIndex(new rt(r, 1));
  const m = im(p, 25);
  return { mesh: f, edges: new tn().setPositions(m), lines: m };
}
<<<<<<< HEAD
const Ss = 10726841, v4 = 16183780, Zd = 1.15, Pr = 0.26, k4 = 6, Jd = new L(0, 0, 1), ef = 0.5, Nr = (e) => e.clone().multiplyScalar(Ct() ? 0.45 : 0.62);
function M4(e) {
=======
const Ss = 10726841, Qd = 1.15, Pr = 0.26, v4 = 6, Zd = new L(0, 0, 1), Jd = 0.5, Nr = (e) => e.clone().multiplyScalar(Ct() ? 0.45 : 0.62);
function k4(e) {
>>>>>>> origin/main
  if (!e) return new De(Ss);
  const t = new De(e);
  if (t.getHex() === nm || t.getHex() === la) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new De(Ss) : t.lerp(new De(Ss), 0.55);
}
<<<<<<< HEAD
class BS {
  constructor(t, n, i) {
    this.told = t, this.numbers = n, this.root = new fe(), this.box = new Le(), this.steps = [], this.film = [], this.shapes = /* @__PURE__ */ new Map(), this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.glue = new r0(new ci(1, 10, 8), new Pn({ color: v4, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.short = !1;
=======
class zS {
  constructor(t, n, i) {
    this.told = t, this.numbers = n, this.root = new fe(), this.box = new Oe(), this.steps = [], this.film = [], this.shapes = /* @__PURE__ */ new Map(), this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.glue = new i0(new ci(1, 10, 8), new xe({ toneMapped: !1, color: Jt }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.short = !1;
>>>>>>> origin/main
    for (const a of t.shapes) if (a.corners[0] + a.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: a, at: l, color: c, soft: u }) => {
      const { corners: d, size: f } = t.shapes[a], p = new Uint16Array(n, d[0], d[1] * 3), [m, g] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let b = 0; b < p.length; b++)
        p[b] < m[b % 3] && (m[b % 3] = p[b]), p[b] > g[b % 3] && (g[b % 3] = p[b]);
<<<<<<< HEAD
      const x = xe(l);
      return { at: x, box: new Le(xe(m).multiplyScalar(f / 65535).add(x), xe(g).multiplyScalar(f / 65535).add(x)), color: new De(c ?? bn), calm: M4(c), soft: !!u, drawn: null };
=======
      const x = Me(l);
      return { at: x, box: new Oe(Me(m).multiplyScalar(f / 65535).add(x), Me(g).multiplyScalar(f / 65535).add(x)), color: new De(c ?? Jt), calm: k4(c), soft: !!u, drawn: null };
>>>>>>> origin/main
    });
    const r = (a) => a.filter((l) => !t.objects[l].limp);
    let s = [], o = null;
    for (const a of i) {
      const l = t.steps[a];
      if (!l) continue;
      if (!("parts" in l)) {
        const f = r(l.there ?? []), p = f.filter((x) => !s.includes(x));
        if (!p.length) continue;
        const m = this.around(f), g = { kind: "there", name: "", objects: p, way: [{ off: [0, 0, 0] }], about: [0, 0, 0], group: 0 };
        o = { toward: o?.toward ?? [0.589, -0.631, 0.505], over: o?.over ?? !1, box: [m.min.toArray(), m.max.toArray()] }, this.film.push({ id: a, before: f.filter((x) => s.includes(x)), parts: [{ part: g, way: new qd(g, 0) }], looks: [o], first: !1 }), s = f;
        continue;
      }
      const c = r(l.before), u = l.parts.map((f) => ({ ...f, objects: r(f.objects) })).filter(({ objects: f }) => f.length);
      for (const { gives: f } of u) for (const { objects: p, springs: m } of f ?? []) for (const g of p) this.bends.set(g, m.map(a4));
      const d = {
        id: a,
        before: c,
        parts: u.map((f) => ({ part: f, way: new qd(f, this.around(f.objects).getSize(new L()).length() / 2) })),
        looks: l.looks.map((f, p) => this.placed(f, u, p, c)),
        first: !c.length
      };
      for (const { part: f, way: p } of d.parts) f.kind === "screw" && f.held && /screw|bolt/i.test(f.name) && this.screws.set(f.objects[0], { way: p.axis, held: f.held, kind: /hex|socket/i.test(f.name) ? "hex" : /slot/i.test(f.name) ? "slot" : "cross" });
      s = [...c, ...u.flatMap(({ objects: f }) => f)], o = l.looks[l.looks.length - 1] ?? o, u.length && (this.steps.push(d), this.film.push(d));
    }
    this.box = this.around(this.end), this.middle = this.box.getCenter(new L()), this.glue.count = 0, this.glue.frustumCulled = !1, this.root.add(this.glue), this.root.matrixAutoUpdate = !1;
  }
  get end() {
    return this.told.end.filter((t) => !this.told.objects[t].limp);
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
    if (n.some((u) => u.group === i && !xa.includes(u.kind))) return t;
    const s = n.filter((u) => !xa.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new Le(xe(t.box[0]), xe(t.box[1])), c = l.getCenter(new L());
    return l.expandByPoint(new L(...[0, 1, 2].map((u) => (Math.abs(o.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? o : a).getComponent(u)))), { ...t, box: [l.min.toArray(), l.max.toArray()] };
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
      }, s = (o, a) => h4(t, this.told.whole, r(o), a, a && this.short);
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
      if (!this.pieces[r].drawn) {
<<<<<<< HEAD
        if (performance.now() - i > k4) {
=======
        if (performance.now() - i > v4) {
>>>>>>> origin/main
          if (await new Promise((s) => setTimeout(s)), this.gone || !n()) return !1;
          i = performance.now();
        }
        this.make(r);
      }
    return !this.gone;
  }
  ready(t) {
    return t.every((n) => this.pieces[n].drawn);
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let s = this.shapes.get(i);
    s || this.shapes.set(i, s = Qd(this.told.shapes[i], this.numbers));
    const o = r ? Qd(this.told.shapes[i], this.numbers) : s, a = new re(o.mesh, new Pn({ metalness: 0, roughness: 0.85, polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft ? new ft(o.edges, new It({ linewidth: Zd, toneMapped: !1 })) : null, c = new re(s.mesh, new Me({ transparent: !0, depthWrite: !1, toneMapped: !1, color: bn, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })), u = new re(o.mesh, new Me({ transparent: !0, depthWrite: !1, depthFunc: kf, toneMapped: !1, color: bn }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** The drive on a screw's head, because one that is drawn as a plain cylinder doesn't show that it turns. */
  markOf(t) {
    const n = this.screws.get(t);
    if (!n) return null;
    const { way: i, held: r, kind: s } = n;
    if (!this.marks.has(s)) {
      const d = new Tf(), [f, p] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, x) => [0.55 * Math.cos(x * Math.PI / 3), 0.55 * Math.sin(x * Math.PI / 3)]) : s === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, x], b) => b ? d.lineTo(g, x) : d.moveTo(g, x)), this.marks.set(s, new Af(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new L()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new re(this.marks.get(s), new Me({ toneMapped: !1, side: Pt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new L()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new xt().setFromUnitVectors(Jd, i), new L(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i), a = new Set(t.before), l = /* @__PURE__ */ new Map();
    for (const c of o) for (const u of c.items) for (const d of u.part.objects) l.set(d, [u, c]);
    this.pieces.forEach((c, u) => {
      if (!c.drawn) return;
      const d = l.get(u);
      if (d) return this.move(u, d[0], n, i, d[1] === o[0] ? r : 0);
      let f = 0, p = Nr(c.calm);
      const m = c.calm.clone();
      if (a.has(u)) {
        f = !s || s.all.has(u) ? 1 : Pi(de(n, 0, Pr)), s?.fresh.has(u) && (p = new De(bn).lerp(p, de(n, 0, Pr)));
        for (const g of o) {
          const x = Math.min(de(n, g.from + g.travel * 0.5, g.from + g.travel), 1 - de(n, g.until - 0.1, g.until + 0.25));
          g.look.pale?.includes(u) && (f = Math.min(f, Ae.lerp(1, 0.16, x)));
          const b = g.items.find(({ part: w }) => w.aside?.includes(u));
          b && (f = Math.min(f, 1 - Math.min(de(n, g.from, g.from + 0.3), 1 - de(n, b.end, b.end + 0.3))));
        }
      } else s?.all.has(u) && (f = 1 - de(n, 0, Pr));
      if (s?.own) {
        const g = a.has(u) ? de(n, 0, Pr) : 0;
        m.lerp(c.color, 1 - g), p = Nr(m);
      }
      this.wear(u, { color: m, edge: p, alpha: f, veil: f < 0.996 });
    }), this.glueOn(o, n);
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t) {
    const n = new Set(this.end), i = Math.max(this.box.max.z - this.box.min.z, 1);
    this.pieces.forEach((r, s) => {
      if (!r.drawn) return;
      const o = (r.box.min.z / 2 + r.box.max.z / 2 - this.box.min.z) / i, a = r.calm.clone().lerp(r.color, Mn(de(t, 0.35 + o * 0.8, 0.95 + o * 0.8)));
      this.wear(s, { color: a, edge: Nr(a), alpha: n.has(s) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(Pi(u), p ? Mn(de(l, s, s + ef)) : Pi(de(l, s, s + 0.24))), { off: g, turn: x, give: b } = i.pose(s4(r, l - o, i.long)), w = p ? de(l, s + ef, a + 0.2) : c ? de(l, a, a + 0.2) : de(l, a + ba, a + ba + jm), v = new De(bn);
    this.wear(t, { color: v.clone().lerp(d.calm, w), edge: Nr(v).lerp(v, w), alpha: m, veil: !1, heavy: w > 0.5, through: 0.35 * (1 - w) * m, ghost: i.long ? m * (1 - de(de(l, o, a), 0.55, 0.95)) * (Ct() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new et().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new et().makeRotationFromQuaternion(x)), f.matrix.premultiply(new et().makeTranslation(i.about.clone().add(g)));
    for (const { objects: k } of n.gives ?? []) for (const T of k) this.bend(T, b);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u } = this.pieces[t], { mesh: d, line: f, mark: p, ghost: m, through: g } = u;
    if (d.visible = r > 4e-3, m.visible = l > 0.01, !d.visible) return;
    d.matrix.makeTranslation(c);
    const x = r < 0.996 || a > 0.01;
    for (const b of [d.material, f?.material])
      b && (b.opacity = r, b.transparent !== x && (b.transparent = x, b.needsUpdate = !0), b.depthWrite = !s);
    d.material.color.copy(n), d.renderOrder = s ? 0.5 : x ? 2 : 0, d.castShadow = r > 0.6, f && (f.renderOrder = d.renderOrder, f.material.color.copy(i), f.material.linewidth = o ? 2 : Zd), g.visible = a > 0.01, g.material.opacity = a, m.material.opacity = l, p && (p.visible = r > 0.5, p.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [s, o] = [r?.rest, this.bends.get(t)];
    if (!s || !o || s.bent === n) return;
    s.bent = n;
    const a = new L(), l = (u, d) => {
      for (let f = 0; f < u.length; f += 3)
        l4(a.set(u[f], u[f + 1], u[f + 2]).add(i), o, n).sub(i), d[f] = a.x, d[f + 1] = a.y, d[f + 2] = a.z;
      return d;
    }, c = s.shape.mesh.attributes.position;
    l(s.mesh, c.array), c.needsUpdate = !0, s.lines.length && s.shape.edges.setPositions(l(s.lines, new Float32Array(s.lines.length)));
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
        const f = u / d.length * 0.7, p = o * Pi(de(de(n, ...r), f, f + 0.3)), m = de(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new et().compose(xe(c), new xt().setFromUnitVectors(Jd, this.faces(a, xe(c))), new L(g, g, p * 0.1 * (1 - 0.8 * m))));
      });
    }
    this.glue.count = i, i && (this.glue.instanceMatrix.needsUpdate = !0);
  }
  dispose() {
    this.gone = !0;
    for (const { drawn: t } of this.pieces)
      if (t) {
        for (const n of [t.mesh, t.line, t.ghost, t.through, t.mark]) n?.material.dispose();
        t.rest?.shape.mesh.dispose(), t.rest?.shape.edges.dispose();
      }
    for (const { mesh: t, edges: n } of this.shapes.values())
      t.dispose(), n.dispose();
    for (const t of this.marks.values()) t.dispose();
    this.glue.geometry.dispose(), this.glue.material.dispose(), this.glue.dispose(), this.root.clear(), this.root.removeFromParent();
  }
}
<<<<<<< HEAD
function $S(e, t, n) {
=======
function BS(e, t, n) {
>>>>>>> origin/main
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
<<<<<<< HEAD
const S4 = {
=======
const M4 = {
>>>>>>> origin/main
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
<<<<<<< HEAD
function A4(e, t) {
  return `${Tp(e, t)} ${t ?? "mm"}`;
}
function T4(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function jS({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
=======
function S4(e, t) {
  return `${Ap(e, t)} ${t ?? "mm"}`;
}
function A4(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function $S({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
>>>>>>> origin/main
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ M("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(tf, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(tf, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ M("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
<<<<<<< HEAD
      e.joint ? `, ${S4[e.joint]}` : null
=======
      e.joint ? `, ${M4[e.joint]}` : null
>>>>>>> origin/main
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(Se, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ M("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
<<<<<<< HEAD
        T4(e.meshes)
=======
        A4(e.meshes)
>>>>>>> origin/main
      ] })
    ) : null
  ] });
}
function tf({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ M("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
<<<<<<< HEAD
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: A4(t, n) })
=======
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: S4(t, n) })
>>>>>>> origin/main
  ] });
}
const Wm = Ta(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = F(null);
  return vf(l, () => c.current), xm(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Da(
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
}), _m = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
<<<<<<< HEAD
], Um = "nurb.exportFormat";
function C4() {
=======
], _m = "nurb.exportFormat";
function T4() {
>>>>>>> origin/main
  try {
    const e = localStorage.getItem(Um);
    if (_m.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
<<<<<<< HEAD
function WS({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = I(C4), [c, u] = I(!1), [d, f] = I(null), [p, m] = I(null), g = F(null), x = F(null), b = F(null), w = F(null), v = F(0);
  vf(e, () => ({
=======
function jS({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = I(T4), [c, u] = I(!1), [d, f] = I(null), [p, m] = I(null), g = F(null), x = F(null), b = F(null), w = F(null), v = F(0);
  wf(e, () => ({
>>>>>>> origin/main
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = F({ partId: t, revision: r, runId: s });
  O(() => {
    const N = k.current;
    N.partId === t && Object.is(N.revision, r) && Object.is(N.runId, s) || (k.current = { partId: t, revision: r, runId: s }, v.current += 1, f(null), m(null));
  }, [t, r, s]), O(() => {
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
      localStorage.setItem(Um, N);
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
      Wm,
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
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Ml(r) }) : null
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
                _m.map((N) => {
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
<<<<<<< HEAD
function _S({
=======
function WS({
>>>>>>> origin/main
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
  const c = F(null);
  return O(() => {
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
    Wm,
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
function Hm({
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
<<<<<<< HEAD
const nf = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", jn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Er = "text-caption text-muted";
function US({
=======
const tf = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", $n = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Er = "text-caption text-muted";
function _S({
>>>>>>> origin/main
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = Lf(), [l, c] = I("catalog"), [u, d] = I(""), [f, p] = I(null), [m, g] = I(""), [x, b] = I("256"), [w, v] = I("256"), [k, T] = I("256"), [E, C] = I(""), [N, S] = I(""), [A, V] = I(null);
  O(() => {
    const B = (H) => {
      H.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const z = wt(() => {
    const B = u.trim().toLowerCase(), H = B ? e.filter(
      (ie) => ie.label.toLowerCase().includes(B) || ie.brand.toLowerCase().includes(B) || nf(ie.bed).toLowerCase().includes(B)
    ) : e, _ = [], Z = /* @__PURE__ */ new Map();
    for (const ie of H)
      Z.has(ie.brand) || (Z.set(ie.brand, []), _.push(ie.brand)), Z.get(ie.brand).push(ie);
    return _.map((ie) => ({ brand: ie, rows: Z.get(ie) }));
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
  }, se = A || i;
  return Da(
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
                Hm,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(Eo, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ M("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ M("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    aa,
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
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: nf(H.bed) })
                        ]
                      },
                      H.name
                    );
                  })
                ] }, B.brand)) }),
                se ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: se }) : null,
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
                  /* @__PURE__ */ h(Se, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                  /* @__PURE__ */ h(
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
                        /* @__PURE__ */ h("span", { className: Er, children: "Printer name" }),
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
                        /* @__PURE__ */ h("span", { className: Er, children: "Build volume (mm)" }),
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
                        /* @__PURE__ */ h("span", { className: Er, children: "Preferred slicer" }),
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
                        /* @__PURE__ */ h("span", { className: Er, children: "Slicer machine profile (optional)" }),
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
                    se ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: se }) : null,
                    /* @__PURE__ */ M("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(Se, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                      /* @__PURE__ */ h(Se, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
<<<<<<< HEAD
function P4(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -N4(e));
  return { lo: rf(Math.floor(n / r) * r, r), hi: rf(Math.ceil(i / r) * r, r), step: r };
}
function HS(e, t) {
  const n = P4(e.default, t);
=======
function C4(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -P4(e));
  return { lo: nf(Math.floor(n / r) * r, r), hi: nf(Math.ceil(i / r) * r, r), step: r };
}
function US(e, t) {
  const n = C4(e.default, t);
>>>>>>> origin/main
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Gm(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const ka = 25.4;
function Kr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? Gm(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : ka);
}
function _l(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < ka, s = i === "int" ? 1 : (t === "mm" ? 1 : ka / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? So(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Kr(l, t) === Kr(a(c), t),
    read: (l) => {
      const c = o(Kr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
<<<<<<< HEAD
function GS(e, t) {
  const n = _l(e);
=======
function HS(e, t) {
  const n = Wl(e);
>>>>>>> origin/main
  if (n) return n.read(t);
  const i = Gm(t);
  return Number.isFinite(i) || Km(e) || Ym(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Kr(t, "mm").toFixed(6);
}
<<<<<<< HEAD
function qS(e, t) {
  const n = e && _l(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function N4(e) {
=======
function GS(e, t) {
  const n = e && Wl(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function P4(e) {
>>>>>>> origin/main
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function rf(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
<<<<<<< HEAD
const E4 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function qm(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : E4.has(e.kind);
}
function KS(e, t) {
=======
const N4 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Gm(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : N4.has(e.kind);
}
function qS(e, t) {
>>>>>>> origin/main
  const n = {};
  for (const i of e) {
    if (!qm(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
<<<<<<< HEAD
function YS(e, t, n, i) {
  const r = e.filter(qm), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const D4 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Km = (e) => e.kind === "int" && !D4.test(e.name);
function XS(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const L4 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, R4 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, V4 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Ym(e) {
  const t = _l(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return V4.test(n) || n.endsWith("_mm") ? "mm" : L4.test(n) ? "°" : R4.test(n) ? "" : "mm";
}
const QS = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !Km(e) && ["mm", "in"].includes(Ym(e)), F4 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, ZS = (e) => it(F4(e)), I4 = [
=======
function KS(e, t, n, i) {
  const r = e.filter(Gm), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const E4 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, qm = (e) => e.kind === "int" && !E4.test(e.name);
function YS(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const D4 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, L4 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, R4 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Km(e) {
  const t = Wl(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return R4.test(n) || n.endsWith("_mm") ? "mm" : D4.test(n) ? "°" : L4.test(n) ? "" : "mm";
}
const XS = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !qm(e) && ["mm", "in"].includes(Km(e)), V4 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, QS = (e) => it(V4(e)), F4 = [
>>>>>>> origin/main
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
function Xm(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
<<<<<<< HEAD
const O4 = I4.map(([e, t]) => ({ name: e, at: Xm(t) }));
function JS(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Xm(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return O4.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const z4 = "" + new URL("nurb-lockup.svg", import.meta.url).href, B4 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, $4 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, j4 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, W4 = "" + new URL("favicon.svg", import.meta.url).href, _4 = "" + new URL("auth-plane.svg", import.meta.url).href, U4 = "" + new URL("ghost-bracket.svg", import.meta.url).href, H4 = "" + new URL("404-squiggle.svg", import.meta.url).href, Ul = { lockup: z4, mark: B4, markOutline: $4, markSmall: j4, favicon: W4, authPlane: _4, ghostBracket: U4, squiggle: H4 }, Hl = (e) => ({
=======
const I4 = F4.map(([e, t]) => ({ name: e, at: Ym(t) }));
function ZS(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Ym(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return I4.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const O4 = "" + new URL("nurb-lockup.svg", import.meta.url).href, z4 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, B4 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, $4 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, j4 = "" + new URL("favicon.svg", import.meta.url).href, W4 = "" + new URL("auth-plane.svg", import.meta.url).href, _4 = "" + new URL("ghost-bracket.svg", import.meta.url).href, U4 = "" + new URL("404-squiggle.svg", import.meta.url).href, _l = { lockup: O4, mark: z4, markOutline: B4, markSmall: $4, favicon: j4, authPlane: W4, ghostBracket: _4, squiggle: U4 }, Ul = (e) => ({
>>>>>>> origin/main
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Si = 240, Dr = 148;
function Zt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Qm({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((A) => A > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((A) => A / s), c = [
    Zt(0, 0, 0),
    Zt(o, 0, 0),
    Zt(o, a, 0),
    Zt(0, a, 0),
    Zt(0, 0, l),
    Zt(o, 0, l),
    Zt(o, a, l),
    Zt(0, a, l)
  ], u = c.map((A) => A[0]), d = c.map((A) => A[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), x = Math.min((Si - 60) / (p - f), (Dr - 40) / (g - m)), b = Si / 2 - (f + p) / 2 * x, w = Dr / 2 - (m + g) / 2 * x, v = (A) => `${(c[A][0] * x + b).toFixed(1)},${(c[A][1] * x + w).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, T = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, E = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = Si / 2, N = Math.max(...c.map((A) => A[1])) * x + w + 6, S = (p - f) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${Si} ${Dr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ M("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: T }),
    /* @__PURE__ */ h("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ M("svg", { viewBox: `0 0 ${Si} ${Dr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: N, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ M("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
<<<<<<< HEAD
const Zm = le.out, Jm = 2.5, Lr = 20, G4 = 10;
function q4({
=======
const Qm = le.out, Zm = 2.5, Lr = 20, H4 = 10;
function G4({
>>>>>>> origin/main
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [s, o] = I("idle"), a = F("idle"), l = F(!1), c = F(0), u = F(0), d = F(0), f = F(null), p = F(e);
  p.current = e;
  const m = ve((v) => {
    a.current = v, o(v);
  }, []), g = ve(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), x = ve(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), ri("press"), d.current)) return;
      u.current = performance.now();
      const k = (T) => {
        const E = Math.max(0, Math.min(64, T - u.current));
        if (u.current = T, c.current += l.current ? E : -E * Jm, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(Lr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Lr, Math.floor(c.current / t * Lr));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), b = ve(() => {
    a.current === "holding" && (l.current = !1, f.current = null, m("releasing"));
  }, [m]);
  return O(() => {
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
<<<<<<< HEAD
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > G4 && b();
=======
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > H4 && b();
>>>>>>> origin/main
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
  }, phase: s, progress: i / Lr, reset: g };
}
<<<<<<< HEAD
function K4({
=======
function q4({
>>>>>>> origin/main
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
<<<<<<< HEAD
  const { bind: a, phase: l, reset: c } = q4({ onConfirm: i, holdMs: n, disabled: s }), u = be(), d = ht(), f = l === "committed", p = Math.round(n / 100) / 10, m = lo(0), g = _r(m, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
=======
  const { bind: a, phase: l, reset: c } = G4({ onConfirm: i, holdMs: n, disabled: s }), u = be(), d = ht(), f = l === "committed", p = Math.round(n / 100) / 10, m = lo(0), g = _r(m, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
>>>>>>> origin/main
  return O(() => {
    if (!f) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [f, c]), O(() => {
    if (u) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const w = ni(m, 1, { duration: Q.tick, ease: "linear" });
      return () => w.stop();
    }
    const x = m.get();
    if (l === "holding") {
      const w = ni(m, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const b = ni(m, 0, { duration: n * x / Jm / 1e3, ease: Zm });
    return () => b.stop();
  }, [l, n, u, m]), /* @__PURE__ */ M(
    Se,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(of, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(of, { committed: f, label: e, confirmLabel: t })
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
function of({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: Zm };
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
<<<<<<< HEAD
function eA({
=======
function JS({
>>>>>>> origin/main
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = Lf(), a = F(null);
  return O(() => {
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
          /* @__PURE__ */ h(Se, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
<<<<<<< HEAD
            /* @__PURE__ */ h(K4, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
=======
            /* @__PURE__ */ h(q4, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
>>>>>>> origin/main
          ) : /* @__PURE__ */ h(Se, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
<<<<<<< HEAD
const Y4 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', X4 = Y4.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function tA({
=======
const K4 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Y4 = K4.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function eA({
>>>>>>> origin/main
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
<<<<<<< HEAD
      dangerouslySetInnerHTML: { __html: X4 }
=======
      dangerouslySetInnerHTML: { __html: Y4 }
>>>>>>> origin/main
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
<<<<<<< HEAD
const Q4 = le.out, Z4 = { duration: 0 }, J4 = typeof window > "u" ? O : Ge;
function e6({
=======
const X4 = le.out, Q4 = { duration: 0 }, Z4 = typeof window > "u" ? O : Ge;
function J4({
>>>>>>> origin/main
  src: e,
  onReady: t,
  onError: n
}) {
  const i = F(null), [r, s] = I({ status: "loading", instant: !1 }), o = F(t);
  o.current = t;
  const a = F(n);
<<<<<<< HEAD
  return a.current = n, J4(() => {
=======
  return a.current = n, Z4(() => {
>>>>>>> origin/main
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
<<<<<<< HEAD
function t6({
=======
function e6({
>>>>>>> origin/main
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
<<<<<<< HEAD
  const d = be() === !0, { ref: f, status: p, instant: m } = e6({ src: e, onReady: l, onError: c }), g = p === "ready", x = d || m, b = x ? Z4 : { duration: Q.arrive, ease: Q4 };
=======
  const d = be() === !0, { ref: f, status: p, instant: m } = J4({ src: e, onReady: l, onError: c }), g = p === "ready", x = d || m, b = x ? Q4 : { duration: Q.arrive, ease: X4 };
>>>>>>> origin/main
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
<<<<<<< HEAD
const sf = 3e4;
function n6(e, t) {
=======
const of = 3e4;
function t6(e, t) {
>>>>>>> origin/main
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + sf - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < sf : !1;
}
const eg = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function tg({ says: e, seen: t }) {
  return /* @__PURE__ */ M("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(J, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
<<<<<<< HEAD
function nA({
=======
function tA({
>>>>>>> origin/main
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
<<<<<<< HEAD
  const s = Tp(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Ap(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = n6(c, e.buildingSince), f = bm(), p = Df(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
=======
  const s = Ap(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Sp(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = t6(c, e.buildingSince), f = xm(), p = Ef(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
>>>>>>> origin/main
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
<<<<<<< HEAD
                t6,
=======
                e6,
>>>>>>> origin/main
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(Qm, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          Ol,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
<<<<<<< HEAD
            i ? /* @__PURE__ */ h(i6, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
=======
            i ? /* @__PURE__ */ h(n6, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
>>>>>>> origin/main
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
        /* @__PURE__ */ M("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${eg(!!e.mark && !l)}`, children: [
          u ? /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(tg, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : Ml(e.revision)) })
        ] })
      ]
    }
  );
}
<<<<<<< HEAD
function i6({ name: e, onDone: t }) {
=======
function n6({ name: e, onDone: t }) {
>>>>>>> origin/main
  const [n, i] = I(e), r = F(!1), s = (o) => {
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
<<<<<<< HEAD
function iA({
=======
function nA({
>>>>>>> origin/main
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = bm(), r = Df(), s = Ap(e.builtAt), o = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ h(Qm, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        Ol,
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
      /* @__PURE__ */ M("div", { className: G("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", eg(!!e.mark)), children: [
        /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(tg, { ...e.mark }) : /* @__PURE__ */ h("span", { children: "Project" })
      ] })
    ] })
  ] });
}
<<<<<<< HEAD
function rA({
=======
function iA({
>>>>>>> origin/main
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ M("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Hl(Ul.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Se, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Se, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
<<<<<<< HEAD
function oA({
=======
function rA({
>>>>>>> origin/main
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ M("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Hl(Ul.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
<<<<<<< HEAD
const r6 = 300, ng = "nurb.odd-drawer", af = 40, ig = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function o6() {
=======
const i6 = 300, tg = "nurb.odd-drawer", sf = 40, ng = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function r6() {
>>>>>>> origin/main
  try {
    return localStorage.getItem(ng) !== ig();
  } catch {
    return !1;
  }
}
<<<<<<< HEAD
function sA({ query: e, onAsk: t }) {
  const [n, i] = I(null), [r] = I(o6), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), r6);
=======
function oA({ query: e, onAsk: t }) {
  const [n, i] = I(null), [r] = I(r6), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), i6);
>>>>>>> origin/main
    return () => clearTimeout(l);
  }, [e]), O(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(ng, ig());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > af ? `${o.slice(0, af).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
<<<<<<< HEAD
    s ? /* @__PURE__ */ h(s6, {}) : null,
=======
    s ? /* @__PURE__ */ h(o6, {}) : null,
>>>>>>> origin/main
    /* @__PURE__ */ M("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(Se, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ M("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const en = "#2B3748", rg = "#CBD3DE", Rr = "#8E6D3C", lf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Vr({ shaft: e, head: [t, n], slot: i, color: r = rg }) {
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: en, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: en }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: en, strokeWidth: "0.9" }) : null
  ] });
}
<<<<<<< HEAD
function s6() {
=======
function o6() {
>>>>>>> origin/main
  return /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ M("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Rr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Vr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Vr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: en, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: rg, stroke: en }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Rr, stroke: en }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: en }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Rr, stroke: en }),
    /* @__PURE__ */ h("path", { d: lf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: lf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Rr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Vr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Vr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
<<<<<<< HEAD
function aA({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
=======
function sA({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
>>>>>>> origin/main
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
<<<<<<< HEAD
function a6({
=======
function s6({
>>>>>>> origin/main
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
<<<<<<< HEAD
function lA({ children: e, className: t }) {
  return /* @__PURE__ */ h(a6, { className: G("items-center justify-center", t), children: e });
=======
function aA({ children: e, className: t }) {
  return /* @__PURE__ */ h(s6, { className: G("items-center justify-center", t), children: e });
>>>>>>> origin/main
}
const cf = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, og = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function sg(e, t) {
  return og.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
<<<<<<< HEAD
const cA = (e, t) => og.has(e.kind) && sg(e, t), l6 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function uA({ items: e, saved: t, onManage: n, plain: i, using: r, places: s }) {
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((o) => {
      const a = !!t?.length && !sg(o, t);
      return /* @__PURE__ */ M("li", { "aria-current": r?.includes(o.name) ? "step" : void 0, className: i ? l6(!!r?.includes(o.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
=======
const lA = (e, t) => rg.has(e.kind) && og(e, t), a6 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function cA({ items: e, saved: t, onManage: n, plain: i, using: r, places: s }) {
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((o) => {
      const a = !!t?.length && !og(o, t);
      return /* @__PURE__ */ M("li", { "aria-current": r?.includes(o.name) ? "step" : void 0, className: i ? a6(!!r?.includes(o.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
>>>>>>> origin/main
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: o.kind === "oring" ? { border: `2px solid ${cf.oring}` } : { backgroundColor: cf[o.kind] ?? "#5A5E66" }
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
<<<<<<< HEAD
function dA(e) {
=======
function uA(e) {
>>>>>>> origin/main
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
<<<<<<< HEAD
function fA({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
=======
function dA({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
>>>>>>> origin/main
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
<<<<<<< HEAD
function hA() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function c6({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function pA({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(c6, { className: n, children: /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
=======
function fA() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function l6({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function hA({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(l6, { className: n, children: /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
>>>>>>> origin/main
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
<<<<<<< HEAD
function mA({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const u6 = jt(null);
function gA({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = ke(u6);
=======
function pA({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const c6 = jt(null);
function mA({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = ke(c6);
>>>>>>> origin/main
  return /* @__PURE__ */ M("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      Hm,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ M("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(Eo, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
<<<<<<< HEAD
const d6 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function yA({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ M("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ M("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ M("div", { className: "min-h-0 overflow-y-auto", style: d6, children: [
=======
const u6 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function gA({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ M("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ M("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ M("div", { className: "min-h-0 overflow-y-auto", style: u6, children: [
>>>>>>> origin/main
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
<<<<<<< HEAD
function xA({ children: e, plain: t }) {
=======
function yA({ children: e, plain: t }) {
>>>>>>> origin/main
  return /* @__PURE__ */ M("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
<<<<<<< HEAD
const uf = le.out;
function bA({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(f6, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function f6({ expected: e, label: t, onStop: n }) {
=======
const cf = le.out;
function xA({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(d6, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function d6({ expected: e, label: t, onStop: n }) {
>>>>>>> origin/main
  const i = be(), [r] = I(() => performance.now()), [s, o] = I(0), [a, l] = I(!1);
  return O(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ M(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: uf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: uf },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: fi(s) }),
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
<<<<<<< HEAD
const h6 = le.out, p6 = le.inOut, Jt = 31, Yr = 226, Ma = Yr - Jt, m6 = 700, g6 = 7;
function y6(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Ma / e * i >= g6) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: Jt - 1 + (r + 1) * n * Ma / e, long: (r + 1) % 5 === 0 }));
}
function x6({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = be() === !0, o = ht(), a = lo(Jt), l = lo(0), c = F(r);
=======
const f6 = le.out, h6 = le.inOut, en = 31, Yr = 226, ka = Yr - en, p6 = 700, m6 = 7;
function g6(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => ka / e * i >= m6) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: en - 1 + (r + 1) * n * ka / e, long: (r + 1) % 5 === 0 }));
}
function y6({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = be() === !0, o = ht(), a = lo(en), l = lo(0), c = F(r);
>>>>>>> origin/main
  c.current = r;
  const [u, d] = I(t), f = Jt + Ma * Math.min(1, Math.max(0, e / t)), p = F({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = F(Jt), g = F(void 0);
  O(() => {
    if (i) return;
    const v = (k) => {
<<<<<<< HEAD
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : ni(a, m.current, k ? { duration: Q.arrive, ease: p6 } : { duration: Q.settle, ease: h6 });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), m6);
=======
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : ti(a, m.current, k ? { duration: Q.arrive, ease: h6 } : { duration: Q.settle, ease: f6 });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), p6);
>>>>>>> origin/main
  }, [f, t, i, s]), O(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), O(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = Jt, s) return c.current?.();
    let v;
    const k = ni(a, Jt, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        v = ni(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), v?.stop();
    };
  }, [i, s]);
  const x = _r(a, (v) => Math.min(v + 4, Yr)), b = _r(a, (v) => Math.max(0, v - 24)), w = _r(a, (v) => v > Jt + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ M("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(K.line, { x1: x, x2: Yr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${Yr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(K.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ M(K.g, { style: { opacity: w }, children: [
      /* @__PURE__ */ h(K.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
<<<<<<< HEAD
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: y6(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
=======
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: g6(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
>>>>>>> origin/main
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
<<<<<<< HEAD
const b6 = 12, w6 = 700;
function wA({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(v6, { ...t }, "waiting") : null });
}
function v6({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = bl(), [a] = I(() => performance.now()), [l, c] = I(0);
=======
const x6 = 12, b6 = 700;
function bA({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(w6, { ...t }, "waiting") : null });
}
function w6({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = xl(), [a] = I(() => performance.now()), [l, c] = I(0);
>>>>>>> origin/main
  O(() => {
    const w = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(w);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = I(null), [p, m] = I(!1);
  O(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
<<<<<<< HEAD
    const w = setTimeout(() => m(!0), w6);
=======
    const w = setTimeout(() => m(!0), b6);
>>>>>>> origin/main
    return () => clearTimeout(w);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, x = F(!1), b = () => {
    if (!s) return o();
    x.current = !0, f(null);
  };
  return O(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ M("div", { "aria-hidden": s ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Hl(Ul.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ M("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ M("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
<<<<<<< HEAD
          /* @__PURE__ */ h(x6, { ...g, label: e, over: !s || p && !u, onGone: b }),
=======
          /* @__PURE__ */ h(y6, { ...g, label: e, over: !s || p && !u, onGone: b }),
>>>>>>> origin/main
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ M(K.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: fi(l) })
        ] })
      ] }),
<<<<<<< HEAD
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= b6 ? r : null })
    ] })
  ] });
}
const ag = le.out, k6 = 3e3;
function vA({ on: e }) {
=======
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= x6 ? r : null })
    ] })
  ] });
}
const sg = le.out, v6 = 3e3;
function wA({ on: e }) {
>>>>>>> origin/main
  const t = be();
  return /* @__PURE__ */ h(Ye, { children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: ag },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
<<<<<<< HEAD
function kA({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
=======
function vA({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
>>>>>>> origin/main
  const o = be(), a = F(e), [l, c] = I(!1), [u, d] = I(!1), f = u || r;
  O(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
<<<<<<< HEAD
    const x = setTimeout(() => c(!1), k6);
=======
    const x = setTimeout(() => c(!1), v6);
>>>>>>> origin/main
    return () => clearTimeout(x);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Q.settle, ease: ag }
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
<<<<<<< HEAD
const M6 = le.out;
function MA({
=======
const k6 = le.out;
function kA({
>>>>>>> origin/main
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
<<<<<<< HEAD
      transition: { duration: s ? 0 : Q.settle, ease: M6 },
=======
      transition: { duration: s ? 0 : Q.settle, ease: k6 },
>>>>>>> origin/main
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
          t || !n ? null : /* @__PURE__ */ h(Se, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Se, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
<<<<<<< HEAD
const S6 = le.out, A6 = { duration: Q.settle, ease: S6 }, T6 = { duration: 0 };
function C6({
=======
const M6 = le.out, S6 = { duration: Q.settle, ease: M6 }, A6 = { duration: 0 };
function T6({
>>>>>>> origin/main
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = F("idle"), s = F(0), o = F(null), a = F(!0), l = F(e);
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
  return O(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
<<<<<<< HEAD
function P6({ still: e }) {
=======
function C6({ still: e }) {
>>>>>>> origin/main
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
function df({ d: e, extra: t }) {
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
<<<<<<< HEAD
function SA({
=======
function MA({
>>>>>>> origin/main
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
<<<<<<< HEAD
  const c = be(), { status: u, run: d, pending: f } = C6({ action: r, resetAfter: s }), p = c ? T6 : A6, m = [
=======
  const c = be(), { status: u, run: d, pending: f } = T6({ action: r, resetAfter: s }), p = c ? A6 : S6, m = [
>>>>>>> origin/main
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
<<<<<<< HEAD
      icon: /* @__PURE__ */ h(P6, { still: c === !0 || u !== "pending" })
=======
      icon: /* @__PURE__ */ h(C6, { still: c === !0 || u !== "pending" })
>>>>>>> origin/main
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(df, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(df, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((x) => x.key === u) ?? m[0];
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h(
      Se,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (ri("press"), d());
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
<<<<<<< HEAD
const ff = le.out;
function N6(e, t = 900) {
=======
const df = le.out;
function P6(e, t = 900) {
>>>>>>> origin/main
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = F(e), s = F(null);
  return O(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), O(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
<<<<<<< HEAD
function AA({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = N6(e, i), l = be(), c = t ? t(e) : String(e), [u, d] = I(c);
=======
function SA({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = P6(e, i), l = be(), c = t ? t(e) : String(e), [u, d] = I(c);
>>>>>>> origin/main
  O(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: ff }, p = { duration: l ? 0 : Q.tick * 2, ease: ff };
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
<<<<<<< HEAD
const E6 = le.out, hf = [100, 93, 97, 88, 95, 91];
function D6(e, t) {
  return t > 1 && e === t - 1 ? 62 : hf[(e * 7 + 3) % hf.length];
}
function L6({ loading: e, delay: t = 120, minVisible: n = 380 }) {
=======
const N6 = le.out, ff = [100, 93, 97, 88, 95, 91];
function E6(e, t) {
  return t > 1 && e === t - 1 ? 62 : ff[(e * 7 + 3) % ff.length];
}
function D6({ loading: e, delay: t = 120, minVisible: n = 380 }) {
>>>>>>> origin/main
  const [i, r] = I(!1), s = F(0);
  return O(() => {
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
<<<<<<< HEAD
function TA({
=======
function AA({
>>>>>>> origin/main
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
<<<<<<< HEAD
  const { showSkeleton: c } = L6({ loading: e, delay: s, minVisible: o }), u = be(), d = F(null), f = F(null), [p, m] = I(!1), g = r ?? n * i, x = { duration: u ? 0 : Q.settle, ease: E6 };
=======
  const { showSkeleton: c } = D6({ loading: e, delay: s, minVisible: o }), u = be(), d = F(null), f = F(null), [p, m] = I(!1), g = r ?? n * i, x = { duration: u ? 0 : Q.settle, ease: N6 };
>>>>>>> origin/main
  return O(() => {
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
<<<<<<< HEAD
            children: Array.from({ length: n }, (b, w) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${D6(w, n)}%` } }) }, w))
=======
            children: Array.from({ length: n }, (b, w) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${E6(w, n)}%` } }) }, w))
>>>>>>> origin/main
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
<<<<<<< HEAD
const pf = le.out, mf = 0.35, R6 = 2200;
function CA({
=======
const hf = le.out, pf = 0.35, L6 = 2200;
function TA({
>>>>>>> origin/main
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = be(), l = ht(), [c, u] = I(0), d = e === null;
  O(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function T() {
<<<<<<< HEAD
      const E = mf * (1 - Math.exp(-(performance.now() - v) / R6));
      u((C) => Math.max(C, E)), mf - E > 2e-3 && (k = requestAnimationFrame(T));
=======
      const E = pf * (1 - Math.exp(-(performance.now() - v) / L6));
      u((C) => Math.max(C, E)), pf - E > 2e-3 && (k = requestAnimationFrame(T));
>>>>>>> origin/main
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), x = !d && m >= 1, b = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, w = { duration: a ? 0 : Q.settle, ease: pf };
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
            transition: { duration: a ? 0 : Q.tick, ease: pf }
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
const As = le.out, gf = { duration: 0 }, yf = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
<<<<<<< HEAD
function V6({
=======
function R6({
>>>>>>> origin/main
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = I(t), o = e ?? r, a = F(n);
  a.current = n;
  const l = F(i);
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
<<<<<<< HEAD
function PA({
=======
function CA({
>>>>>>> origin/main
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
<<<<<<< HEAD
  const f = be() === !0, p = ht(), m = `${p}-body`, g = `${p}-title`, { state: x, open: b, dismissed: w, toggle: v, fold: k, dismiss: T } = V6({
=======
  const f = be() === !0, p = ht(), m = `${p}-body`, g = `${p}-title`, { state: x, open: b, dismissed: w, toggle: v, fold: k, dismiss: T } = R6({
>>>>>>> origin/main
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: f ? 0 : Q.settle, ease: As };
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
            className: G("rounded-[12px] border", yf[r].surface, d),
            children: [
              /* @__PURE__ */ M("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", yf[r].mark), children: /* @__PURE__ */ h(J, { name: r === "neutral" ? "box" : "warning" }) }),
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
                          transition: f ? gf : { duration: Q.tick, ease: As },
                          children: /* @__PURE__ */ h(J, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(Eo, { icon: "xmark", label: u, onClick: T }) : null
              ] }),
              E ? /* @__PURE__ */ h(
                K.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: f ? gf : { height: C, opacity: { duration: Q.tick, ease: As, delay: b ? 0.05 : 0 } },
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
<<<<<<< HEAD
const F6 = le.out, lg = { duration: 0 }, I6 = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function NA({ linger: e = 2e3 } = {}) {
=======
const V6 = le.out, ag = { duration: 0 }, F6 = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function PA({ linger: e = 2e3 } = {}) {
>>>>>>> origin/main
  const [t, n] = I(null), i = F(0), r = F(null), s = ve(() => {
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
  return O(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
<<<<<<< HEAD
function EA({
=======
function NA({
>>>>>>> origin/main
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
<<<<<<< HEAD
  const r = be() === !0, s = O6(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = I(""), c = F(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
=======
  const r = be() === !0, s = I6(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = I(""), c = F(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
>>>>>>> origin/main
  return O(() => {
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
<<<<<<< HEAD
        transition: r ? lg : { duration: Q.settle, ease: F6 },
=======
        transition: r ? ag : { duration: Q.settle, ease: V6 },
>>>>>>> origin/main
        style: { transformOrigin: "50% 0%" },
        className: G(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
<<<<<<< HEAD
          /* @__PURE__ */ h(z6, { tone: u, reduced: r }),
=======
          /* @__PURE__ */ h(O6, { tone: u, reduced: r }),
>>>>>>> origin/main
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
          t && u !== "working" ? /* @__PURE__ */ h(Eo, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
<<<<<<< HEAD
function O6(e, t) {
=======
function I6(e, t) {
>>>>>>> origin/main
  const [n, i] = I(e);
  return e && e !== n && i(e), O(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
<<<<<<< HEAD
function z6({ tone: e, reduced: t }) {
=======
function O6({ tone: e, reduced: t }) {
>>>>>>> origin/main
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(J, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : /* @__PURE__ */ h(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
<<<<<<< HEAD
      transition: t ? lg : I6,
=======
      transition: t ? ag : F6,
>>>>>>> origin/main
      children: /* @__PURE__ */ h(J, { name: "loader" })
    }
  );
}
<<<<<<< HEAD
const B6 = le.out, xf = { duration: 0 }, $6 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function DA({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = $6,
=======
const z6 = le.out, yf = { duration: 0 }, B6 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function EA({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = B6,
>>>>>>> origin/main
  className: r
}) {
  const s = be() === !0, [o, a] = I(0);
  O(() => {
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
<<<<<<< HEAD
            exit: s ? { opacity: 0, transition: xf } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? xf : { duration: Q.settle, ease: B6 },
=======
            exit: s ? { opacity: 0, transition: yf } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? yf : { duration: Q.settle, ease: z6 },
>>>>>>> origin/main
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
<<<<<<< HEAD
const cg = le.out, qn = { duration: 0 };
function j6({ steps: e, current: t, failed: n = !1 }) {
=======
const lg = le.out, Gn = { duration: 0 };
function $6({ steps: e, current: t, failed: n = !1 }) {
>>>>>>> origin/main
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
<<<<<<< HEAD
function W6({ reduced: e }) {
=======
function j6({ reduced: e }) {
>>>>>>> origin/main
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
      transition: { duration: e ? 0 : Q.settle, ease: cg }
    }
  ) });
}
<<<<<<< HEAD
function _6() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function U6({ reduced: e }) {
=======
function W6() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function _6({ reduced: e }) {
>>>>>>> origin/main
  return /* @__PURE__ */ M(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? qn : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
<<<<<<< HEAD
const H6 = {
=======
const U6 = {
>>>>>>> origin/main
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
<<<<<<< HEAD
function LA({
=======
function DA({
>>>>>>> origin/main
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
<<<<<<< HEAD
  const { rows: s, complete: o, sentence: a } = j6({ steps: e, current: t, failed: n }), l = be() === !0, [c, u] = I("");
=======
  const { rows: s, complete: o, sentence: a } = $6({ steps: e, current: t, failed: n }), l = be() === !0, [c, u] = I("");
>>>>>>> origin/main
  O(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: cg };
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
              exit: { opacity: 0, transition: qn },
              transition: d,
<<<<<<< HEAD
              children: /* @__PURE__ */ h(W6, { reduced: l })
=======
              children: /* @__PURE__ */ h(j6, { reduced: l })
>>>>>>> origin/main
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qn },
              transition: d,
<<<<<<< HEAD
              children: /* @__PURE__ */ h(_6, {})
=======
              children: /* @__PURE__ */ h(W6, {})
>>>>>>> origin/main
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qn },
              transition: d,
<<<<<<< HEAD
              children: /* @__PURE__ */ h(U6, { reduced: l })
=======
              children: /* @__PURE__ */ h(_6, { reduced: l })
>>>>>>> origin/main
            },
            "active"
          ) : /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: qn },
              transition: qn
            },
            "pending"
          ) }) }),
<<<<<<< HEAD
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", H6[f.status]), children: f.label }),
=======
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", U6[f.status]), children: f.label }),
>>>>>>> origin/main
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
<<<<<<< HEAD
const G6 = le.out, ug = /-?\d*\.?\d+/g, q6 = "12", K6 = {
=======
const H6 = le.out, cg = /-?\d*\.?\d+/g, G6 = "12", q6 = {
>>>>>>> origin/main
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
<<<<<<< HEAD
function Y6(e) {
  const t = e.match(ug);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function X6(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(ug, q6);
    return { key: s, d: l, visible: !Y6(l) };
  });
}
function RA({
=======
function K6(e) {
  const t = e.match(cg);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Y6(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(cg, G6);
    return { key: s, d: l, visible: !K6(l) };
  });
}
function LA({
>>>>>>> origin/main
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
<<<<<<< HEAD
  const o = K6[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = wt(() => X6(o, a), [o, a]), u = be() ? { duration: 0 } : { duration: Q.settle, ease: G6 };
=======
  const o = q6[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = wt(() => Y6(o, a), [o, a]), u = be() ? { duration: 0 } : { duration: Q.settle, ease: H6 };
>>>>>>> origin/main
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
<<<<<<< HEAD
const dg = le.out;
function Q6({ value: e }) {
=======
const ug = le.out;
function X6({ value: e }) {
>>>>>>> origin/main
  const t = be() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(Ye, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: dg },
      children: e
    },
    e
  ) }) });
}
<<<<<<< HEAD
function VA({
=======
function RA({
>>>>>>> origin/main
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), s = F(!1), o = e.length;
  O(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, ri("scan"));
  }, [o]);
  const a = Sl(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ M("div", { className: G("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ M("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ M("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
<<<<<<< HEAD
        /* @__PURE__ */ h(Q6, { value: u }),
=======
        /* @__PURE__ */ h(X6, { value: u }),
>>>>>>> origin/main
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
        transition: { duration: Q.settle, ease: dg },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(Se, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
<<<<<<< HEAD
const Z6 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function J6(e) {
=======
const Q6 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function Z6(e) {
>>>>>>> origin/main
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
<<<<<<< HEAD
function bf(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(Z6);
  if (!n) return t;
  for (const i of J6(n[1])) {
=======
function xf(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(Q6);
  if (!n) return t;
  for (const i of Z6(n[1])) {
>>>>>>> origin/main
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
<<<<<<< HEAD
function eS(e, t) {
  const n = bf(e), i = bf(t), r = [];
=======
function J6(e, t) {
  const n = xf(e), i = xf(t), r = [];
>>>>>>> origin/main
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
<<<<<<< HEAD
function tS(e, t) {
=======
function eS(e, t) {
>>>>>>> origin/main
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
<<<<<<< HEAD
function nS(e) {
=======
function tS(e) {
>>>>>>> origin/main
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
<<<<<<< HEAD
const wf = 12;
function FA({ input: e, className: t }) {
  const [n, i] = I(null), [r, s] = I(!1), o = Sl(n !== null), a = nS(e), l = a?.before !== void 0 ? eS(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = tS(a.before ?? "", a.after), d = r ? u : u.slice(0, wf);
=======
const bf = 12;
function VA({ input: e, className: t }) {
  const [n, i] = I(null), [r, s] = I(!1), o = Ml(n !== null), a = tS(e), l = a?.before !== void 0 ? J6(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = eS(a.before ?? "", a.after), d = r ? u : u.slice(0, bf);
>>>>>>> origin/main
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
      !r && u.length > wf ? /* @__PURE__ */ h(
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
<<<<<<< HEAD
const fg = le.out;
function IA({ active: e, label: t = "Drop the photo here" }) {
=======
const dg = le.out;
function FA({ active: e, label: t = "Drop the photo here" }) {
>>>>>>> origin/main
  const n = be() === !0;
  return /* @__PURE__ */ h(Ye, { initial: !1, children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: fg },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
<<<<<<< HEAD
function OA({
=======
function IA({
>>>>>>> origin/main
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = I(0), o = be() === !0;
  return O(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(Ye, { initial: !1, children: /* @__PURE__ */ h(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Q.settle, ease: fg },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
<<<<<<< HEAD
function zA(e, t, n) {
=======
function OA(e, t, n) {
>>>>>>> origin/main
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
<<<<<<< HEAD
  H5 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  US as AddPrinterDialog,
  VA as ApprovalCard,
  AS as AssistantMarkdown,
  t6 as BlurUpImage,
  SS as BuildCard,
  Se as Button,
  gA as ChatPanel,
  PA as CollapsibleBanner,
  eA as ConfirmDialog,
  OA as CyclingPlaceholder,
  NS as DesignsCard,
  IA as DropHint,
  FA as EditChips,
  oA as EmptyProject,
  rA as EmptyShelf,
  WS as ExportMenu,
  Wm as Floating,
  fA as FloatingHeader,
  u6 as FoldChatContext,
  uA as HardwareList,
  c6 as HeaderCell,
  hA as HeaderDivider,
  mA as HeaderIcons,
  pA as HeaderStack,
  K4 as HoldToConfirm,
  J as Icon,
  Eo as IconButton,
  RA as IconMorph,
  Qm as IsoBox,
  EA as LiveActivity,
  SA as LoadingButton,
  tA as Lockup,
  CS as MeasurementCard,
  Ol as Menu,
  q5 as MessageLink,
  G5 as MessageLinks,
  DA as NewItemsPill,
  sA as NothingMatches,
  LS as PRINTER,
  Hm as PanelStrip,
  nA as PartCard,
  yA as PartRail,
  jS as PartSize,
  _S as PrinterMenu,
  CA as ProgressBar,
  iA as ProjectCard,
  aa as SegmentedControl,
  DS as SizeCard,
  TA as SkeletonSwap,
  TS as SpecCard,
  aA as Stage,
  bA as StageBuilding,
  a6 as StageColumn,
  lA as StageEmpty,
  xA as StageNotice,
  wA as StageWaiting,
  kA as StageWorking,
  zS as StepStage,
  LA as TaskSteps,
  BS as Thing,
  Np as ToolStepCard,
  p2 as ToolStepGroup,
  Z5 as UnitContext,
  MA as UpdateCard,
  AA as ValueFlash,
  OS as ViewerIsland,
  vA as WorkingFrame,
  ES as askedSizes,
  nf as bedLine,
  Ul as brand,
  tS as changedLines,
  ik as changedSize,
  Sp as clock,
  JS as colorName,
  XS as countName,
  ri as cue,
  YS as currentVariant,
  N4 as decimals,
  eS as diffDefaults,
  tk as dimensionSource,
  KS as dirtyValues,
  Q as duration,
  le as ease,
  fi as elapsedLabel,
  Tp as formatBbox,
  $S as handOn,
  Kr as heardMm,
  So as inches,
  MS as initials,
  Km as isCount,
  Ct as isDark,
  QS as isLength,
  bf as keywordDefaults,
  a3 as motionUnit,
  cA as owned,
  ZS as paramWords,
  zA as photoDescription,
  l6 as plainRow,
  VS as plug,
  HS as rangeFor,
  GS as readSize,
  mS as readSoundPrefs,
  k0 as readThemeChoice,
  Ap as relativeTime,
  Ml as rev,
  _l as saidIn,
  gS as setSoundEnabled,
  yS as setSoundVolume,
  xS as setThemeChoice,
  PS as settledDesigns,
  s2 as sizeIn,
  qS as sizeSaid,
  nS as sourceEdit,
  kS as stackLabel,
  bS as startTheme,
  FS as steer,
  IS as step,
  rf as tidy,
  RS as toolUnits,
  dA as totalHardware,
  Gm as typedNumber,
  Ym as unitOf,
  C6 as useAsyncAction,
  Sl as useAutoHeight,
  xm as useBeside,
  e6 as useBlurUpImage,
  V6 as useCollapsibleBanner,
  bm as useContextMenu,
  wS as useCopyToClipboard,
  q4 as useHoldToConfirm,
  Df as useIsDark,
  NA as useLiveActivity,
  Lf as useModal,
  No as useSizeSaid,
  L6 as useSkeletonSwap,
  j6 as useTaskSteps,
  J5 as useUnit,
  N6 as useValueFlash,
=======
  U5 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  _S as AddPrinterDialog,
  RA as ApprovalCard,
  SS as AssistantMarkdown,
  e6 as BlurUpImage,
  MS as BuildCard,
  Se as Button,
  mA as ChatPanel,
  CA as CollapsibleBanner,
  JS as ConfirmDialog,
  IA as CyclingPlaceholder,
  PS as DesignsCard,
  FA as DropHint,
  VA as EditChips,
  rA as EmptyProject,
  iA as EmptyShelf,
  jS as ExportMenu,
  jm as Floating,
  dA as FloatingHeader,
  c6 as FoldChatContext,
  cA as HardwareList,
  l6 as HeaderCell,
  fA as HeaderDivider,
  pA as HeaderIcons,
  hA as HeaderStack,
  q4 as HoldToConfirm,
  J as Icon,
  Eo as IconButton,
  LA as IconMorph,
  Xm as IsoBox,
  NA as LiveActivity,
  MA as LoadingButton,
  eA as Lockup,
  TS as MeasurementCard,
  Il as Menu,
  G5 as MessageLink,
  H5 as MessageLinks,
  EA as NewItemsPill,
  oA as NothingMatches,
  DS as PRINTER,
  Um as PanelStrip,
  tA as PartCard,
  gA as PartRail,
  $S as PartSize,
  WS as PrinterMenu,
  TA as ProgressBar,
  nA as ProjectCard,
  aa as SegmentedControl,
  ES as SizeCard,
  AA as SkeletonSwap,
  AS as SpecCard,
  sA as Stage,
  xA as StageBuilding,
  s6 as StageColumn,
  aA as StageEmpty,
  yA as StageNotice,
  bA as StageWaiting,
  vA as StageWorking,
  OS as StepStage,
  DA as TaskSteps,
  zS as Thing,
  Pp as ToolStepCard,
  h2 as ToolStepGroup,
  Q5 as UnitContext,
  kA as UpdateCard,
  SA as ValueFlash,
  IS as ViewerIsland,
  wA as WorkingFrame,
  NS as askedSizes,
  tf as bedLine,
  _l as brand,
  eS as changedLines,
  nk as changedSize,
  Mp as clock,
  ZS as colorName,
  YS as countName,
  ri as cue,
  KS as currentVariant,
  P4 as decimals,
  J6 as diffDefaults,
  ek as dimensionSource,
  qS as dirtyValues,
  Q as duration,
  le as ease,
  fi as elapsedLabel,
  Ap as formatBbox,
  BS as handOn,
  Kr as heardMm,
  So as inches,
  kS as initials,
  qm as isCount,
  Ct as isDark,
  XS as isLength,
  xf as keywordDefaults,
  s3 as motionUnit,
  lA as owned,
  QS as paramWords,
  OA as photoDescription,
  a6 as plainRow,
  RS as plug,
  US as rangeFor,
  HS as readSize,
  pS as readSoundPrefs,
  v0 as readThemeChoice,
  Sp as relativeTime,
  kl as rev,
  Wl as saidIn,
  mS as setSoundEnabled,
  gS as setSoundVolume,
  yS as setThemeChoice,
  CS as settledDesigns,
  o2 as sizeIn,
  GS as sizeSaid,
  tS as sourceEdit,
  vS as stackLabel,
  xS as startTheme,
  VS as steer,
  FS as step,
  nf as tidy,
  LS as toolUnits,
  uA as totalHardware,
  Hm as typedNumber,
  Km as unitOf,
  T6 as useAsyncAction,
  Ml as useAutoHeight,
  ym as useBeside,
  J4 as useBlurUpImage,
  R6 as useCollapsibleBanner,
  xm as useContextMenu,
  bS as useCopyToClipboard,
  G4 as useHoldToConfirm,
  Ef as useIsDark,
  PA as useLiveActivity,
  Df as useModal,
  No as useSizeSaid,
  D6 as useSkeletonSwap,
  $6 as useTaskSteps,
  Z5 as useUnit,
  P6 as useValueFlash,
>>>>>>> origin/main
  it as words
};
